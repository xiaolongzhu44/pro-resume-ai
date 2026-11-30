import React from 'react';
import { Mail, Phone, MapPin, Globe, Github, Linkedin } from 'lucide-react';
import {
  FontFamilyId,
  PersonalInfo,
  ResumeData,
  SectionId,
  ThemeConfig,
} from '../../types/resume';

export interface ModernTwoColTemplateProps {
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

const SIDEBAR_SECTIONS = new Set<SectionId>(['skills', 'education', 'certifications', 'languages']);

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

export const ModernTwoColTemplate: React.FC<ModernTwoColTemplateProps> = ({ resume, theme }) => {
  const info = maskInfo(resume.personalInfo, theme.anonymizeMode);
  const sections = getOrderedSections(resume);
  const primary = theme.primaryColor || '#2563eb';
  const fontFamily = FONT_STACKS[theme.fontFamily] ?? FONT_STACKS.sans;

  const sidebarIds = sections.filter((id) => SIDEBAR_SECTIONS.has(id));
  const mainIds = sections.filter((id) => !SIDEBAR_SECTIONS.has(id));

  const renderMainHeading = (title: string) => (
    <div className="flex items-center gap-2 mb-2">
      <span className="w-1.5 h-4 rounded-sm shrink-0" style={{ backgroundColor: primary }} />
      <h2 className="font-bold tracking-wide text-slate-900" style={{ fontSize: '1.08em' }}>
        {title}
      </h2>
      <div className="flex-1 h-px bg-slate-200" />
    </div>
  );

  const renderSidebarHeading = (title: string) => (
    <h2
      className="font-bold uppercase tracking-wider mb-2 pb-1 border-b"
      style={{
        fontSize: '0.96em',
        color: primary,
        borderColor: `color-mix(in srgb, ${primary} 25%, #e2e8f0)`,
      }}
    >
      {title}
    </h2>
  );

  const renderSidebarSection = (sectionId: SectionId) => {
    switch (sectionId) {
      case 'skills': {
        if (!resume.skills?.length) return null;
        return (
          <section key="skills" className="mb-4 print-avoid-break">
            {renderSidebarHeading('专业技能')}
            <div className="space-y-2.5">
              {resume.skills.map((group) => (
                <div key={group.id}>
                  <div className="font-semibold text-slate-800 text-[0.92em] mb-1">
                    {group.category}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {group.items.map((skill, idx) => (
                      <span
                        key={idx}
                        className="px-1.5 py-0.5 rounded text-[0.84em] font-medium"
                        style={{
                          backgroundColor: `color-mix(in srgb, ${primary} 10%, #ffffff)`,
                          color: '#334155',
                          border: `1px solid color-mix(in srgb, ${primary} 22%, #e2e8f0)`,
                        }}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      }

      case 'education': {
        if (!resume.education?.length) return null;
        return (
          <section key="education" className="mb-4 print-avoid-break">
            {renderSidebarHeading('教育背景')}
            <div className="space-y-2.5">
              {resume.education.map((edu) => (
                <div key={edu.id}>
                  <div className="font-bold text-slate-900 text-[0.95em]">{edu.school}</div>
                  <div className="text-slate-700 text-[0.88em]">
                    {edu.degree}
                    {edu.major ? ` · ${edu.major}` : ''}
                  </div>
                  <div className="text-slate-500 text-[0.82em]">
                    {edu.startDate} – {edu.endDate}
                    {edu.gpa ? ` · GPA ${edu.gpa}` : ''}
                  </div>
                  {edu.highlights?.length > 0 && (
                    <ul className="list-disc pl-3.5 mt-1 space-y-0.5 text-slate-600 text-[0.84em]">
                      {edu.highlights.filter(Boolean).map((h, i) => (
                        <li key={i}>{h}</li>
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
          <section key="certifications" className="mb-4 print-avoid-break">
            {renderSidebarHeading('证书荣誉')}
            <div className="space-y-1.5">
              {resume.certifications.map((cert) => (
                <div key={cert.id} className="text-[0.88em]">
                  <div className="font-semibold text-slate-800">{cert.name}</div>
                  <div className="text-slate-500 text-[0.88em]">
                    {[cert.issuer, cert.date].filter(Boolean).join(' · ')}
                  </div>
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
            {renderSidebarHeading('语言能力')}
            <div className="space-y-1">
              {resume.languages.map((lang) => (
                <div key={lang.id} className="flex justify-between text-[0.88em]">
                  <span className="font-medium text-slate-800">{lang.language}</span>
                  <span className="text-slate-500">{lang.proficiency}</span>
                </div>
              ))}
            </div>
          </section>
        );
      }

      default:
        return null;
    }
  };

  const renderMainSection = (sectionId: SectionId) => {
    switch (sectionId) {
      case 'summary': {
        if (!resume.summary?.trim()) return null;
        return (
          <section key="summary" className="mb-4 print-avoid-break">
            {renderMainHeading('个人简介')}
            <p className="text-slate-700 whitespace-pre-line">{resume.summary}</p>
          </section>
        );
      }

      case 'experience': {
        if (!resume.experience?.length) return null;
        return (
          <section key="experience" className="mb-4">
            {renderMainHeading('工作经历')}
            <div className="space-y-3">
              {resume.experience.map((exp) => (
                <div key={exp.id} className="print-avoid-break">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="font-bold text-slate-900" style={{ fontSize: '1.03em' }}>
                      {exp.role}
                    </div>
                    <span className="text-[0.86em] font-medium text-slate-500 shrink-0">
                      {exp.startDate} – {exp.current ? '至今' : exp.endDate}
                    </span>
                  </div>
                  <div className="font-semibold text-[0.94em] mb-1" style={{ color: primary }}>
                    {exp.company}
                    {exp.location ? (
                      <span className="font-normal text-slate-500"> · {exp.location}</span>
                    ) : null}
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
          <section key="projects" className="mb-4">
            {renderMainHeading('项目经历')}
            <div className="space-y-2.5">
              {resume.projects.map((proj) => (
                <div key={proj.id} className="print-avoid-break">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="font-bold text-slate-900" style={{ fontSize: '1.02em' }}>
                      {proj.name}
                      {proj.role ? (
                        <span className="font-normal text-slate-600"> · {proj.role}</span>
                      ) : null}
                    </div>
                    <span className="text-[0.86em] text-slate-500 shrink-0">
                      {proj.startDate}
                      {proj.endDate ? ` – ${proj.endDate}` : ''}
                    </span>
                  </div>
                  {proj.techStack?.length > 0 && (
                    <div className="flex flex-wrap gap-1 my-1">
                      {proj.techStack.map((tech, i) => (
                        <span
                          key={i}
                          className="px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 text-[0.8em] font-medium"
                        >
                          {tech}
                        </span>
                      ))}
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

      default: {
        if (sectionId.startsWith('custom:')) {
          const customId = sectionId.slice(7);
          const custom = resume.customSections?.find((c) => c.id === customId);
          if (!custom || !custom.items?.length) return null;
          return (
            <section key={sectionId} className="mb-4">
              {renderMainHeading(custom.title)}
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
                      {item.date && <span className="text-[0.86em] text-slate-500">{item.date}</span>}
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
      className="w-full text-slate-800 flex flex-col min-h-[297mm]"
      style={{
        fontFamily,
        fontSize: `${theme.fontSize}px`,
        lineHeight: theme.lineHeight,
        padding: `${theme.pagePadding}mm`,
      }}
    >
      {/* Top Identity Header */}
      <header
        className="pb-3.5 mb-4 border-b-2 flex flex-wrap items-end justify-between gap-3"
        style={{ borderColor: primary }}
      >
        <div>
          <h1 className="font-extrabold tracking-tight text-slate-900" style={{ fontSize: '2em', lineHeight: 1.15 }}>
            {info.fullName || '未命名候选人'}
          </h1>
          {info.jobTitle && (
            <div className="font-semibold mt-1" style={{ fontSize: '1.08em', color: primary }}>
              {info.jobTitle}
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-[0.86em] text-slate-600 max-w-[60%] justify-end">
          {info.phone && (
            <span className="inline-flex items-center gap-1">
              <Phone className="w-3 h-3 shrink-0" style={{ color: primary }} />
              {info.phone}
            </span>
          )}
          {info.email && (
            <span className="inline-flex items-center gap-1">
              <Mail className="w-3 h-3 shrink-0" style={{ color: primary }} />
              {info.email}
            </span>
          )}
          {info.location && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3 h-3 shrink-0" style={{ color: primary }} />
              {info.location}
            </span>
          )}
          {info.website && (
            <span className="inline-flex items-center gap-1">
              <Globe className="w-3 h-3 shrink-0" style={{ color: primary }} />
              {info.website}
            </span>
          )}
          {info.github && (
            <span className="inline-flex items-center gap-1">
              <Github className="w-3 h-3 shrink-0" style={{ color: primary }} />
              {info.github}
            </span>
          )}
          {info.linkedin && (
            <span className="inline-flex items-center gap-1">
              <Linkedin className="w-3 h-3 shrink-0" style={{ color: primary }} />
              {info.linkedin}
            </span>
          )}
        </div>
      </header>

      {/* Two-Column Body */}
      <div className="flex-1 grid grid-cols-12 gap-5 items-start">
        <aside
          className="col-span-4 rounded-lg p-3"
          style={{
            backgroundColor: `color-mix(in srgb, ${primary} 5%, #f8fafc)`,
            border: `1px solid color-mix(in srgb, ${primary} 14%, #e2e8f0)`,
          }}
        >
          {sidebarIds.map((id) => renderSidebarSection(id))}
        </aside>
        <main className="col-span-8">
          {mainIds.map((id) => renderMainSection(id))}
        </main>
      </div>
    </div>
  );
};