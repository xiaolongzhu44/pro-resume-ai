import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Briefcase,
  Check,
  CheckCircle2,
  ClipboardPaste,
  FileImage,
  FileSpreadsheet,
  FileText,
  FolderGit2,
  GraduationCap,
  Layers,
  Loader2,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Settings2,
  Sparkles,
  Upload,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { useResumeStore } from '../../store/useResumeStore';
import {
  AiApiConfig,
  isAiApiConfigured,
  loadAiApiConfig,
  saveAiApiConfig,
} from '../../utils/aiEnhancer';
import {
  detectFileType,
  ExtractionProgress,
  ExtractionResult,
  extractTextFromFile,
  SupportedImportType,
} from '../../utils/fileTextExtractor';
import {
  parseResumeFromText,
  ParseResumeResult,
  parseResumeWithAi,
} from '../../utils/resumeParser';

export interface ResumeImportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ACCEPTED_EXTENSIONS = '.pdf,.docx,.png,.jpg,.jpeg,.webp,.bmp';

const STAGE_LABELS: Record<ExtractionProgress['stage'], string> = {
  reading: '读取文件中',
  extracting: '提取文档文本',
  ocr: '图片 OCR 识别中',
  done: '提取完成',
};

const FILE_TYPE_LABELS: Record<SupportedImportType, string> = {
  docx: 'Word 文档 (.docx)',
  pdf: 'PDF 文档 (.pdf)',
  image: '简历图片 (OCR)',
};

const SECTION_LABELS: Record<string, string> = {
  personalInfo: '个人信息',
  personal: '个人信息',
  summary: '个人简介',
  experience: '工作经历',
  projects: '项目经历',
  education: '教育背景',
  skills: '专业技能',
  certifications: '证书资质',
  languages: '语言能力',
  customSections: '自定义模块',
};

function formatSectionLabel(section: string): string {
  return SECTION_LABELS[section] ?? section;
}

function normalizeProgress(p: ExtractionProgress): number {
  if (p.stage === 'done') return 100;
  if (p.progress > 0 && p.progress <= 1) {
    return Math.round(p.progress * 100);
  }
  return Math.round(Math.min(100, Math.max(0, p.progress)));
}

function normalizeConfidence(score: number): number {
  if (score > 0 && score <= 1) {
    return Math.round(score * 100);
  }
  return Math.round(Math.min(100, Math.max(0, score)));
}

export const ResumeImportModal: React.FC<ResumeImportModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { activeResume, importParsedResume } = useResumeStore();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [isExtracting, setIsExtracting] = useState(false);
  const [progress, setProgress] = useState<ExtractionProgress | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [extractionResult, setExtractionResult] = useState<ExtractionResult | null>(null);
  const [rawText, setRawText] = useState('');
  const [parseResult, setParseResult] = useState<ParseResumeResult | null>(null);

  const [isAiParsing, setIsAiParsing] = useState(false);
  const [aiMessage, setAiMessage] = useState<{ type: 'error' | 'info'; text: string } | null>(
    null
  );

  const [showApiDrawer, setShowApiDrawer] = useState(false);
  const [apiConfig, setApiConfig] = useState<AiApiConfig>(() => loadAiApiConfig());
  const [apiSaved, setApiSaved] = useState(false);

  const [showPasteMode, setShowPasteMode] = useState(false);
  const [pasteDraft, setPasteDraft] = useState('');

  const resetModalState = useCallback(() => {
    setIsDragging(false);
    setIsExtracting(false);
    setProgress(null);
    setErrorMessage(null);
    setExtractionResult(null);
    setRawText('');
    setParseResult(null);
    setIsAiParsing(false);
    setAiMessage(null);
    setShowPasteMode(false);
    setPasteDraft('');
  }, []);

  useEffect(() => {
    if (isOpen) {
      setApiConfig(loadAiApiConfig());
    } else {
      resetModalState();
    }
  }, [isOpen, resetModalState]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isExtracting && !isAiParsing) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isExtracting, isAiParsing, onClose]);

  const handleSaveApiConfig = () => {
    saveAiApiConfig(apiConfig);
    setApiSaved(true);
    setAiMessage(null);
    setTimeout(() => setApiSaved(false), 1600);
  };

  const processFile = useCallback(async (file: File) => {
    setErrorMessage(null);
    setAiMessage(null);

    const lowerName = file.name.toLowerCase();
    if (lowerName.endsWith('.doc') && !lowerName.endsWith('.docx')) {
      setErrorMessage(
        '暂不支持旧版 Word (.doc) 二进制格式。建议在 Word 或 WPS 中将其「另存为 .docx」或「导出为 .pdf」后再上传，解析效果更精准。'
      );
      return;
    }

    const detected = detectFileType(file);
    if (!detected) {
      setErrorMessage(
        `不支持的文件格式「${file.name}」。请上传 Word (.docx)、PDF (.pdf) 或图片 (.png / .jpg / .jpeg / .webp / .bmp)。`
      );
      return;
    }

    setIsExtracting(true);
    setProgress({
      stage: 'reading',
      progress: 8,
      message: `正在读取「${file.name}」...`,
    });

    try {
      const extracted = await extractTextFromFile(file, (p) => {
        setProgress(p);
      });
      setExtractionResult(extracted);
      setRawText(extracted.text);

      const parsed = parseResumeFromText(extracted.text, extracted.fileName);
      setParseResult(parsed);
      setShowPasteMode(false);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? `文件解析失败：${err.message}`
          : '文件解析失败，请确认文件未损坏或加密，或尝试另存为 PDF / 图片后重试。'
      );
    } finally {
      setIsExtracting(false);
    }
  }, []);

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void processFile(file);
    }
    e.target.value = '';
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isExtracting) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (isExtracting) return;
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  const handleParsePastedText = () => {
    const trimmed = pasteDraft.trim();
    if (!trimmed) {
      setErrorMessage('请先粘贴简历文本内容。');
      return;
    }
    setErrorMessage(null);
    setAiMessage(null);
    setExtractionResult({
      fileName: '手动粘贴简历文本',
      fileType: 'docx',
      text: trimmed,
      warnings: [],
    });
    setRawText(trimmed);
    setParseResult(parseResumeFromText(trimmed, '粘贴导入简历'));
    setShowPasteMode(false);
  };

  const handleReparseLocal = () => {
    setAiMessage(null);
    const parsed = parseResumeFromText(rawText, extractionResult?.fileName);
    setParseResult(parsed);
  };

  const handleAiParse = async () => {
    if (!isAiApiConfigured(apiConfig)) {
      setShowApiDrawer(true);
      setAiMessage({
        type: 'info',
        text: '尚未配置 AI API Key。请在上方「AI 接口配置」填入 OpenAI 兼容接口地址与密钥后重试，或直接使用本地智能解析。',
      });
      return;
    }

    setIsAiParsing(true);
    setAiMessage(null);
    try {
      const result = await parseResumeWithAi(rawText, {
        fileName: extractionResult?.fileName,
        imageDataUrl: extractionResult?.imageDataUrl,
      });
      setParseResult(result);
      if (!result.usedAi) {
        setAiMessage({
          type: 'info',
          text: 'AI 接口未返回有效结构化结果，已自动回退至本地智能解析。',
        });
      }
    } catch (err) {
      setAiMessage({
        type: 'error',
        text:
          err instanceof Error
            ? `AI 深度解析失败：${err.message}（已保留当前解析结果）`
            : 'AI 深度解析失败，请检查 API 配置或网络连接。',
      });
    } finally {
      setIsAiParsing(false);
    }
  };

  const handleApplyImport = (mode: 'overwrite' | 'new') => {
    if (!parseResult) return;
    importParsedResume(parseResult.resume, mode);
    onClose();
  };

  const mergedWarnings = useMemo(() => {
    const list = [
      ...(extractionResult?.warnings ?? []),
      ...(parseResult?.warnings ?? []),
    ];
    return Array.from(new Set(list.filter((w) => w.trim().length > 0)));
  }, [extractionResult, parseResult]);

  if (!isOpen) return null;

  const progressPct = progress ? normalizeProgress(progress) : 0;
  const confidencePct = parseResult ? normalizeConfidence(parseResult.confidence) : 0;
  const confidenceBadgeClass =
    confidencePct >= 75
      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
      : confidencePct >= 45
        ? 'border-amber-200 bg-amber-50 text-amber-700'
        : 'border-rose-200 bg-rose-50 text-rose-700';

  const parsedResume = parseResult?.resume;
  const totalSkillCount =
    parsedResume?.skills.reduce((sum, g) => sum + g.items.length, 0) ?? 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 backdrop-blur-xs sm:p-4"
      onClick={() => {
        if (!isExtracting && !isAiParsing) onClose();
      }}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <Upload className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-slate-900">
                  智能简历导入与自动填入
                </h2>
                <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-600">
                  v1.10 NEW
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                支持上传 Word (.docx)、PDF (.pdf) 或简历图片（自动 OCR 识别），一键解析并填入编辑器
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowApiDrawer((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                showApiDrawer || isAiApiConfigured(apiConfig)
                  ? 'border-violet-200 bg-violet-50 text-violet-700'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Settings2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">AI 接口配置</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={isExtracting || isAiParsing}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40"
              title="关闭"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Optional AI API Settings Drawer */}
        {showApiDrawer && (
          <div className="space-y-2.5 border-b border-slate-200 bg-slate-50 px-5 py-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-800">
                可选：配置 OpenAI 兼容 API 以启用「AI 深度解析」（仅保存在本地浏览器）
              </span>
              {apiSaved && (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600">
                  <Check className="h-3 w-3" /> 已保存
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <input
                type="text"
                value={apiConfig.endpoint}
                onChange={(e) =>
                  setApiConfig((c) => ({ ...c, endpoint: e.target.value }))
                }
                placeholder="https://api.openai.com/v1/chat/completions"
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
              />
              <input
                type="password"
                value={apiConfig.apiKey}
                onChange={(e) =>
                  setApiConfig((c) => ({ ...c, apiKey: e.target.value }))
                }
                placeholder="sk-... (API Key)"
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
              />
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={apiConfig.model}
                  onChange={(e) =>
                    setApiConfig((c) => ({ ...c, model: e.target.value }))
                  }
                  placeholder="gpt-4o-mini"
                  className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleSaveApiConfig}
                  className="shrink-0 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
                >
                  保存
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept={`${ACCEPTED_EXTENSIONS},.doc`}
          onChange={handleFileInputChange}
          className="hidden"
        />

        {/* Body */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          {!parseResult ? (
            /* Step 1: Upload / Extracting Zone */
            <div className="mx-auto max-w-2xl space-y-5 p-6">
              {isExtracting ? (
                <div className="rounded-2xl border border-blue-200 bg-blue-50/40 p-8 text-center">
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-sm">
                    <Loader2 className="h-6 w-6 animate-spin" />
                  </div>
                  <div className="mb-1 flex items-center justify-center gap-2">
                    <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                      {progress ? STAGE_LABELS[progress.stage] : '处理中'}
                    </span>
                    <span className="text-xs font-semibold text-slate-700">
                      {progressPct}%
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    {progress?.message || '正在提取简历文本并识别模块结构...'}
                  </p>
                  <div className="mx-auto mt-4 h-2 w-full max-w-md overflow-hidden rounded-full bg-blue-100">
                    <div
                      className="h-full rounded-full bg-blue-600 transition-all duration-300"
                      style={{ width: `${Math.max(6, progressPct)}%` }}
                    />
                  </div>
                  {progress?.stage === 'ocr' && (
                    <p className="mt-3 text-[11px] text-slate-500">
                      首次使用图片 OCR 时需加载中英文识别模型，请耐心等待几秒…
                    </p>
                  )}
                </div>
              ) : (
                <>
                  {/* Dropzone */}
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`group cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition ${
                      isDragging
                        ? 'border-blue-500 bg-blue-50/70'
                        : 'border-slate-300 bg-slate-50/60 hover:border-blue-400 hover:bg-blue-50/30'
                    }`}
                  >
                    <div className="mx-auto mb-3.5 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-blue-600 shadow-xs ring-1 ring-slate-200 transition group-hover:scale-105 group-hover:ring-blue-200">
                      <Upload className="h-6 w-6" />
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      拖拽简历文件到此处，或点击选择文件
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      全流程在本地浏览器解析处理，隐私安全不泄露
                    </p>

                    {/* Format Badges */}
                    <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                        <FileText className="h-3.5 w-3.5" />
                        Word (.docx)
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-medium text-rose-700">
                        <FileSpreadsheet className="h-3.5 w-3.5" />
                        PDF (.pdf)
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                        <FileImage className="h-3.5 w-3.5" />
                        图片 OCR (.png / .jpg / .webp / .bmp)
                      </span>
                    </div>

                    <p className="mt-3 text-[11px] text-slate-400">
                      提示：旧版 .doc 文件请先在 Word / WPS 中另存为 .docx 或导出为 .pdf
                    </p>
                  </div>

                  {/* Error Banner */}
                  {errorMessage && (
                    <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                      <div className="leading-relaxed">{errorMessage}</div>
                    </div>
                  )}

                  {/* Paste Text Alternative */}
                  <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <ClipboardPaste className="h-4 w-4 text-slate-500" />
                        <span className="text-xs font-semibold text-slate-700">
                          或者直接粘贴简历纯文本进行智能解析
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowPasteMode((v) => !v)}
                        className="text-xs font-medium text-blue-600 hover:text-blue-700"
                      >
                        {showPasteMode ? '收起' : '展开粘贴框'}
                      </button>
                    </div>
                    {showPasteMode && (
                      <div className="mt-3 space-y-2.5">
                        <textarea
                          value={pasteDraft}
                          onChange={(e) => setPasteDraft(e.target.value)}
                          rows={6}
                          placeholder="将 Word / PDF / 招聘网站中的简历全文粘贴到此处..."
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
                        />
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={handleParsePastedText}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
                          >
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>开始智能解析</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          ) : (
            /* Step 2: Two-column Review & Edit */
            <div className="grid grid-cols-1 divide-y divide-slate-200 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
              {/* Left Column: Raw Extracted Text & Re-parse Controls */}
              <div className="flex flex-col space-y-3 bg-slate-50/60 p-5 lg:col-span-5">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-xs font-semibold text-slate-800">
                        {extractionResult?.fileName || '已提取文本'}
                      </span>
                      {extractionResult && (
                        <span className="shrink-0 rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                          {FILE_TYPE_LABELS[extractionResult.fileType]}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500">
                      可微调提取文本后重新解析（共 {rawText.length} 字）
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isExtracting || isAiParsing}
                    className="shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                  >
                    更换文件
                  </button>
                </div>

                {/* Image Thumbnail Preview */}
                {extractionResult?.imageDataUrl && (
                  <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-2.5">
                    <img
                      src={extractionResult.imageDataUrl}
                      alt={extractionResult.fileName}
                      className="h-16 w-12 shrink-0 rounded-md border border-slate-200 object-cover object-top"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1 text-xs font-medium text-slate-700">
                        <FileImage className="h-3.5 w-3.5 text-emerald-600" />
                        <span className="truncate">已上传简历原图</span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        如 OCR 有个别错字，可直接在下方文本区修正后重新解析，或使用「AI 深度解析」结合视觉识别。
                      </p>
                    </div>
                  </div>
                )}

                {/* Editable Raw Textarea */}
                <textarea
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  rows={15}
                  placeholder="提取出的简历原始文本..."
                  className="min-h-[260px] flex-1 w-full rounded-xl border border-slate-200 bg-white p-3 font-mono text-xs leading-relaxed text-slate-800 focus:border-blue-500 focus:outline-none"
                />

                {/* Re-parse Action Buttons */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleReparseLocal}
                    disabled={isAiParsing}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                  >
                    <RefreshCw className="h-3.5 w-3.5 text-blue-600" />
                    <span>重新本地解析</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleAiParse}
                    disabled={isAiParsing}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-violet-600 px-3 py-2 text-xs font-medium text-white shadow-xs transition hover:bg-violet-700 disabled:opacity-60"
                  >
                    {isAiParsing ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {isAiApiConfigured(apiConfig)
                        ? 'AI 深度解析'
                        : 'AI 深度解析 (需配置 Key)'}
                    </span>
                  </button>
                </div>

                {aiMessage && (
                  <div
                    className={`rounded-lg px-3 py-2 text-[11px] leading-relaxed ${
                      aiMessage.type === 'error'
                        ? 'border border-rose-200 bg-rose-50 text-rose-700'
                        : 'border border-violet-200 bg-violet-50 text-violet-700'
                    }`}
                  >
                    {aiMessage.text}
                  </div>
                )}
              </div>

              {/* Right Column: Structured Parse Preview */}
              <div className="space-y-4 p-5 lg:col-span-7">
                {/* Summary Bar: Confidence & Detected Sections */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      <span className="text-xs font-semibold text-slate-800">
                        结构化解析预览
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${confidenceBadgeClass}`}
                      >
                        解析置信度 {confidencePct}%
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          parseResult.usedAi
                            ? 'bg-violet-100 text-violet-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {parseResult.usedAi ? 'AI 深度解析' : '本地智能解析'}
                      </span>
                    </div>
                  </div>

                  {parseResult.detectedSections.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] text-slate-500">已识别模块：</span>
                      {parseResult.detectedSections.map((sec) => (
                        <span
                          key={sec}
                          className="rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700 ring-1 ring-slate-200"
                        >
                          {formatSectionLabel(sec)}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Warnings */}
                {mergedWarnings.length > 0 && (
                  <div className="space-y-1 rounded-xl border border-amber-200 bg-amber-50/80 p-3 text-xs text-amber-800">
                    <div className="flex items-center gap-1.5 font-semibold">
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                      <span>解析提示 ({mergedWarnings.length})</span>
                    </div>
                    <ul className="list-disc space-y-0.5 pl-5 text-[11px] leading-relaxed">
                      {mergedWarnings.map((w, idx) => (
                        <li key={idx}>{w}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {parsedResume && (
                  <div className="space-y-3">
                    {/* Personal Info Card */}
                    <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                      <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                        <User className="h-3.5 w-3.5 text-blue-600" />
                        <span>个人信息</span>
                      </div>
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <span className="text-sm font-bold text-slate-900">
                          {parsedResume.personalInfo.fullName || '（未识别姓名）'}
                        </span>
                        {parsedResume.personalInfo.jobTitle && (
                          <span className="text-xs font-medium text-blue-700">
                            {parsedResume.personalInfo.jobTitle}
                          </span>
                        )}
                      </div>
                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-600">
                        {parsedResume.personalInfo.phone && (
                          <span className="inline-flex items-center gap-1">
                            <Phone className="h-3 w-3 text-slate-400" />
                            {parsedResume.personalInfo.phone}
                          </span>
                        )}
                        {parsedResume.personalInfo.email && (
                          <span className="inline-flex items-center gap-1">
                            <Mail className="h-3 w-3 text-slate-400" />
                            {parsedResume.personalInfo.email}
                          </span>
                        )}
                        {parsedResume.personalInfo.location && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-slate-400" />
                            {parsedResume.personalInfo.location}
                          </span>
                        )}
                        {!parsedResume.personalInfo.phone &&
                          !parsedResume.personalInfo.email &&
                          !parsedResume.personalInfo.location && (
                            <span className="text-slate-400">
                              未检测到联系方式，导入后可在左侧编辑器补充
                            </span>
                          )}
                      </div>
                      {parsedResume.summary && (
                        <p className="mt-2.5 line-clamp-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px] leading-relaxed text-slate-600">
                          {parsedResume.summary}
                        </p>
                      )}
                    </div>

                    {/* Section Count Tiles */}
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      <div className="rounded-xl border border-slate-200 bg-white px-3 py-2">
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                          <Briefcase className="h-3.5 w-3.5 text-blue-600" />
                          <span>工作经历</span>
                        </div>
                        <div className="mt-1 text-base font-bold text-slate-900">
                          {parsedResume.experience.length}
                          <span className="ml-1 text-[11px] font-normal text-slate-400">段</span>
                        </div>
                      </div>
                      <div className="rounded-xl border border-slate-200 bg-white px-3 py-2">
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                          <FolderGit2 className="h-3.5 w-3.5 text-indigo-600" />
                          <span>项目经历</span>
                        </div>
                        <div className="mt-1 text-base font-bold text-slate-900">
                          {parsedResume.projects.length}
                          <span className="ml-1 text-[11px] font-normal text-slate-400">个</span>
                        </div>
                      </div>
                      <div className="rounded-xl border border-slate-200 bg-white px-3 py-2">
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                          <GraduationCap className="h-3.5 w-3.5 text-emerald-600" />
                          <span>教育背景</span>
                        </div>
                        <div className="mt-1 text-base font-bold text-slate-900">
                          {parsedResume.education.length}
                          <span className="ml-1 text-[11px] font-normal text-slate-400">段</span>
                        </div>
                      </div>
                      <div className="rounded-xl border border-slate-200 bg-white px-3 py-2">
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                          <Wrench className="h-3.5 w-3.5 text-amber-600" />
                          <span>专业技能</span>
                        </div>
                        <div className="mt-1 text-base font-bold text-slate-900">
                          {totalSkillCount}
                          <span className="ml-1 text-[11px] font-normal text-slate-400">项</span>
                        </div>
                      </div>
                    </div>

                    {/* Experience Preview */}
                    {parsedResume.experience.length > 0 && (
                      <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                        <div className="mb-2 flex items-center justify-between">
                          <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                            <Briefcase className="h-3.5 w-3.5 text-blue-600" />
                            工作经历预览
                          </span>
                          <span className="text-[11px] text-slate-400">
                            共 {parsedResume.experience.length} 条
                          </span>
                        </div>
                        <div className="space-y-2">
                          {parsedResume.experience.slice(0, 3).map((exp) => (
                            <div
                              key={exp.id}
                              className="rounded-lg bg-slate-50 px-3 py-2 text-xs"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-1">
                                <span className="font-semibold text-slate-800">
                                  {exp.company || '未识别公司'}
                                  {exp.role ? ` · ${exp.role}` : ''}
                                </span>
                                {(exp.startDate || exp.endDate) && (
                                  <span className="text-[11px] text-slate-500">
                                    {[exp.startDate, exp.endDate].filter(Boolean).join(' - ')}
                                  </span>
                                )}
                              </div>
                              {exp.highlights.length > 0 && (
                                <p className="mt-1 line-clamp-1 text-[11px] text-slate-600">
                                  • {exp.highlights[0]}
                                  {exp.highlights.length > 1
                                    ? `（共 ${exp.highlights.length} 条亮点）`
                                    : ''}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Projects Preview */}
                    {parsedResume.projects.length > 0 && (
                      <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                        <div className="mb-2 flex items-center justify-between">
                          <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                            <FolderGit2 className="h-3.5 w-3.5 text-indigo-600" />
                            项目经历预览
                          </span>
                          <span className="text-[11px] text-slate-400">
                            共 {parsedResume.projects.length} 个
                          </span>
                        </div>
                        <div className="space-y-2">
                          {parsedResume.projects.slice(0, 2).map((proj) => (
                            <div
                              key={proj.id}
                              className="rounded-lg bg-slate-50 px-3 py-2 text-xs"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-1">
                                <span className="font-semibold text-slate-800">
                                  {proj.name || '未识别项目'}
                                  {proj.role ? ` · ${proj.role}` : ''}
                                </span>
                                {(proj.startDate || proj.endDate) && (
                                  <span className="text-[11px] text-slate-500">
                                    {[proj.startDate, proj.endDate].filter(Boolean).join(' - ')}
                                  </span>
                                )}
                              </div>
                              {proj.techStack.length > 0 && (
                                <div className="mt-1 flex flex-wrap gap-1">
                                  {proj.techStack.slice(0, 6).map((tech, idx) => (
                                    <span
                                      key={idx}
                                      className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] text-indigo-700"
                                    >
                                      {tech}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Education & Skills Compact Row */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {parsedResume.education.length > 0 && (
                        <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                            <GraduationCap className="h-3.5 w-3.5 text-emerald-600" />
                            <span>教育背景</span>
                          </div>
                          <div className="space-y-1.5">
                            {parsedResume.education.slice(0, 2).map((edu) => (
                              <div key={edu.id} className="text-[11px]">
                                <div className="font-semibold text-slate-800">
                                  {edu.school || '未识别院校'}
                                </div>
                                <div className="text-slate-500">
                                  {[edu.degree, edu.major, edu.startDate && edu.endDate ? `${edu.startDate}-${edu.endDate}` : edu.endDate || edu.startDate]
                                    .filter(Boolean)
                                    .join(' · ')}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {totalSkillCount > 0 && (
                        <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                            <Wrench className="h-3.5 w-3.5 text-amber-600" />
                            <span>技能标签预览</span>
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {parsedResume.skills
                              .flatMap((g) => g.items)
                              .slice(0, 14)
                              .map((skill, idx) => (
                                <span
                                  key={idx}
                                  className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700"
                                >
                                  {skill}
                                </span>
                              ))}
                            {totalSkillCount > 14 && (
                              <span className="rounded-md bg-slate-50 px-2 py-0.5 text-[11px] text-slate-400">
                                +{totalSkillCount - 14}
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Extra sections summary (certifications / languages) */}
                    {(parsedResume.certifications.length > 0 ||
                      parsedResume.languages.length > 0) && (
                      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-[11px] text-slate-600">
                        {parsedResume.certifications.length > 0 && (
                          <span className="inline-flex items-center gap-1">
                            <Award className="h-3.5 w-3.5 text-amber-600" />
                            证书资质：{parsedResume.certifications.length} 项
                          </span>
                        )}
                        {parsedResume.languages.length > 0 && (
                          <span className="inline-flex items-center gap-1">
                            <Layers className="h-3.5 w-3.5 text-blue-600" />
                            语言能力：{parsedResume.languages.length} 项
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/80 px-5 py-3">
          <div className="text-[11px] text-slate-500">
            {parseResult
              ? `当前编辑器简历：「${activeResume.name}」（覆盖模式支持一键撤销）`
              : '支持中文与英文简历自动识别，导入后可在编辑器与 A4 预览中实时调整'}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isExtracting || isAiParsing}
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40"
            >
              取消
            </button>
            {parseResult && (
              <>
                <button
                  type="button"
                  onClick={() => handleApplyImport('overwrite')}
                  disabled={isAiParsing}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100 disabled:opacity-50"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>覆盖当前简历</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyImport('new')}
                  disabled={isAiParsing}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:opacity-50"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>创建为新版本并填入</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};