import React, { useState } from 'react';
import { Plus, Trash2, ChevronUp, ChevronDown, Wrench, X } from 'lucide-react';
import { useResumeStore } from '../../store/useResumeStore';
import { SkillGroup } from '../../types/resume';

export const SkillsForm: React.FC = () => {
  const { activeResume, updateActiveResume } = useResumeStore();
  const skillGroups = activeResume.skills;
  const [skillInputs, setSkillInputs] = useState<Record<string, string>>({});

  const addGroup = () => {
    const newGroup: SkillGroup = {
      id: `skill-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      category: '',
      items: [],
    };
    updateActiveResume((prev) => ({
      ...prev,
      skills: [...prev.skills, newGroup],
    }));
  };

  const updateCategory = (id: string, category: string) => {
    updateActiveResume((prev) => ({
      ...prev,
      skills: prev.skills.map((g) => (g.id === id ? { ...g, category } : g)),
    }));
  };

  const removeGroup = (id: string) => {
    updateActiveResume((prev) => ({
      ...prev,
      skills: prev.skills.filter((g) => g.id !== id),
    }));
  };

  const moveGroup = (index: number, direction: 'up' | 'down') => {
    const target = direction === 'up' ? index - 1 : index + 1;
    if (target < 0 || target >= skillGroups.length) return;
    updateActiveResume((prev) => {
      const next = [...prev.skills];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return { ...prev, skills: next };
    });
  };

  const addSkillItems = (groupId: string) => {
    const raw = (skillInputs[groupId] ?? '').trim();
    if (!raw) return;
    const tokens = raw
      .split(/[,，、]/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (tokens.length === 0) return;

    updateActiveResume((prev) => ({
      ...prev,
      skills: prev.skills.map((g) => {
        if (g.id !== groupId) return g;
        const merged = Array.from(new Set([...g.items, ...tokens]));
        return { ...g, items: merged };
      }),
    }));
    setSkillInputs((prev) => ({ ...prev, [groupId]: '' }));
  };

  const removeSkillItem = (groupId: string, skill: string) => {
    updateActiveResume((prev) => ({
      ...prev,
      skills: prev.skills.map((g) =>
        g.id === groupId ? { ...g, items: g.items.filter((s) => s !== skill) } : g
      ),
    }));
  };

  const inputClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-800 placeholder-slate-400 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20';

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500">按领域分组（如：核心技术、工程化、云原生）更易通过 ATS</p>
        <button
          type="button"
          onClick={addGroup}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white shadow-xs transition hover:bg-blue-700"
        >
          <Plus className="h-3.5 w-3.5" />
          添加技能分组
        </button>
      </div>

      {skillGroups.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-6 text-center text-sm text-slate-500">
          暂无技能分组，点击右上角「添加技能分组」
        </div>
      )}

      {skillGroups.map((group, index) => (
        <div
          key={group.id}
          className="space-y-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs"
        >
          <div className="flex items-center gap-2">
            <Wrench className="h-4 w-4 shrink-0 text-blue-500" />
            <input
              type="text"
              value={group.category}
              onChange={(e) => updateCategory(group.id, e.target.value)}
              placeholder="分组名称，例如：前端框架与语言"
              className={`${inputClass} font-medium`}
            />
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => moveGroup(index, 'up')}
                disabled={index === 0}
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
              >
                <ChevronUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => moveGroup(index, 'down')}
                disabled={index === skillGroups.length - 1}
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
              >
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => removeGroup(group.id)}
                className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Skill tags */}
          {group.items.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {group.items.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkillItem(group.id, skill)}
                    className="text-slate-400 hover:text-rose-600"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}

          <div className="flex gap-2">
            <input
              type="text"
              value={skillInputs[group.id] ?? ''}
              onChange={(e) =>
                setSkillInputs((prev) => ({ ...prev, [group.id]: e.target.value }))
              }
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addSkillItems(group.id);
                }
              }}
              placeholder="输入技能按回车添加（支持逗号批量粘贴，如 React, TypeScript）"
              className={inputClass}
            />
            <button
              type="button"
              onClick={() => addSkillItems(group.id)}
              className="shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              添加
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};