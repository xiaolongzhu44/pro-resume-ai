import React from 'react';
import {
  FontFamilyId,
  PersonalInfo,
  ResumeData,
  SectionId,
  ThemeConfig,
} from '../../types/resume';

export interface TemplateProps {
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

function getMaskedPersonalInfo(info: PersonalInfo, anonymize: boolean): PersonalInfo {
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
  const baseOrder = resume.sectionOrder?.length ? [...resume.sectionOrder] : [...DEFAULT_ORDER];
  for (const cs of resume.customSections ?? []) {
    const cid: SectionId = `custom:${cs.id}`;
    if (!baseOrder.includes(cid)) {
      baseOrder.push(cid);
    }
  }
  return baseOrder.filter((id) => !hidden.has(id));
}

export const ClassicTemplate: React.FC<TemplateProps> = ({ resume, theme }) => {
  const info = getMaskedPersonalInfo(resume.personalInfo, theme.anonymizeMode);
  const sections = getOrderedSections(resume);
  const primary = theme.primaryColor || '#2563eb';
  const fontFamily = FONT_STACKS[theme.fontFamily] ?? FONT_STACKS.sans;

  const contactItems = [
    info.phone,
    info.email,
    info.location,
    info.website,
    info.github,
    info.linkedin,
  ].filter((v): v is string => Boolean(v && v.trim()));

  const renderSectionTitle = (title: string) => (
    <h2
      className="font-bold tracking-wide uppercase mb-2 pb-1"
      style={{
        fontSize: '1.08em',
        color: primary,
        borderBottom: `1.5px solid ${primary}`,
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
          <section key="summary" className="mb-3.5 print-avoid-break">
            {renderSectionTitle('个人简介 / Summary')}
            <p className="text-slate-700 whitespace-pre-line">{resume.summary}</p>
          </section>
        );
      }

      case 'experience': {
        if (!resume.experience?.length) return null;
        return (
          <section key="experience" className="mb-3.5">
            {renderSectionTitle('工作经历 / Experience')}
            <div className="space-y-3">
              {resume.experience.map((exp) => (
                <div key={exp.id} className="print-avoid-break">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="font-bold text-slate-900" style={{ fontSize: '1.04em' }}>
                      {exp.company}
                      {exp.location ? (
                        <span className="font-normal text-slate-500 text-[0.92em]">
                          {' '}
                          · {exp.location}
                        </span>
                      ) : null}
                    </div>
                    <div className="text-slate-600 text-[0.9em] shrink-0 font-medium">
                      {exp.startDate} – {exp.current ? '至今' : exp.endDate}
                    </div>
                  </div>
                  <div className="font-semibold text-slate-700 mb-1" style={{ fontSize: '0.96em' }}>
                    {exp.role}
                  </div>
                  {exp.highlights?.length > 0 && (
                    <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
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
          <section key="projects" className="mb-3.5">
            {renderSectionTitle('项目经历 / Projects')}
            <div className="space-y-2.5">
              {resume.projects.map((proj) => (
                <div key={proj.id} className="print-avoid-break">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="font-bold text-slate-900" style={{ fontSize: '1.03em' }}>
                      {proj.name}
                      {proj.role ? (
                        <span className="font-medium text-slate-600"> — {proj.role}</span>
                      ) : null}
                    </div>
                    <div className="text-slate-600 text-[0.9em] shrink-0">
                      {proj.startDate}
                      {proj.endDate ? ` – ${proj.endDate}` : ''}
                    </div>
                  </div>
                  {(proj.techStack?.length > 0 || proj.link) && (
                    <div className="text-[0.88em] text-slate-500 mb-1 flex flex-wrap gap-x-3">
                      {proj.techStack?.length > 0 && (
                        <span>技术栈：{proj.techStack.join(' / ')}</span>
                      )}
                      {proj.link && <span>链接：{proj.link}</span>}
                    </div>
                  )}
                  {proj.highlights?.length > 0 && (
                    <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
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
          <section key="education" className="mb-3.5">
            {renderSectionTitle('教育背景 / Education')}
            <div className="space-y-2">
              {resume.education.map((edu) => (
                <div key={edu.id} className="print-avoid-break">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="font-bold text-slate-900">
                      {edu.school}
                      <span className="font-normal text-slate-700">
                        {' '}
                        · {edu.degree}
                        {edu.major ? ` · ${edu.major}` : ''}
                      </span>
                      {edu.gpa ? (
                        <span className="font-normal text-slate-500 text-[0.9em]">
                          {' '}
                          (GPA: {edu.gpa})
                        </span>
                      ) : null}
                    </div>
                    <div className="text-slate-600 text-[0.9em] shrink-0">
                      {edu.startDate} – {edu.endDate}
                    </div>
                  </div>
                  {edu.highlights?.length > 0 && (
                    <ul className="list-disc pl-4 mt-0.5 space-y-0.5 text-slate-700">
                      {edu.highlights.filter(Boolean).map((item, idx) => (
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

      case 'skills': {
        if (!resume.skills?.length) return null;
        return (
          <section key="skills" className="mb-3.5 print-avoid-break">
            {renderSectionTitle('专业技能 / Skills')}
            <div className="space-y-1">
              {resume.skills.map((group) => (
                <div key={group.id} className="text-slate-700">
                  <span className="font-semibold text-slate-900">{group.category}：</span>
                  <span>{group.items.join(' · ')}</span>
                </div>
              ))}
            </div>
          </section>
        );
      }

      case 'certifications': {
        if (!resume.certifications?.length) return null;
        return (
          <section key="certifications" className="mb-3.5 print-avoid-break">
            {renderSectionTitle('证书荣誉 / Certifications')}
            <div className="space-y-1">
              {resume.certifications.map((cert) => (
                <div key={cert.id} className="flex items-baseline justify-between gap-2 text-slate-700">
                  <div>
                    <span className="font-semibold text-slate-900">{cert.name}</span>
                    {cert.issuer ? <span className="text-slate-600"> — {cert.issuer}</span> : null}
                    {cert.credentialId ? (
                      <span className="text-slate-500 text-[0.88em]"> ({cert.credentialId})</span>
                    ) : null}
                  </div>
                  {cert.date && <span className="text-slate-500 text-[0.9em] shrink-0">{cert.date}</span>}
                </div>
              ))}
            </div>
          </section>
        );
      }

      case 'languages': {
        if (!resume.languages?.length) return null;
        return (
          <section key="languages" className="mb-3.5 print-avoid-break">
            {renderSectionTitle('语言能力 / Languages')}
            <div className="flex flex-wrap gap-x-5 gap-y-1 text-slate-700">
              {resume.languages.map((lang) => (
                <span key={lang.id}>
                  <strong className="text-slate-900">{lang.language}</strong>
                  {lang.proficiency ? ` (${lang.proficiency})` : ''}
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
            <section key={sectionId} className="mb-3.5">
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
                      {item.date && (
                        <div className="text-slate-600 text-[0.9em] shrink-0">{item.date}</div>
                      )}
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
        padding: `${theme.pagePadding}mm`,
      }}
    >
      {/* Classic Centered Header */}
      <header className="text-center mb-4 pb-3 border-b border-slate-300">
        <h1 className="font-bold tracking-tight text-slate-900" style={{ fontSize: '1.95em', lineHeight: 1.2 }}>
          {info.fullName || '未命名候选人'}
        </h1>
        {info.jobTitle && (
          <div className="font-medium mt-1" style={{ fontSize: '1.08em', color: primary }}>
            {info.jobTitle}
          </div>
        )}
        {contactItems.length > 0 && (
          <div className="mt-2 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 text-slate-600 text-[0.9em]">
            {contactItems.map((item, idx) => (
              <React.Fragment key={idx}>
                {idx > 0 && <span className="text-slate-300">|</span>}
                <span>{item}</span>
              </React.Fragment>
            ))}
          </div>
        )}
      </header>

      {/* Ordered Sections */}
      <div>{sections.map((id) => renderSection(id))}</div>
    </div>
  );
};