import React from 'react';
import {
  User,
  Briefcase,
  Mail,
  Phone,
  MapPin,
  Globe,
  Github,
  Linkedin,
  Sparkles,
  FileText,
} from 'lucide-react';
import { useResumeStore } from '../../store/useResumeStore';
import { PersonalInfo } from '../../types/resume';

export interface PersonalInfoFormProps {
  onOpenAiEnhance?: (text: string, onApply: (newText: string) => void) => void;
}

export const PersonalInfoForm: React.FC<PersonalInfoFormProps> = ({ onOpenAiEnhance }) => {
  const { activeResume, updateActiveResume } = useResumeStore();
  const { personalInfo, summary } = activeResume;

  const updateField = <K extends keyof PersonalInfo>(field: K, value: PersonalInfo[K]) => {
    updateActiveResume((prev) => ({
      ...prev,
      personalInfo: {
        ...prev.personalInfo,
        [field]: value,
      },
    }));
  };

  const updateSummary = (value: string) => {
    updateActiveResume((prev) => ({
      ...prev,
      summary: value,
    }));
  };

  const inputClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder-slate-400 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20';

  const labelClass = 'mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600';

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div>
          <label className={labelClass}>
            <User className="h-3.5 w-3.5 text-slate-400" />
            姓名 <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={personalInfo.fullName}
            onChange={(e) => updateField('fullName', e.target.value)}
            placeholder="例如：林致远"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>
            <Briefcase className="h-3.5 w-3.5 text-slate-400" />
            求职意向 / 职位头衔 <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={personalInfo.jobTitle}
            onChange={(e) => updateField('jobTitle', e.target.value)}
            placeholder="例如：高级前端工程师"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>
            <Mail className="h-3.5 w-3.5 text-slate-400" />
            电子邮箱 <span className="text-rose-500">*</span>
          </label>
          <input
            type="email"
            value={personalInfo.email}
            onChange={(e) => updateField('email', e.target.value)}
            placeholder="name@example.com"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>
            <Phone className="h-3.5 w-3.5 text-slate-400" />
            联系电话 <span className="text-rose-500">*</span>
          </label>
          <input
            type="tel"
            value={personalInfo.phone}
            onChange={(e) => updateField('phone', e.target.value)}
            placeholder="138-0000-0000"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>
            <MapPin className="h-3.5 w-3.5 text-slate-400" />
            所在城市
          </label>
          <input
            type="text"
            value={personalInfo.location}
            onChange={(e) => updateField('location', e.target.value)}
            placeholder="例如：上海 · 浦东新区"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>
            <Globe className="h-3.5 w-3.5 text-slate-400" />
            个人主页 / 作品集
          </label>
          <input
            type="url"
            value={personalInfo.website ?? ''}
            onChange={(e) => updateField('website', e.target.value)}
            placeholder="https://yoursite.dev"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>
            <Github className="h-3.5 w-3.5 text-slate-400" />
            GitHub
          </label>
          <input
            type="text"
            value={personalInfo.github ?? ''}
            onChange={(e) => updateField('github', e.target.value)}
            placeholder="github.com/username"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>
            <Linkedin className="h-3.5 w-3.5 text-slate-400" />
            LinkedIn
          </label>
          <input
            type="text"
            value={personalInfo.linkedin ?? ''}
            onChange={(e) => updateField('linkedin', e.target.value)}
            placeholder="linkedin.com/in/username"
            className={inputClass}
          />
        </div>
      </div>

      {/* Summary */}
      <div className="border-t border-slate-100 pt-4">
        <div className="mb-2 flex items-center justify-between">
          <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
            <FileText className="h-3.5 w-3.5 text-slate-400" />
            个人简介 / 核心优势
          </label>
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-400">{summary.length} 字</span>
            {onOpenAiEnhance && (
              <button
                type="button"
                onClick={() => onOpenAiEnhance(summary, updateSummary)}
                className="inline-flex items-center gap-1 rounded-md bg-gradient-to-r from-violet-50 to-blue-50 px-2.5 py-1 text-xs font-medium text-indigo-600 ring-1 ring-indigo-200/70 transition hover:from-violet-100 hover:to-blue-100"
              >
                <Sparkles className="h-3 w-3" />
                AI 润色
              </button>
            )}
          </div>
        </div>
        <textarea
          rows={4}
          value={summary}
          onChange={(e) => updateSummary(e.target.value)}
          placeholder="用 2-4 句话概括你的工作年限、核心技术栈/业务领域、代表性量化成果与个人优势..."
          className={`${inputClass} resize-y leading-relaxed`}
        />
      </div>
    </div>
  );
};