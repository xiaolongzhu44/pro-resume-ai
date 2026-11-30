import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  Sparkles,
  Building2,
  GripVertical,
} from 'lucide-react';
import { useResumeStore } from '../../store/useResumeStore';
import { ExperienceItem } from '../../types/resume';

export interface ExperienceFormProps {
  onOpenAiEnhance?: (text: string, onApply: (newText: string) => void) => void;
}

export const ExperienceForm: React.FC<ExperienceFormProps> = ({ onOpenAiEnhance }) => {
  const { activeResume, updateActiveResume } = useResumeStore();
  const experiences = activeResume.experience;
  const [expandedId, setExpandedId] = useState<string | null>(experiences[0]?.id ?? null);

  const addExperience = () => {
    const newItem: ExperienceItem = {
      id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      company: '',
      role: '',
      location: '',
      startDate: '',
      endDate: '',
      current: false,
      highlights: [''],
    };
    updateActiveResume((prev) => ({
      ...prev,
      experience: [newItem, ...prev.experience],
    }));
    setExpandedId(newItem.id);
  };

  const updateItem = (id: string, patch: Partial<ExperienceItem>) => {
    updateActiveResume((prev) => ({
      ...prev,
      experience: prev.experience.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  };

  const removeItem = (id: string) => {
    updateActiveResume((prev) => ({
      ...prev,
      experience: prev.experience.filter((item) => item.id !== id),
    }));
  };

  const moveItem = (index: number, direction: 'up' | 'down') => {
    const target = direction === 'up' ? index - 1 : index + 1;
    if (target < 0 || target >= experiences.length) return;
    updateActiveResume((prev) => {
      const next = [...prev.experience];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return { ...prev, experience: next };
    });
  };

  const updateBullet = (expId: string, bulletIdx: number, value: string) => {
    updateActiveResume((prev) => ({
      ...prev,
      experience: prev.experience.map((exp) => {
        if (exp.id !== expId) return exp;
        const highlights = [...exp.highlights];
        highlights[bulletIdx] = value;
        return { ...exp, highlights };
      }),
    }));
  };

  const addBullet = (expId: string) => {
    updateActiveResume((prev) => ({
      ...prev,
      experience: prev.experience.map((exp) =>
        exp.id === expId ? { ...exp, highlights: [...exp.highlights, ''] } : exp
      ),
    }));
  };

  const removeBullet = (expId: string, bulletIdx: number) => {
    updateActiveResume((prev) => ({
      ...prev,
      experience: prev.experience.map((exp) => {
        if (exp.id !== expId) return exp;
        const highlights = exp.highlights.filter((_, idx) => idx !== bulletIdx);
        return { ...exp, highlights: highlights.length > 0 ? highlights : [''] };
      }),
    }));
  };

  const moveBullet = (expId: string, bulletIdx: number, direction: 'up' | 'down') => {
    updateActiveResume((prev) => ({
      ...prev,
      experience: prev.experience.map((exp) => {
        if (exp.id !== expId) return exp;
        const target = direction === 'up' ? bulletIdx - 1 : bulletIdx + 1;
        if (target < 0 || target >= exp.highlights.length) return exp;
        const next = [...exp.highlights];
        const [moved] = next.splice(bulletIdx, 1);
        next.splice(target, 0, moved);
        return { ...exp, highlights: next };
      }),
    }));
  };

  const inputClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-800 placeholder-slate-400 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20';

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500">按时间倒序排列，建议每段经历保留 3-5 条量化成果</p>
        <button
          type="button"
          onClick={addExperience}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white shadow-xs transition hover:bg-blue-700"
        >
          <Plus className="h-3.5 w-3.5" />
          添加工作经历
        </button>
      </div>

      {experiences.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-6 text-center text-sm text-slate-500">
          暂无工作经历，点击右上角「添加工作经历」开始填写
        </div>
      )}

      {experiences.map((exp, index) => {
        const isExpanded = expandedId === exp.id;
        return (
          <div
            key={exp.id}
            className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs transition"
          >
            {/* Card Header */}
            <div
              onClick={() => setExpandedId(isExpanded ? null : exp.id)}
              className="flex cursor-pointer items-center justify-between gap-2 bg-slate-50/70 px-3.5 py-2.5 hover:bg-slate-100/70"
            >
              <div className="flex min-w-0 items-center gap-2">
                <GripVertical className="h-4 w-4 shrink-0 text-slate-300" />
                <Building2 className="h-4 w-4 shrink-0 text-blue-500" />
                <div className="min-w-0 truncate">
                  <span className="text-sm font-semibold text-slate-800">
                    {exp.company || '未命名公司'}
                  </span>
                  {exp.role && (
                    <span className="ml-2 text-xs text-slate-500">· {exp.role}</span>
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
                  title="上移"
                  className="rounded p-1 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 disabled:opacity-30"
                >
                  <ChevronUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveItem(index, 'down')}
                  disabled={index === experiences.length - 1}
                  title="下移"
                  className="rounded p-1 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 disabled:opacity-30"
                >
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => removeItem(exp.id)}
                  title="删除"
                  className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Card Body */}
            {isExpanded && (
              <div className="space-y-3.5 border-t border-slate-100 p-3.5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">
                      公司名称
                    </label>
                    <input
                      type="text"
                      value={exp.company}
                      onChange={(e) => updateItem(exp.id, { company: e.target.value })}
                      placeholder="例如：字节跳动"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">
                      职位名称
                    </label>
                    <input
                      type="text"
                      value={exp.role}
                      onChange={(e) => updateItem(exp.id, { role: e.target.value })}
                      placeholder="例如：高级前端工程师"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">
                      工作地点
                    </label>
                    <input
                      type="text"
                      value={exp.location}
                      onChange={(e) => updateItem(exp.id, { location: e.target.value })}
                      placeholder="例如：北京 / 上海"
                      className={inputClass}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-600">
                        开始时间
                      </label>
                      <input
                        type="text"
                        value={exp.startDate}
                        onChange={(e) => updateItem(exp.id, { startDate: e.target.value })}
                        placeholder="2022.06"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-600">
                        结束时间
                      </label>
                      <input
                        type="text"
                        value={exp.current ? '至今' : exp.endDate}
                        disabled={exp.current}
                        onChange={(e) => updateItem(exp.id, { endDate: e.target.value })}
                        placeholder="2025.03"
                        className={`${inputClass} disabled:bg-slate-50 disabled:text-slate-400`}
                      />
                    </div>
                  </div>
                </div>

                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-600">
                  <input
                    type="checkbox"
                    checked={exp.current}
                    onChange={(e) =>
                      updateItem(exp.id, {
                        current: e.target.checked,
                        endDate: e.target.checked ? '至今' : '',
                      })
                    }
                    className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  目前在职（显示为“至今”）
                </label>

                {/* Highlights / Bullets */}
                <div className="space-y-2 border-t border-slate-100 pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-700">
                      工作职责与量化成果（STAR 法则）
                    </span>
                    <button
                      type="button"
                      onClick={() => addBullet(exp.id)}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50"
                    >
                      <Plus className="h-3 w-3" />
                      添加要点
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {exp.highlights.map((bullet, bIdx) => (
                      <div key={bIdx} className="group rounded-lg border border-slate-200/80 bg-slate-50/40 p-2">
                        <textarea
                          rows={2}
                          value={bullet}
                          onChange={(e) => updateBullet(exp.id, bIdx, e.target.value)}
                          placeholder="例如：主导核心交易链路重构，通过虚拟列表与分片加载将 LCP 降低 52%，转化率提升 8.3%"
                          className="w-full resize-y rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-sm leading-relaxed text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:outline-none"
                        />
                        <div className="mt-1.5 flex items-center justify-between">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => moveBullet(exp.id, bIdx, 'up')}
                              disabled={bIdx === 0}
                              title="上移要点"
                              className="rounded p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 disabled:opacity-30"
                            >
                              <ChevronUp className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveBullet(exp.id, bIdx, 'down')}
                              disabled={bIdx === exp.highlights.length - 1}
                              title="下移要点"
                              className="rounded p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 disabled:opacity-30"
                            >
                              <ChevronDown className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeBullet(exp.id, bIdx)}
                              title="删除要点"
                              className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              onOpenAiEnhance?.(bullet, (newText) =>
                                updateBullet(exp.id, bIdx, newText)
                              )
                            }
                            disabled={!onOpenAiEnhance}
                            className="inline-flex items-center gap-1 rounded-md bg-gradient-to-r from-violet-50 to-blue-50 px-2.5 py-1 text-xs font-medium text-indigo-600 ring-1 ring-indigo-200/70 transition hover:from-violet-100 hover:to-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Sparkles className="h-3 w-3" />
                            AI 润色
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};