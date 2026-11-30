/// <reference types="vite/client" />

import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

export type SupportedImportType = 'pdf' | 'docx' | 'image';

export interface ExtractionProgress {
  stage: 'reading' | 'extracting' | 'ocr' | 'done';
  progress: number;
  message: string;
}

export interface ExtractionResult {
  fileName: string;
  fileType: SupportedImportType;
  text: string;
  warnings: string[];
  imageDataUrl?: string;
}

const IMAGE_EXTENSIONS = new Set(['png', 'jpg', 'jpeg', 'webp', 'bmp']);
const IMAGE_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/bmp',
]);

function getFileExtension(fileName: string): string {
  const idx = fileName.lastIndexOf('.');
  if (idx < 0) return '';
  return fileName.slice(idx + 1).toLowerCase();
}

export function detectFileType(file: File): SupportedImportType | null {
  const ext = getFileExtension(file.name);
  const mime = (file.type || '').toLowerCase();

  // Explicitly reject legacy binary .doc format
  if (ext === 'doc' || mime === 'application/msword') {
    return null;
  }

  if (ext === 'pdf' || mime === 'application/pdf') {
    return 'pdf';
  }

  if (
    ext === 'docx' ||
    mime ===
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    return 'docx';
  }

  if (IMAGE_EXTENSIONS.has(ext) || IMAGE_MIME_TYPES.has(mime)) {
    return 'image';
  }

  return null;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('无法将图片读取为 Data URL'));
      }
    };
    reader.onerror = () => reject(new Error('读取图片文件失败'));
    reader.readAsDataURL(file);
  });
}

function normalizeExtractedText(raw: string): string {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[\u200B\uFEFF]/g, '')
    .replace(/\u00A0/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

interface PositionedTextItem {
  str: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

function isCjkChar(ch: string): boolean {
  return /[\u4e00-\u9fa5\u3000-\u303f\uff00-\uffef]/.test(ch);
}

function reconstructLinesFromPdfItems(items: PositionedTextItem[]): string {
  if (items.length === 0) return '';

  interface LineGroup {
    y: number;
    avgHeight: number;
    items: PositionedTextItem[];
  }

  const lines: LineGroup[] = [];

  for (const item of items) {
    if (!item.str) continue;
    const tolerance = Math.max(3.5, item.height * 0.45);
    let matchedLine: LineGroup | null = null;
    let bestDelta = Infinity;

    for (const line of lines) {
      const delta = Math.abs(line.y - item.y);
      const lineTol = Math.max(tolerance, line.avgHeight * 0.45);
      if (delta <= lineTol && delta < bestDelta) {
        bestDelta = delta;
        matchedLine = line;
      }
    }

    if (matchedLine) {
      const count = matchedLine.items.length;
      matchedLine.y = (matchedLine.y * count + item.y) / (count + 1);
      matchedLine.avgHeight =
        (matchedLine.avgHeight * count + item.height) / (count + 1);
      matchedLine.items.push(item);
    } else {
      lines.push({
        y: item.y,
        avgHeight: item.height || 10,
        items: [item],
      });
    }
  }

  // PDF coordinate origin is bottom-left, so higher y comes earlier on the page
  lines.sort((a, b) => b.y - a.y);

  const outputLines: string[] = [];

  for (let li = 0; li < lines.length; li++) {
    const line = lines[li];
    line.items.sort((a, b) => a.x - b.x);

    let lineText = '';
    let prevEndX = 0;
    let prevChar = '';
    let prevHeight = line.avgHeight || 10;

    for (let i = 0; i < line.items.length; i++) {
      const cur = line.items[i];
      const text = cur.str;
      if (!text) continue;

      if (i > 0) {
        const gap = cur.x - prevEndX;
        const firstChar = text[0];
        const charWidthHint = Math.max(4, prevHeight * 0.45);

        if (gap > charWidthHint * 3.2) {
          // Wide horizontal gap (e.g. company on left, dates on right)
          lineText += '  ';
        } else if (gap > charWidthHint * 0.45) {
          const bothCjk = isCjkChar(prevChar) && isCjkChar(firstChar);
          if (
            !bothCjk ||
            gap > charWidthHint * 1.15
          ) {
            if (!lineText.endsWith(' ') && !text.startsWith(' ')) {
              lineText += ' ';
            }
          }
        }
      }

      lineText += text;
      prevEndX = cur.x + Math.max(cur.width, 0);
      const trimmed = text.trimEnd();
      if (trimmed.length > 0) {
        prevChar = trimmed[trimmed.length - 1];
      }
      if (cur.height > 0) {
        prevHeight = cur.height;
      }
    }

    const cleanedLine = lineText.trim();
    if (cleanedLine) {
      // Preserve paragraph spacing when vertical gap between lines is noticeably larger
      if (li > 0 && outputLines.length > 0) {
        const prevLine = lines[li - 1];
        const yGap = prevLine.y - line.y;
        const expectedStep = Math.max(prevLine.avgHeight, line.avgHeight, 10);
        if (yGap > expectedStep * 2.1) {
          outputLines.push('');
        }
      }
      outputLines.push(cleanedLine);
    }
  }

  return outputLines.join('\n');
}

async function runOcrWithFallback(
  imageSource: string,
  onProgress?: (p: ExtractionProgress) => void,
  warnings?: string[],
  progressBase = 20,
  progressSpan = 75
): Promise<string> {
  const { createWorker } = await import('tesseract.js');

  const emitOcrProgress = (status: string, p: number) => {
    const pct = Math.min(
      98,
      Math.max(progressBase, Math.round(progressBase + p * progressSpan))
    );
    const statusMap: Record<string, string> = {
      'loading tesseract core': '正在加载 OCR 识别引擎...',
      'initializing tesseract': '正在初始化 OCR 引擎...',
      'loading language traineddata': '正在加载中英文 OCR 语言包...',
      'initializing api': '正在准备图像识别...',
      'recognizing text': `正在识别图片文字 (${Math.round(p * 100)}%)...`,
    };
    onProgress?.({
      stage: 'ocr',
      progress: pct,
      message: statusMap[status] || `正在进行 OCR 识别 (${Math.round(p * 100)}%)...`,
    });
  };

  let worker: Awaited<ReturnType<typeof createWorker>> | null = null;

  try {
    onProgress?.({
      stage: 'ocr',
      progress: progressBase,
      message: '正在初始化中英文 OCR 识别引擎...',
    });

    try {
      worker = await createWorker('chi_sim+eng', undefined, {
        logger: (m) => {
          if (typeof m.progress === 'number') {
            emitOcrProgress(m.status, m.progress);
          }
        },
      });
    } catch {
      warnings?.push(
        '中文 OCR 语言包（chi_sim）加载失败，已自动降级为英文模型识别；如中文识别不完整，可改用「AI 深度解析」或手动修正文本。'
      );
      worker = await createWorker('eng', undefined, {
        logger: (m) => {
          if (typeof m.progress === 'number') {
            emitOcrProgress(m.status, m.progress);
          }
        },
      });
    }

    const { data } = await worker.recognize(imageSource);
    return normalizeExtractedText(data?.text ?? '');
  } catch {
    warnings?.push(
      '本地 OCR 识别未能完成（可能是离线环境无法下载语言包），您仍可点击「AI 深度解析」通过视觉模型解析，或手动粘贴简历文本。'
    );
    return '';
  } finally {
    if (worker) {
      try {
        await worker.terminate();
      } catch {
        // ignore termination error
      }
    }
  }
}

async function extractDocx(
  file: File,
  onProgress?: (p: ExtractionProgress) => void
): Promise<ExtractionResult> {
  const warnings: string[] = [];

  onProgress?.({
    stage: 'reading',
    progress: 15,
    message: '正在读取 Word (.docx) 文件...',
  });

  const arrayBuffer = await file.arrayBuffer();

  onProgress?.({
    stage: 'extracting',
    progress: 50,
    message: '正在提取 Word 文档正文内容...',
  });

  const mammothMod = await import('mammoth');
  const mammoth =
    (mammothMod as unknown as { default?: typeof mammothMod }).default ??
    mammothMod;

  const result = await mammoth.extractRawText({ arrayBuffer });
  const text = normalizeExtractedText(result.value ?? '');

  if (Array.isArray(result.messages)) {
    const errMsgs = result.messages
      .filter((m) => m.type === 'error' && m.message)
      .map((m) => m.message);
    if (errMsgs.length > 0) {
      warnings.push(`Word 解析提示：${errMsgs[0]}`);
    }
  }

  if (!text) {
    warnings.push('未从该 Word 文档中提取到正文文本（可能全文为嵌入式图片）。');
  }

  onProgress?.({
    stage: 'done',
    progress: 100,
    message: 'Word 文本提取完成',
  });

  return {
    fileName: file.name,
    fileType: 'docx',
    text,
    warnings,
  };
}

async function extractPdf(
  file: File,
  onProgress?: (p: ExtractionProgress) => void
): Promise<ExtractionResult> {
  const warnings: string[] = [];

  onProgress?.({
    stage: 'reading',
    progress: 10,
    message: '正在读取 PDF 文件...',
  });

  const arrayBuffer = await file.arrayBuffer();

  onProgress?.({
    stage: 'extracting',
    progress: 20,
    message: '正在初始化 PDF 解析引擎...',
  });

  const pdfjsLib = await import('pdfjs-dist');
  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(arrayBuffer),
  });
  const pdf = await loadingTask.promise;

  let imageDataUrl: string | undefined;

  try {
    const pageTexts: string[] = [];
    const totalPages = pdf.numPages;

    for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
      onProgress?.({
        stage: 'extracting',
        progress: 20 + Math.round((pageNum / totalPages) * 55),
        message: `正在提取 PDF 第 ${pageNum} / ${totalPages} 页文本...`,
      });

      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();

      const positioned: PositionedTextItem[] = [];
      for (const rawItem of textContent.items) {
        if ('str' in rawItem && 'transform' in rawItem) {
          const transform = rawItem.transform as number[];
          const x = typeof transform[4] === 'number' ? transform[4] : 0;
          const y = typeof transform[5] === 'number' ? transform[5] : 0;
          const height =
            typeof rawItem.height === 'number' && rawItem.height > 0
              ? rawItem.height
              : Math.abs(transform[3] || 10);
          const width = typeof rawItem.width === 'number' ? rawItem.width : 0;

          positioned.push({
            str: rawItem.str,
            x,
            y,
            width,
            height,
          });
        }
      }

      const pageText = reconstructLinesFromPdfItems(positioned);
      if (pageText) {
        pageTexts.push(pageText);
      }
    }

    let finalText = normalizeExtractedText(pageTexts.join('\n\n'));
    const compactLen = finalText.replace(/\s+/g, '').length;

    // Fallback to canvas rendering + OCR for scanned / image-only PDFs
    if (compactLen < 30 && totalPages >= 1 && typeof document !== 'undefined') {
      warnings.push(
        '该 PDF 提取到的可选文本极少，疑似扫描件或图片型 PDF，已自动启用 OCR 识别首页内容。'
      );

      try {
        const ocrPagesCount = Math.min(totalPages, 2);
        const ocrTexts: string[] = [];

        for (let p = 1; p <= ocrPagesCount; p++) {
          const page = await pdf.getPage(p);
          const viewport = page.getViewport({ scale: 2.0 });
          const canvas = document.createElement('canvas');
          canvas.width = Math.ceil(viewport.width);
          canvas.height = Math.ceil(viewport.height);

          await page.render({ canvas, viewport }).promise;
          const pageDataUrl = canvas.toDataURL('image/png');
          if (p === 1) {
            imageDataUrl = pageDataUrl;
          }

          const ocrText = await runOcrWithFallback(
            pageDataUrl,
            onProgress,
            p === 1 ? warnings : undefined,
            p === 1 ? 65 : 82,
            ocrPagesCount === 1 ? 30 : 15
          );
          if (ocrText) {
            ocrTexts.push(ocrText);
          }
        }

        const mergedOcr = normalizeExtractedText(ocrTexts.join('\n\n'));
        if (mergedOcr.length > finalText.length) {
          finalText = mergedOcr;
        }
        if (totalPages > 2) {
          warnings.push(
            `扫描件 PDF 共 ${totalPages} 页，为保证速度仅对前 2 页执行了 OCR 识别。`
          );
        }
      } catch {
        warnings.push('扫描件 PDF 渲染失败，请尝试导出为图片后重新导入或手动粘贴文本。');
      }
    }

    onProgress?.({
      stage: 'done',
      progress: 100,
      message: 'PDF 文本提取完成',
    });

    return {
      fileName: file.name,
      fileType: 'pdf',
      text: finalText,
      warnings,
      imageDataUrl,
    };
  } finally {
    try {
      await pdf.cleanup();
      await loadingTask.destroy();
    } catch {
      // ignore destroy errors
    }
  }
}

async function extractImage(
  file: File,
  onProgress?: (p: ExtractionProgress) => void
): Promise<ExtractionResult> {
  const warnings: string[] = [];

  onProgress?.({
    stage: 'reading',
    progress: 10,
    message: '正在读取图片文件...',
  });

  const imageDataUrl = await readFileAsDataUrl(file);
  const text = await runOcrWithFallback(imageDataUrl, onProgress, warnings, 15, 80);

  if (!text && warnings.length === 0) {
    warnings.push('未能从图片中识别到清晰文字，建议上传更清晰的截图或使用「AI 深度解析」。');
  }

  onProgress?.({
    stage: 'done',
    progress: 100,
    message: '图片 OCR 识别完成',
  });

  return {
    fileName: file.name,
    fileType: 'image',
    text,
    warnings,
    imageDataUrl,
  };
}

export async function extractTextFromFile(
  file: File,
  onProgress?: (p: ExtractionProgress) => void
): Promise<ExtractionResult> {
  const ext = getFileExtension(file.name);
  const fileType = detectFileType(file);

  if (!fileType) {
    if (ext === 'doc' || file.type === 'application/msword') {
      throw new Error(
        '暂不支持旧版 Word (.doc) 二进制格式，请先在 Word/WPS 中另存为 .docx 或导出为 PDF 后再导入。'
      );
    }
    throw new Error(
      `不支持的文件格式（${file.name}）。支持导入 PDF (.pdf)、Word (.docx) 及常见图片 (.png/.jpg/.jpeg/.webp/.bmp)。`
    );
  }

  if (fileType === 'docx') {
    return extractDocx(file, onProgress);
  }

  if (fileType === 'pdf') {
    return extractPdf(file, onProgress);
  }

  return extractImage(file, onProgress);
}