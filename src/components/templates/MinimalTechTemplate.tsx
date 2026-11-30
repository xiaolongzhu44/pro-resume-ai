import React from 'react';
import {
  FontFamilyId,
  PersonalInfo,
  ResumeData,
  SectionId,
  ThemeConfig,
} from '../../types/resume';

export interface MinimalTechTemplateProps {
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

export const MinimalTechTemplate: React.FC<MinimalTechTemplateProps> = ({ resume, theme }) => {
  const info = maskInfo(resume.personalInfo, theme.anonymizeMode);
  const sections = getOrderedSections(resume);
  const primary = theme.primaryColor || '#2563eb';
  const fontFamily = FONT_STACKS[theme.fontFamily] ?? FONT_STACKS.sans;

  const metaLinks = [
    info.email,
    info.phone,
    info.location,
    info.github,
    info.website,
    info.linkedin,
  ].filter((v): v is string => Boolean(v && v.trim()));

  const renderSectionTitle = (label: string) => (
    <div className="flex items-center gap-2 mb-2">
      <span className="font-mono text-[0.85em] font-bold" style={{ color: primary }}>
        //
      </span>
      <h2 className="font-bold tracking-wider uppercase text-slate-900" style={{ fontSize: '0.96em' }}>
        {label}
      </h2>
      <div className="flex-1 h-px bg-slate-200" />
    </div>
  );

  const renderSection = (sectionId: SectionId) => {
    switch (sectionId) {
      case 'summary': {
        if (!resume.summary?.trim()) return null;
        return (
          <section key="summary" className="mb-3.5 print-avoid-break">
            {renderSectionTitle('About')}
            <p className="text-slate-700 whitespace-pre-line">{resume.summary}</p>
          </section>
        );
      }

      case 'experience': {
        if (!resume.experience?.length) return null;
        return (
          <section key="experience" className="mb-3.5">
            {renderSectionTitle('Experience')}
            <div className="space-y-3">
              {resume.experience.map((exp) => (
                <div key={exp.id} className="print-avoid-break">
                  <div className="flex items-baseline justify-between gap-2">
                    <div>
                      <span className="font-bold text-slate-900" style={{ fontSize: '1.03em' }}>
                        {exp.role}
                      </span>
                      <span className="text-slate-400 mx-1.5">@</span>
                      <span className="font-semibold" style={{ color: primary }}>
                        {exp.company}
                      </span>
                      {exp.location ? (
                        <span className="text-slate-400 text-[0.88em]"> ({exp.location})</span>
                      ) : null}
                    </div>
                    <span className="font-mono text-[0.84em] text-slate-500 shrink-0">
                      {exp.startDate} → {exp.current ? 'Present' : exp.endDate}
                    </span>
                  </div>
                  {exp.highlights?.length > 0 && (
                    <ul className="mt-1 space-y-0.5 text-slate-700">
                      {exp.highlights.filter(Boolean).map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="font-mono text-[0.85em] mt-0.5 shrink-0" style={{ color: primary }}>
                            ▸
                          </span>
                          <span>{item}</span>
                        </li>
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
            {renderSectionTitle('Projects')}
            <div className="space-y-2.5">
              {resume.projects.map((proj) => (
                <div key={proj.id} className="print-avoid-break">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="flex items-baseline flex-wrap gap-x-2">
                      <span className="font-bold text-slate-900">{proj.name}</span>
                      {proj.role && <span className="text-slate-500 text-[0.9em]">{proj.role}</span>}
                      {proj.link && (
                        <span className="font-mono text-[0.82em]" style={{ color: primary }}>
                          [{proj.link}]
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-[0.84em] text-slate-500 shrink-0">
                      {proj.startDate}
                      {proj.endDate ? ` → ${proj.endDate}` : ''}
                    </span>
                  </div>
                  {proj.techStack?.length > 0 && (
                    <div className="flex flex-wrap gap-1 my-1">
                      {proj.techStack.map((tech, idx) => (
                        <span
                          key={idx}
                          className="font-mono text-[0.8em] px-1.5 py-0.2 rounded border border-slate-200 bg-slate-50 text-slate-700"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                  {proj.highlights?.length > 0 && (
                    <ul className="mt-0.5 space-y-0.5 text-slate-700">
                      {proj.highlights.filter(Boolean).map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="font-mono text-[0.85em] mt-0.5 shrink-0" style={{ color: primary }}>
                            ▸
                          </span>
                          <span>{item}</span>
                        </li>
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
            {renderSectionTitle('Tech Stack')}
            <div className="grid grid-cols-1 gap-1.5">
              {resume.skills.map((group) => (
                <div key={group.id} className="flex items-baseline gap-2">
                  <span className="font-mono font-semibold text-slate-900 text-[0.9em] min-w-[96px] shrink-0">
                    {group.category}:
                  </span>
                  <span className="text-slate-700">{group.items.join(' · ')}</span>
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
            {renderSectionTitle('Education')}
            <div className="space-y-2">
              {resume.education.map((edu) => (
                <div key={edu.id} className="print-avoid-break">
                  <div className="flex items-baseline justify-between gap-2">
                    <div>
                      <span className="font-bold text-slate-900">{edu.school}</span>
                      <span className="text-slate-600">
                        {' '}
                        — {edu.degree}
                        {edu.major ? `, ${edu.major}` : ''}
                      </span>
                      {edu.gpa ? (
                        <span className="font-mono text-[0.85em] text-slate-500">
                          {' '}
                          (GPA {edu.gpa})
                        </span>
                      ) : null}
                    </div>
                    <span className="font-mono text-[0.84em] text-slate-500 shrink-0">
                      {edu.startDate} → {edu.endDate}
                    </span>
                  </div>
                  {edu.highlights?.length > 0 && (
                    <ul className="mt-0.5 space-y-0.5 text-slate-700">
                      {edu.highlights.filter(Boolean).map((h, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="font-mono text-[0.85em] mt-0.5 shrink-0" style={{ color: primary }}>
                            ▸
                          </span>
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  )}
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
            {renderSectionTitle('Certifications')}
            <div className="space-y-1">
              {resume.certifications.map((cert) => (
                <div key={cert.id} className="flex justify-between gap-2 text-slate-700">
                  <span>
                    <strong className="text-slate-900">{cert.name}</strong>
                    {cert.issuer ? ` · ${cert.issuer}` : ''}
                  </span>
                  {cert.date && <span className="font-mono text-[0.84em] text-slate-500">{cert.date}</span>}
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
            {renderSectionTitle('Languages')}
            <div className="flex flex-wrap gap-x-5 gap-y-1 text-slate-700">
              {resume.languages.map((lang) => (
                <span key={lang.id}>
                  <strong className="text-slate-900">{lang.language}</strong>
                  {lang.proficiency ? ` · ${lang.proficiency}` : ''}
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
                      {item.date && <span className="font-mono text-[0.84em] text-slate-500">{item.date}</span>}
                    </div>
                    {item.highlights?.length > 0 && (
                      <ul className="mt-0.5 space-y-0.5 text-slate-700">
                        {item.highlights.filter(Boolean).map((h, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="font-mono text-[0.85em] mt-0.5 shrink-0" style={{ color: primary }}>
                              ▸
                            </span>
                            <span>{h}</span>
                          </li>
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
      {/* Minimal Left-Aligned Header */}
      <header className="mb-4 pb-3 border-b border-slate-200">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="font-bold tracking-tight text-slate-900" style={{ fontSize: '1.9em', lineHeight: 1.15 }}>
            {info.fullName || '未命名候选人'}
          </h1>
          {info.jobTitle && (
            <span className="font-mono text-[0.95em] font-semibold" style={{ color: primary }}>
              {info.jobTitle}
            </span>
          )}
        </div>
        {metaLinks.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[0.84em] text-slate-500">
            {metaLinks.map((item, idx) => (
              <span key={idx}>{item}</span>
            ))}
          </div>
        )}
      </header>

      <div>{sections.map((id) => renderSection(id))}</div>
    </div>
  );
};