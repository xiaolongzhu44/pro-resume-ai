import React, { useState } from 'react';
import { Plus, Trash2, ChevronUp, ChevronDown, GraduationCap } from 'lucide-react';
import { useResumeStore } from '../../store/useResumeStore';
import { EducationItem } from '../../types/resume';

export const EducationForm: React.FC = () => {
  const { activeResume, updateActiveResume } = useResumeStore();
  const educationList = activeResume.education;
  const [expandedId, setExpandedId] = useState<string | null>(educationList[0]?.id ?? null);

  const addEducation = () => {
    const newItem: EducationItem = {
      id: `edu-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      school: '',
      degree: '本科',
      major: '',
      location: '',
      startDate: '',
      endDate: '',
      gpa: '',
      highlights: [],
    };
    updateActiveResume((prev) => ({
      ...prev,
      education: [newItem, ...prev.education],
    }));
    setExpandedId(newItem.id);
  };

  const updateItem = (id: string, patch: Partial<EducationItem>) => {
    updateActiveResume((prev) => ({
      ...prev,
      education: prev.education.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  };

  const removeItem = (id: string) => {
    updateActiveResume((prev) => ({
      ...prev,
      education: prev.education.filter((item) => item.id !== id),
    }));
  };

  const moveItem = (index: number, direction: 'up' | 'down') => {
    const target = direction === 'up' ? index - 1 : index + 1;
    if (target < 0 || target >= educationList.length) return;
    updateActiveResume((prev) => {
      const next = [...prev.education];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return { ...prev, education: next };
    });
  };

  const addHighlight = (eduId: string) => {
    updateActiveResume((prev) => ({
      ...prev,
      education: prev.education.map((edu) =>
        edu.id === eduId ? { ...edu, highlights: [...edu.highlights, ''] } : edu
      ),
    }));
  };

  const updateHighlight = (eduId: string, idx: number, value: string) => {
    updateActiveResume((prev) => ({
      ...prev,
      education: prev.education.map((edu) => {
        if (edu.id !== eduId) return edu;
        const next = [...edu.highlights];
        next[idx] = value;
        return { ...edu, highlights: next };
      }),
    }));
  };

  const removeHighlight = (eduId: string, idx: number) => {
    updateActiveResume((prev) => ({
      ...prev,
      education: prev.education.map((edu) => {
        if (edu.id !== eduId) return edu;
        return { ...edu, highlights: edu.highlights.filter((_, i) => i !== idx) };
      }),
    }));
  };

  const inputClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-800 placeholder-slate-400 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20';

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500">填写最高学历及主要学术荣誉、奖学金或核心课程</p>
        <button
          type="button"
          onClick={addEducation}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white shadow-xs transition hover:bg-blue-700"
        >
          <Plus className="h-3.5 w-3.5" />
          添加教育背景
        </button>
      </div>

      {educationList.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-6 text-center text-sm text-slate-500">
          暂无教育背景，点击右上角「添加教育背景」
        </div>
      )}

      {educationList.map((edu, index) => {
        const isExpanded = expandedId === edu.id;
        return (
          <div
            key={edu.id}
            className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs"
          >
            <div
              onClick={() => setExpandedId(isExpanded ? null : edu.id)}
              className="flex cursor-pointer items-center justify-between gap-2 bg-slate-50/70 px-3.5 py-2.5 hover:bg-slate-100/70"
            >
              <div className="flex min-w-0 items-center gap-2">
                <GraduationCap className="h-4 w-4 shrink-0 text-blue-500" />
                <div className="min-w-0 truncate">
                  <span className="text-sm font-semibold text-slate-800">
                    {edu.school || '未填写学校'}
                  </span>
                  {(edu.degree || edu.major) && (
                    <span className="ml-2 text-xs text-slate-500">
                      · {[edu.degree, edu.major].filter(Boolean).join(' · ')}
                    </span>
                  )}
                </div>
              </div>

              <div
                className="flex shrink-0 items-center gap-1"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => moveItem(index, 'up')}
                  disabled={index === 0}
                  className="rounded p-1 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 disabled:opacity-30"
                >
                  <ChevronUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveItem(index, 'down')}
                  disabled={index === educationList.length - 1}
                  className="rounded p-1 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 disabled:opacity-30"
                >
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => removeItem(edu.id)}
                  className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {isExpanded && (
              <div className="space-y-3 border-t border-slate-100 p-3.5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">学校名称</label>
                    <input
                      type="text"
                      value={edu.school}
                      onChange={(e) => updateItem(edu.id, { school: e.target.value })}
                      placeholder="例如：浙江大学"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">学历层次</label>
                    <input
                      type="text"
                      value={edu.degree}
                      onChange={(e) => updateItem(edu.id, { degree: e.target.value })}
                      placeholder="例如：本科 / 硕士"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">专业名称</label>
                    <input
                      type="text"
                      value={edu.major}
                      onChange={(e) => updateItem(edu.id, { major: e.target.value })}
                      placeholder="例如：计算机科学与技术"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">GPA / 排名</label>
                    <input
                      type="text"
                      value={edu.gpa ?? ''}
                      onChange={(e) => updateItem(edu.id, { gpa: e.target.value })}
                      placeholder="例如：3.85 / 4.0（前 5%）"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">城市</label>
                    <input
                      type="text"
                      value={edu.location}
                      onChange={(e) => updateItem(edu.id, { location: e.target.value })}
                      placeholder="例如：杭州"
                      className={inputClass}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-600">入学</label>
                      <input
                        type="text"
                        value={edu.startDate}
                        onChange={(e) => updateItem(edu.id, { startDate: e.target.value })}
                        placeholder="2015.09"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-600">毕业</label>
                      <input
                        type="text"
                        value={edu.endDate}
                        onChange={(e) => updateItem(edu.id, { endDate: e.target.value })}
                        placeholder="2019.06"
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>

                {/* Honors / Highlights */}
                <div className="space-y-2 border-t border-slate-100 pt-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-700">荣誉奖项 / 主修课程</span>
                    <button
                      type="button"
                      onClick={() => addHighlight(edu.id)}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50"
                    >
                      <Plus className="h-3 w-3" />
                      添加条目
                    </button>
                  </div>
                  {edu.highlights.map((hl, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={hl}
                        onChange={(e) => updateHighlight(edu.id, idx, e.target.value)}
                        placeholder="例如：国家奖学金、ACM 区域赛银奖"
                        className={inputClass}
                      />
                      <button
                        type="button"
                        onClick={() => removeHighlight(edu.id, idx)}
                        className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};