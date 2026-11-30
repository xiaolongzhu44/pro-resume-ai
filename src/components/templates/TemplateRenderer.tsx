import React from 'react';
import { FontFamilyId, ResumeData, TemplateId, ThemeConfig } from '../../types/resume';
import { ClassicTemplate } from './ClassicTemplate';
import { ExecutiveAccentTemplate } from './ExecutiveAccentTemplate';
import { MinimalTechTemplate } from './MinimalTechTemplate';
import { ModernTwoColTemplate } from './ModernTwoColTemplate';

export interface TemplateRendererProps {
  resume: ResumeData;
  theme: ThemeConfig;
  sheetRef?: React.Ref<HTMLDivElement>;
  className?: string;
  style?: React.CSSProperties;
}

export const TEMPLATE_META: Array<{ id: TemplateId; label: string; description: string }> = [
  { id: 'classic', label: '经典单栏', description: 'ATS 友好 · 传统专业' },
  { id: 'modern', label: '现代双栏', description: '双栏布局 · 信息高效' },
  { id: 'minimal', label: '极简技术', description: '极客风格 · 清晰留白' },
  { id: 'executive', label: '高管商务', description: '深色页眉 · 权威稳重' },
];

const FONT_STACKS: Record<FontFamilyId, string> = {
  sans: '"Inter", "Noto Sans SC", -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif',
  serif: '"Georgia", "Noto Serif SC", "Songti SC", "SimSun", serif',
  modern: '"Plus Jakarta Sans", "Inter", "Noto Sans SC", "PingFang SC", sans-serif',
  compact: '"Roboto Condensed", "Inter", "Noto Sans SC", "PingFang SC", sans-serif',
};

export const TemplateRenderer: React.FC<TemplateRendererProps> = ({
  resume,
  theme,
  sheetRef,
  className = '',
  style,
}) => {
  const renderActiveTemplate = () => {
    switch (theme.templateId) {
      case 'classic':
        return <ClassicTemplate resume={resume} theme={theme} />;
      case 'modern':
        return <ModernTwoColTemplate resume={resume} theme={theme} />;
      case 'minimal':
        return <MinimalTechTemplate resume={resume} theme={theme} />;
      case 'executive':
        return <ExecutiveAccentTemplate resume={resume} theme={theme} />;
      default:
        return <ModernTwoColTemplate resume={resume} theme={theme} />;
    }
  };

  const cssVars = {
    '--resume-primary': theme.primaryColor,
    '--resume-font-size': `${theme.fontSize}px`,
    '--resume-line-height': String(theme.lineHeight),
    '--resume-padding': `${theme.pagePadding}mm`,
    fontFamily: FONT_STACKS[theme.fontFamily] ?? FONT_STACKS.sans,
    width: '210mm',
    minHeight: '297mm',
    backgroundColor: '#ffffff',
    color: '#1e293b',
    ...style,
  } as React.CSSProperties;

  return (
    <div
      ref={sheetRef}
      className={`print-page relative bg-white text-slate-800 shadow-[0_10px_35px_-5px_rgba(15,23,42,0.14)] ring-1 ring-slate-200/80 ${className}`}
      style={cssVars}
    >
      {renderActiveTemplate()}
    </div>
  );
};