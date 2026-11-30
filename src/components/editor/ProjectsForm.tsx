import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  Sparkles,
  FolderGit2,
  X,
} from 'lucide-react';
import { useResumeStore } from '../../store/useResumeStore';
import { ProjectItem } from '../../types/resume';

export interface ProjectsFormProps {
  onOpenAiEnhance?: (text: string, onApply: (newText: string) => void) => void;
}

export const ProjectsForm: React.FC<ProjectsFormProps> = ({ onOpenAiEnhance }) => {
  const { activeResume, updateActiveResume } = useResumeStore();
  const projects = activeResume.projects;
  const [expandedId, setExpandedId] = useState<string | null>(projects[0]?.id ?? null);
  const [techInputs, setTechInputs] = useState<Record<string, string>>({});

  const addProject = () => {
    const newItem: ProjectItem = {
      id: `proj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: '',
      role: '',
      link: '',
      startDate: '',
      endDate: '',
      techStack: [],
      highlights: [''],
    };
    updateActiveResume((prev) => ({
      ...prev,
      projects: [newItem, ...prev.projects],
    }));
    setExpandedId(newItem.id);
  };

  const updateItem = (id: string, patch: Partial<ProjectItem>) => {
    updateActiveResume((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  };

  const removeItem = (id: string) => {
    updateActiveResume((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== id),
    }));
  };

  const moveItem = (index: number, direction: 'up' | 'down') => {
    const target = direction === 'up' ? index - 1 : index + 1;
    if (target < 0 || target >= projects.length) return;
    updateActiveResume((prev) => {
      const next = [...prev.projects];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return { ...prev, projects: next };
    });
  };

  const addTechTag = (projectId: string) => {
    const raw = (techInputs[projectId] ?? '').trim();
    if (!raw) return;
    const tags = raw
      .split(/[,，、]/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (tags.length === 0) return;

    updateActiveResume((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        const merged = Array.from(new Set([...p.techStack, ...tags]));
        return { ...p, techStack: merged };
      }),
    }));
    setTechInputs((prev) => ({ ...prev, [projectId]: '' }));
  };

  const removeTechTag = (projectId: string, tag: string) => {
    updateActiveResume((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? { ...p, techStack: p.techStack.filter((t) => t !== tag) }
          : p
      ),
    }));
  };

  const addBullet = (projectId: string) => {
    updateActiveResume((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId ? { ...p, highlights: [...p.highlights, ''] } : p
      ),
    }));
  };

  const updateBullet = (projectId: string, idx: number, value: string) => {
    updateActiveResume((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        const highlights = [...p.highlights];
        highlights[idx] = value;
        return { ...p, highlights };
      }),
    }));
  };

  const removeBullet = (projectId: string, idx: number) => {
    updateActiveResume((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        const highlights = p.highlights.filter((_, i) => i !== idx);
        return { ...p, highlights: highlights.length > 0 ? highlights : [''] };
      }),
    }));
  };

  const inputClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-800 placeholder-slate-400 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20';

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500">突出技术难点、架构选型与可量化的业务结果</p>
        <button
          type="button"
          onClick={addProject}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white shadow-xs transition hover:bg-blue-700"
        >
          <Plus className="h-3.5 w-3.5" />
          添加项目经历
        </button>
      </div>

      {projects.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-6 text-center text-sm text-slate-500">
          暂无项目经历，点击右上角「添加项目经历」
        </div>
      )}

      {projects.map((proj, index) => {
        const isExpanded = expandedId === proj.id;
        return (
          <div
            key={proj.id}
            className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs"
          >
            <div
              onClick={() => setExpandedId(isExpanded ? null : proj.id)}
              className="flex cursor-pointer items-center justify-between gap-2 bg-slate-50/70 px-3.5 py-2.5 hover:bg-slate-100/70"
            >
              <div className="flex min-w-0 items-center gap-2">
                <FolderGit2 className="h-4 w-4 shrink-0 text-blue-500" />
                <div className="min-w-0 truncate">
                  <span className="text-sm font-semibold text-slate-800">
                    {proj.name || '未命名项目'}
                  </span>
                  {proj.role && (
                    <span className="ml-2 text-xs text-slate-500">· {proj.role}</span>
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
                  disabled={index === projects.length - 1}
                  className="rounded p-1 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 disabled:opacity-30"
                >
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => removeItem(proj.id)}
                  className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {isExpanded && (
              <div className="space-y-3.5 border-t border-slate-100 p-3.5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">项目名称</label>
                    <input
                      type="text"
                      value={proj.name}
                      onChange={(e) => updateItem(proj.id, { name: e.target.value })}
                      placeholder="例如：企业级实时协作白板"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">担任角色</label>
                    <input
                      type="text"
                      value={proj.role}
                      onChange={(e) => updateItem(proj.id, { role: e.target.value })}
                      placeholder="例如：核心架构师 / 技术负责人"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">
                      项目链接（可选）
                    </label>
                    <input
                      type="text"
                      value={proj.link ?? ''}
                      onChange={(e) => updateItem(proj.id, { link: e.target.value })}
                      placeholder="https://github.com/..."
                      className={inputClass}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-600">开始</label>
                      <input
                        type="text"
                        value={proj.startDate}
                        onChange={(e) => updateItem(proj.id, { startDate: e.target.value })}
                        placeholder="2023.03"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-600">结束</label>
                      <input
                        type="text"
                        value={proj.endDate}
                        onChange={(e) => updateItem(proj.id, { endDate: e.target.value })}
                        placeholder="2024.08"
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>

                {/* Tech stack tags */}
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-600">
                    技术栈标签
                  </label>
                  <div className="mb-2 flex flex-wrap gap-1.5">
                    {proj.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700"
                      >
                        {tech}
                        <button
                          type="button"
                          onClick={() => removeTechTag(proj.id, tech)}
                          className="text-blue-400 hover:text-blue-700"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={techInputs[proj.id] ?? ''}
                      onChange={(e) =>
                        setTechInputs((prev) => ({ ...prev, [proj.id]: e.target.value }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addTechTag(proj.id);
                        }
                      }}
                      placeholder="输入技术栈后按回车（支持逗号分隔）"
                      className={inputClass}
                    />
                    <button
                      type="button"
                      onClick={() => addTechTag(proj.id)}
                      className="shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      添加
                    </button>
                  </div>
                </div>

                {/* Highlights */}
                <div className="space-y-2 border-t border-slate-100 pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-700">项目亮点与成果</span>
                    <button
                      type="button"
                      onClick={() => addBullet(proj.id)}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50"
                    >
                      <Plus className="h-3 w-3" />
                      添加要点
                    </button>
                  </div>

                  {proj.highlights.map((bullet, bIdx) => (
                    <div
                      key={bIdx}
                      className="rounded-lg border border-slate-200/80 bg-slate-50/40 p-2"
                    >
                      <textarea
                        rows={2}
                        value={bullet}
                        onChange={(e) => updateBullet(proj.id, bIdx, e.target.value)}
                        placeholder="描述你在该项目中的关键技术方案与量化成果..."
                        className="w-full resize-y rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-sm leading-relaxed text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:outline-none"
                      />
                      <div className="mt-1.5 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => removeBullet(proj.id, bIdx)}
                          className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          title="删除要点"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onOpenAiEnhance?.(bullet, (newText) =>
                              updateBullet(proj.id, bIdx, newText)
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
            )}
          </div>
        );
      })}
    </div>
  );
};