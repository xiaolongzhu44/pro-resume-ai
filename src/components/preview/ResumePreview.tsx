import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  FileCode2,
  FileText,
  Maximize2,
  Minimize2,
  Printer,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useResumeStore } from '../../store/useResumeStore';
import { ResumeData, SectionId, ThemeConfig } from '../../types/resume';
import { TEMPLATE_META, TemplateRenderer } from '../templates/TemplateRenderer';

const A4_WIDTH_PX = 794; // 210mm at 96dpi
const A4_HEIGHT_PX = 1123; // 297mm at 96dpi
const MIN_ZOOM = 0.6;
const MAX_ZOOM = 1.2;

function downloadTextFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function buildMarkdownFromResume(resume: ResumeData, anonymize: boolean): string {
  const name = anonymize ? (resume.personalInfo.fullName ? '张*' : '') : resume.personalInfo.fullName;
  const phone = anonymize ? (resume.personalInfo.phone ? '138****8888' : '') : resume.personalInfo.phone;
  const email = anonymize ? (resume.personalInfo.email ? '***@example.com' : '') : resume.personalInfo.email;

  const lines: string[] = [];
  lines.push(`# ${name || '未命名候选人'}`);
  if (resume.personalInfo.jobTitle) {
    lines.push(`**${resume.personalInfo.jobTitle}**`);
  }

  const contacts = [
    phone && `电话: ${phone}`,
    email && `邮箱: ${email}`,
    resume.personalInfo.location && `地点: ${resume.personalInfo.location}`,
    resume.personalInfo.website && `网站: ${resume.personalInfo.website}`,
    resume.personalInfo.github && `GitHub: ${resume.personalInfo.github}`,
    resume.personalInfo.linkedin && `LinkedIn: ${resume.personalInfo.linkedin}`,
  ].filter(Boolean);
  if (contacts.length > 0) {
    lines.push('', contacts.join(' | '));
  }

  const hidden = new Set(resume.hiddenSections ?? []);
  const order: SectionId[] = resume.sectionOrder?.length
    ? [...resume.sectionOrder]
    : ['summary', 'experience', 'projects', 'education', 'skills', 'certifications', 'languages'];

  for (const sec of order) {
    if (hidden.has(sec)) continue;

    if (sec === 'summary' && resume.summary?.trim()) {
      lines.push('', '## 个人简介', '', resume.summary.trim());
    } else if (sec === 'experience' && resume.experience?.length) {
      lines.push('', '## 工作经历');
      for (const exp of resume.experience) {
        lines.push(
          '',
          `### ${exp.role} — ${exp.company} (${exp.startDate} – ${exp.current ? '至今' : exp.endDate})`
        );
        for (const h of exp.highlights.filter(Boolean)) {
          lines.push(`- ${h}`);
        }
      }
    } else if (sec === 'projects' && resume.projects?.length) {
      lines.push('', '## 项目经历');
      for (const proj of resume.projects) {
        lines.push(
          '',
          `### ${proj.name}${proj.role ? ` (${proj.role})` : ''} [${proj.startDate}${proj.endDate ? ` – ${proj.endDate}` : ''}]`
        );
        if (proj.techStack?.length) {
          lines.push(`技术栈: ${proj.techStack.join(', ')}`);
        }
        for (const h of proj.highlights.filter(Boolean)) {
          lines.push(`- ${h}`);
        }
      }
    } else if (sec === 'education' && resume.education?.length) {
      lines.push('', '## 教育背景');
      for (const edu of resume.education) {
        lines.push(
          '',
          `- **${edu.school}** · ${edu.degree}${edu.major ? ` · ${edu.major}` : ''} (${edu.startDate} – ${edu.endDate})${edu.gpa ? ` · GPA: ${edu.gpa}` : ''}`
        );
      }
    } else if (sec === 'skills' && resume.skills?.length) {
      lines.push('', '## 专业技能');
      for (const group of resume.skills) {
        lines.push(`- **${group.category}**: ${group.items.join(', ')}`);
      }
    } else if (sec === 'certifications' && resume.certifications?.length) {
      lines.push('', '## 证书荣誉');
      for (const cert of resume.certifications) {
        lines.push(`- **${cert.name}**${cert.issuer ? ` — ${cert.issuer}` : ''}${cert.date ? ` (${cert.date})` : ''}`);
      }
    } else if (sec === 'languages' && resume.languages?.length) {
      lines.push('', '## 语言能力');
      for (const lang of resume.languages) {
        lines.push(`- **${lang.language}**: ${lang.proficiency}`);
      }
    } else if (sec.startsWith('custom:')) {
      const custom = resume.customSections?.find((c) => c.id === sec.slice(7));
      if (custom && custom.items?.length) {
        lines.push('', `## ${custom.title}`);
        for (const item of custom.items) {
          lines.push('', `### ${item.title}${item.subtitle ? ` · ${item.subtitle}` : ''}${item.date ? ` (${item.date})` : ''}`);
          for (const h of item.highlights.filter(Boolean)) {
            lines.push(`- ${h}`);
          }
        }
      }
    }
  }

  return lines.join('\n');
}

export const ResumePreview: React.FC = () => {
  const { activeResume, theme, updateTheme, exportResumeJson } = useResumeStore();

  const viewportRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  const [zoom, setZoom] = useState<number>(0.85);
  const [fitWidthMode, setFitWidthMode] = useState<boolean>(true);
  const [contentHeight, setContentHeight] = useState<number>(A4_HEIGHT_PX);
  const [fitOffset, setFitOffset] = useState<{ fontSize: number; lineHeight: number; pagePadding: number } | null>(null);

  // Reset auto-fit overrides whenever base theme or resume changes
  useEffect(() => {
    setFitOffset(null);
  }, [
    activeResume,
    theme.templateId,
    theme.fontFamily,
    theme.fontSize,
    theme.lineHeight,
    theme.pagePadding,
    theme.autoFitOnePage,
  ]);

  const effectiveTheme: ThemeConfig = useMemo(() => {
    if (!theme.autoFitOnePage || !fitOffset) return theme;
    return {
      ...theme,
      fontSize: fitOffset.fontSize,
      lineHeight: fitOffset.lineHeight,
      pagePadding: fitOffset.pagePadding,
    };
  }, [theme, fitOffset]);

  // Measure sheet height and step down typography if autoFitOnePage is active
  useLayoutEffect(() => {
    const el = sheetRef.current;
    if (!el) return;

    const measure = () => {
      const height = el.scrollHeight;
      setContentHeight(height);

      if (theme.autoFitOnePage && height > A4_HEIGHT_PX + 2) {
        const currentFont = fitOffset?.fontSize ?? theme.fontSize;
        const currentLine = fitOffset?.lineHeight ?? theme.lineHeight;
        const currentPad = fitOffset?.pagePadding ?? theme.pagePadding;

        const canStepFont = currentFont > 10;
        const canStepLine = currentLine > 1.2;
        const canStepPad = currentPad > 8;

        if (canStepFont || canStepLine || canStepPad) {
          setFitOffset({
            fontSize: canStepFont ? Math.max(10, Number((currentFont - 0.5).toFixed(1))) : currentFont,
            lineHeight: canStepLine ? Math.max(1.2, Number((currentLine - 0.05).toFixed(2))) : currentLine,
            pagePadding: canStepPad ? Math.max(8, currentPad - 1) : currentPad,
          });
        }
      }
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [
    theme.autoFitOnePage,
    theme.fontSize,
    theme.lineHeight,
    theme.pagePadding,
    fitOffset,
    activeResume,
  ]);

  // Fit-width calculation
  const applyFitWidth = useCallback(() => {
    const container = viewportRef.current;
    if (!container) return;
    const available = container.clientWidth - 48;
    if (available <= 0) return;
    const computed = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number((available / A4_WIDTH_PX).toFixed(2))));
    setZoom(computed);
  }, []);

  useEffect(() => {
    if (!fitWidthMode) return;
    applyFitWidth();
    const container = viewportRef.current;
    if (!container) return;
    const ro = new ResizeObserver(() => {
      applyFitWidth();
    });
    ro.observe(container);
    return () => ro.disconnect();
  }, [fitWidthMode, applyFitWidth]);

  const handleZoomStep = (delta: number) => {
    setFitWidthMode(false);
    setZoom((prev) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number((prev + delta).toFixed(2)))));
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const handleExportMarkdown = () => {
    const md = buildMarkdownFromResume(activeResume, theme.anonymizeMode);
    const safeName = (activeResume.name || 'resume').replace(/[\\/:*?"<>|]/g, '_');
    downloadTextFile(`${safeName}.md`, md, 'text/markdown;charset=utf-8');
  };

  const handleExportJson = () => {
    const json = exportResumeJson();
    const safeName = (activeResume.name || 'resume').replace(/[\\/:*?"<>|]/g, '_');
    downloadTextFile(`${safeName}.json`, json, 'application/json;charset=utf-8');
  };

  const isOverflowing = contentHeight > A4_HEIGHT_PX + 2;
  const pageCount = Math.max(1, Math.ceil(contentHeight / A4_HEIGHT_PX));

  return (
    <div className="flex flex-col h-full bg-slate-100/90 print-container">
      {/* Top Preview Toolbar (hidden in print) */}
      <div className="no-print shrink-0 bg-white border-b border-slate-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
        {/* Left: Template Switcher Pills */}
        <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg">
          {TEMPLATE_META.map((tpl) => {
            const active = theme.templateId === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => updateTheme({ templateId: tpl.id })}
                title={tpl.description}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tpl.label}
              </button>
            );
          })}
        </div>

        {/* Center: Zoom & Page Fit Controls */}
        <div className="flex items-center gap-1.5">
          <div className="flex items-center bg-slate-100 rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => handleZoomStep(-0.1)}
              disabled={zoom <= MIN_ZOOM}
              title="缩小"
              className="p-1 rounded text-slate-600 hover:text-slate-900 disabled:opacity-40 cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-1.5 text-xs font-medium text-slate-700 tabular-nums min-w-[42px] text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => handleZoomStep(0.1)}
              disabled={zoom >= MAX_ZOOM}
              title="放大"
              className="p-1 rounded text-slate-600 hover:text-slate-900 disabled:opacity-40 cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setFitWidthMode((v) => !v)}
              title="适应宽度"
              className={`px-2 py-0.5 ml-0.5 rounded text-xs font-medium transition-colors cursor-pointer ${
                fitWidthMode
                  ? 'bg-white text-blue-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              适应宽度
            </button>
          </div>

          {/* 1-Page Auto-Fit Toggle */}
          <button
            type="button"
            onClick={() => updateTheme({ autoFitOnePage: !theme.autoFitOnePage })}
            title="自动微调字号、行距与页边距以适配单页 A4"
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              theme.autoFitOnePage
                ? 'bg-blue-50 border-blue-200 text-blue-700'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {theme.autoFitOnePage ? (
              <Minimize2 className="w-3.5 h-3.5" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" />
            )}
            <span>一页自适应</span>
          </button>

          {/* Overflow / Fit Status Badge */}
          {isOverflowing ? (
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200"
              title="当前内容高度超过 297mm (1123px)，建议精简内容或开启一页自适应"
            >
              <AlertTriangle className="w-3 h-3" />
              超出 1 页 (约 {pageCount} 页)
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
              <CheckCircle2 className="w-3 h-3" />
              单页完美适配
            </span>
          )}
        </div>

        {/* Right: Privacy & Export Actions */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => updateTheme({ anonymizeMode: !theme.anonymizeMode })}
            title="脱敏模式：隐藏姓名、手机与邮箱，方便分享"
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              theme.anonymizeMode
                ? 'bg-violet-50 border-violet-200 text-violet-700'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {theme.anonymizeMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{theme.anonymizeMode ? '已脱敏' : '脱敏'}</span>
          </button>

          <button
            type="button"
            onClick={handleExportMarkdown}
            title="导出 Markdown (.md)"
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>.md</span>
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            title="导出 JSON 备份"
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <FileCode2 className="w-3.5 h-3.5" />
            <span>JSON</span>
          </button>

          <button
            type="button"
            onClick={handlePrintPdf}
            title="无水印导出 A4 PDF"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 shadow-xs cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>导出 PDF</span>
          </button>
        </div>
      </div>

      {/* Scrollable A4 Canvas Viewport */}
      <div
        ref={viewportRef}
        className="flex-1 overflow-auto p-6 flex justify-center items-start print-container"
      >
        <div
          className="relative transition-transform duration-150 ease-out origin-top print-container"
          style={{
            width: `${A4_WIDTH_PX * zoom}px`,
            height: `${contentHeight * zoom}px`,
          }}
        >
          <div
            style={{
              width: `${A4_WIDTH_PX}px`,
              transform: `scale(${zoom})`,
              transformOrigin: 'top left',
            }}
            className="print-container"
          >
            <div className="relative print-container">
              <TemplateRenderer
                resume={activeResume}
                theme={effectiveTheme}
                sheetRef={sheetRef}
              />

              {/* Subtle A4 Page Break Indicator at 297mm (1123px) */}
              {isOverflowing && (
                <div
                  className="no-print pointer-events-none absolute left-0 right-0 flex items-center"
                  style={{ top: `${A4_HEIGHT_PX}px` }}
                >
                  <div className="w-full border-t-2 border-dashed border-amber-400/90" />
                  <span className="absolute right-2 -top-3 px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-semibold border border-amber-300 shadow-2xs">
                    第 1 页分页线 (297mm)
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};