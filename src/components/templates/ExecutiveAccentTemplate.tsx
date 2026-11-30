import React from 'react';
import {
  FontFamilyId,
  PersonalInfo,
  ResumeData,
  SectionId,
  ThemeConfig,
} from '../../types/resume';

export interface ExecutiveAccentTemplateProps {
  resume: ResumeData;
  theme: ThemeConfig;
}

const FONT_STACKS: Record<FontFamilyId, string> = {
  sans: '"Inter", "Noto Sans SC", -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif',
  serif: '"Georgia", "Noto Serif SC", "Songti SC", "SimSun", serif',
  modern: '"Plus Jakarta Sans", "Inter", "Noto Sans SC", "PingFang SC", sans-serif',
  compact: '"Roboto Condensed", "Inter", "Noto Sans SC", "PingFang SC", sans-serif',
};

const DEFAULT_ORDER: SectionId[] = [
  'summary',
  'experience',
  'projects',
  'education',
  'skills',
  'certifications',
  'languages',
];

function maskInfo(info: PersonalInfo, anonymize: boolean): PersonalInfo {
  if (!anonymize) return info;
  return {
    ...info,
    fullName: info.fullName ? '张*' : '',
    phone: info.phone ? '138****8888' : '',
    email: info.email ? '***@example.com' : '',
  };
}

function getOrderedSections(resume: ResumeData): SectionId[] {
  const hidden = new Set(resume.hiddenSections ?? []);
  const order = resume.sectionOrder?.length ? [...resume.sectionOrder] : [...DEFAULT_ORDER];
  for (const cs of resume.customSections ?? []) {
    const cid: SectionId = `custom:${cs.id}`;
    if (!order.includes(cid)) order.push(cid);
  }
  return order.filter((id) => !hidden.has(id));
}

export const ExecutiveAccentTemplate: React.FC<ExecutiveAccentTemplateProps> = ({
  resume,
  theme,
}) => {
  const info = maskInfo(resume.personalInfo, theme.anonymizeMode);
  const sections = getOrderedSections(resume);
  const primary = theme.primaryColor || '#1e3a8a';
  const fontFamily = FONT_STACKS[theme.fontFamily] ?? FONT_STACKS.sans;

  const contactItems = [
    info.phone,
    info.email,
    info.location,
    info.linkedin,
    info.website,
    info.github,
  ].filter((v): v is string => Boolean(v && v.trim()));

  const renderSectionTitle = (title: string) => (
    <h2
      className="font-bold tracking-wide text-slate-900 mb-2 pl-2.5"
      style={{
        fontSize: '1.08em',
        borderLeft: `3.5px solid ${primary}`,
      }}
    >
      {title}
    </h2>
  );

  const renderSection = (sectionId: SectionId) => {
    switch (sectionId) {
      case 'summary': {
        if (!resume.summary?.trim()) return null;
        return (
          <section key="summary" className="mb-4 print-avoid-break">
            {renderSectionTitle('核心资历与管理摘要')}
            <div
              className="p-3 rounded-md text-slate-700 whitespace-pre-line"
              style={{
                backgroundColor: `color-mix(in srgb, ${primary} 4%, #f8fafc)`,
                border: `1px solid color-mix(in srgb, ${primary} 15%, #e2e8f0)`,
              }}
            >
              {resume.summary}
            </div>
          </section>
        );
      }

      case 'experience': {
        if (!resume.experience?.length) return null;
        return (
          <section key="experience" className="mb-4">
            {renderSectionTitle('职业履历')}
            <div className="space-y-3.5">
              {resume.experience.map((exp) => (
                <div key={exp.id} className="print-avoid-break">
                  <div className="flex items-baseline justify-between gap-2">
                    <div>
                      <span className="font-bold text-slate-900" style={{ fontSize: '1.05em' }}>
                        {exp.role}
                      </span>
                      <span className="mx-1.5 text-slate-400">|</span>
                      <span className="font-semibold" style={{ color: primary }}>
                        {exp.company}
                      </span>
                      {exp.location ? (
                        <span className="text-slate-500 text-[0.9em]"> · {exp.location}</span>
                      ) : null}
                    </div>
                    <span
                      className="px-2 py-0.5 rounded text-[0.84em] font-semibold shrink-0"
                      style={{
                        backgroundColor: `color-mix(in srgb, ${primary} 9%, #f1f5f9)`,
                        color: primary,
                      }}
                    >
                      {exp.startDate} – {exp.current ? '至今' : exp.endDate}
                    </span>
                  </div>
                  {exp.highlights?.length > 0 && (
                    <ul className="list-disc pl-4 mt-1.5 space-y-0.5 text-slate-700">
                      {exp.highlights.filter(Boolean).map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        );
      }

      case 'projects': {
        if (!resume.projects?.length) return null;
        return (
          <section key="projects" className="mb-4">
            {renderSectionTitle('关键项目与成果')}
            <div className="space-y-2.5">
              {resume.projects.map((proj) => (
                <div key={proj.id} className="print-avoid-break">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="font-bold text-slate-900">
                      {proj.name}
                      {proj.role ? (
                        <span className="font-medium text-slate-600"> · {proj.role}</span>
                      ) : null}
                    </div>
                    <span className="text-[0.88em] text-slate-500 shrink-0">
                      {proj.startDate}
                      {proj.endDate ? ` – ${proj.endDate}` : ''}
                    </span>
                  </div>
                  {proj.techStack?.length > 0 && (
                    <div className="text-[0.88em] text-slate-500 mt-0.5">
                      核心领域 / 技术：{proj.techStack.join(' · ')}
                    </div>
                  )}
                  {proj.highlights?.length > 0 && (
                    <ul className="list-disc pl-4 mt-1 space-y-0.5 text-slate-700">
                      {proj.highlights.filter(Boolean).map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        );
      }

      case 'education': {
        if (!resume.education?.length) return null;
        return (
          <section key="education" className="mb-4">
            {renderSectionTitle('教育背景')}
            <div className="space-y-2">
              {resume.education.map((edu) => (
                <div key={edu.id} className="print-avoid-break">
                  <div className="flex items-baseline justify-between gap-2">
                    <div>
                      <span className="font-bold text-slate-900">{edu.school}</span>
                      <span className="text-slate-700">
                        {' '}
                        · {edu.degree}
                        {edu.major ? ` · ${edu.major}` : ''}
                      </span>
                      {edu.gpa ? (
                        <span className="text-slate-500 text-[0.9em]"> (GPA: {edu.gpa})</span>
                      ) : null}
                    </div>
                    <span className="text-[0.88em] text-slate-500 shrink-0">
                      {edu.startDate} – {edu.endDate}
                    </span>
                  </div>
                  {edu.highlights?.length > 0 && (
                    <ul className="list-disc pl-4 mt-0.5 space-y-0.5 text-slate-700">
                      {edu.highlights.filter(Boolean).map((h, idx) => (
                        <li key={idx}>{h}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        );
      }

      case 'skills': {
        if (!resume.skills?.length) return null;
        return (
          <section key="skills" className="mb-4 print-avoid-break">
            {renderSectionTitle('专业能力矩阵')}
            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
              {resume.skills.map((group) => (
                <div key={group.id} className="text-slate-700">
                  <span className="font-bold text-slate-900">{group.category}：</span>
                  <span>{group.items.join('、')}</span>
                </div>
              ))}
            </div>
          </section>
        );
      }

      case 'certifications': {
        if (!resume.certifications?.length) return null;
        return (
          <section key="certifications" className="mb-4 print-avoid-break">
            {renderSectionTitle('资质与荣誉')}
            <div className="space-y-1">
              {resume.certifications.map((cert) => (
                <div key={cert.id} className="flex justify-between gap-2 text-slate-700">
                  <span>
                    <strong className="text-slate-900">{cert.name}</strong>
                    {cert.issuer ? ` — ${cert.issuer}` : ''}
                  </span>
                  {cert.date && <span className="text-slate-500 text-[0.9em]">{cert.date}</span>}
                </div>
              ))}
            </div>
          </section>
        );
      }

      case 'languages': {
        if (!resume.languages?.length) return null;
        return (
          <section key="languages" className="mb-4 print-avoid-break">
            {renderSectionTitle('语言能力')}
            <div className="flex flex-wrap gap-x-6 gap-y-1 text-slate-700">
              {resume.languages.map((lang) => (
                <span key={lang.id}>
                  <strong className="text-slate-900">{lang.language}</strong>
                  {lang.proficiency ? ` — ${lang.proficiency}` : ''}
                </span>
              ))}
            </div>
          </section>
        );
      }

      default: {
        if (sectionId.startsWith('custom:')) {
          const customId = sectionId.slice(7);
          const custom = resume.customSections?.find((c) => c.id === customId);
          if (!custom || !custom.items?.length) return null;
          return (
            <section key={sectionId} className="mb-4">
              {renderSectionTitle(custom.title)}
              <div className="space-y-2">
                {custom.items.map((item) => (
                  <div key={item.id} className="print-avoid-break">
                    <div className="flex items-baseline justify-between gap-2">
                      <div className="font-bold text-slate-900">
                        {item.title}
                        {item.subtitle ? (
                          <span className="font-normal text-slate-600"> · {item.subtitle}</span>
                        ) : null}
                      </div>
                      {item.date && <span className="text-[0.88em] text-slate-500">{item.date}</span>}
                    </div>
                    {item.highlights?.length > 0 && (
                      <ul className="list-disc pl-4 mt-0.5 space-y-0.5 text-slate-700">
                        {item.highlights.filter(Boolean).map((h, idx) => (
                          <li key={idx}>{h}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>
          );
        }
        return null;
      }
    }
  };

  return (
    <div
      className="w-full text-slate-800"
      style={{
        fontFamily,
        fontSize: `${theme.fontSize}px`,
        lineHeight: theme.lineHeight,
      }}
    >
      {/* Executive Accent Banner Header */}
      <header
        className="text-white"
        style={{
          backgroundColor: primary,
          padding: `${Math.max(10, theme.pagePadding - 2)}mm ${theme.pagePadding}mm`,
        }}
      >
        <h1 className="font-bold tracking-tight" style={{ fontSize: '2.05em', lineHeight: 1.15 }}>
          {info.fullName || '未命名候选人'}
        </h1>
        {info.jobTitle && (
          <div className="mt-1 font-medium text-white/90" style={{ fontSize: '1.1em' }}>
            {info.jobTitle}
          </div>
        )}
        {contactItems.length > 0 && (
          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-white/85 text-[0.88em]">
            {contactItems.map((item, idx) => (
              <React.Fragment key={idx}>
                {idx > 0 && <span className="text-white/40">|</span>}
                <span>{item}</span>
              </React.Fragment>
            ))}
          </div>
        )}
      </header>

      {/* Main Content */}
      <div
        style={{
          padding: `${Math.max(8, theme.pagePadding - 2)}mm ${theme.pagePadding}mm ${theme.pagePadding}mm`,
        }}
      >
        {sections.map((id) => renderSection(id))}
      </div>
    </div>
  );
};