import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Plus,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react';
import { useResumeStore } from '../../store/useResumeStore';
import { ResumeData } from '../../types/resume';
import { matchJobDescription, SAMPLE_JDS } from '../../utils/atsAnalyzer';

export interface JdMatcherPanelProps {
  resume?: ResumeData;
}

export const JdMatcherPanel: React.FC<JdMatcherPanelProps> = ({ resume }) => {
  const { activeResume, updateActiveResume, coverLetter, updateCoverLetter } =
    useResumeStore();
  const targetResume = resume ?? activeResume;
  const [copiedKeyword, setCopiedKeyword] = useState<string | null>(null);
  const [insertedKeyword, setInsertedKeyword] = useState<string | null>(null);

  const jdText = coverLetter.jdText;
  const setJdText = (value: string) => updateCoverLetter({ jdText: value });

  const matchResult = useMemo(
    () => matchJobDescription(targetResume, jdText),
    [targetResume, jdText]
  );

  const handleCopyKeyword = async (kw: string) => {
    try {
      await navigator.clipboard.writeText(kw);
      setCopiedKeyword(kw);
      setTimeout(() => setCopiedKeyword(null), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleInsertIntoSkills = (kw: string) => {
    updateActiveResume((prev) => {
      const skills = [...prev.skills];
      if (skills.length === 0) {
        skills.push({
          id: `skill-${Date.now()}`,
          category: '核心技能',
          items: [kw],
        });
      } else {
        const firstGroup = { ...skills[0] };
        const exists = skills.some((g) =>
          g.items.some((item) => item.toLowerCase() === kw.toLowerCase())
        );
        if (!exists) {
          firstGroup.items = [...firstGroup.items, kw];
          skills[0] = firstGroup;
        }
      }
      return { ...prev, skills };
    });
    setInsertedKeyword(kw);
    setTimeout(() => setInsertedKeyword(null), 1600);
  };

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - matchResult.score / 100);
  const strokeColor =
    matchResult.score >= 75
      ? '#10b981'
      : matchResult.score >= 50
      ? '#f59e0b'
      : '#3b82f6';

  return (
    <div className="space-y-4">
      {/* JD Input & Sample Loader */}
      <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Target className="h-4 w-4 text-blue-600" />
            <h3 className="text-xs font-semibold text-slate-900">
              目标职位 JD 匹配分析
            </h3>
          </div>
          {jdText && (
            <button
              type="button"
              onClick={() => setJdText('')}
              className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-rose-600"
            >
              <Trash2 className="h-3 w-3" />
              清空
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          <span className="text-[11px] text-slate-500 self-center">示例 JD:</span>
          {SAMPLE_JDS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() =>
                updateCoverLetter({
                  jdText: sample.jdText,
                  targetRole: sample.title,
                  companyName: sample.company,
                })
              }
              className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 transition"
            >
              {sample.title.split(' / ')[0]}
            </button>
          ))}
        </div>

        <textarea
          value={jdText}
          onChange={(e) => setJdText(e.target.value)}
          rows={5}
          placeholder="在此粘贴目标岗位的招聘描述（JD），支持中英文混合与别名自动归一化（如 K8s ↔ Kubernetes、TS ↔ TypeScript）..."
          className="w-full rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
        />
      </div>

      {/* Match Score & Breakdown */}
      {jdText.trim() && (
        <>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
                <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80">
                  <circle
                    cx="40"
                    cy="40"
                    r={radius}
                    fill="none"
                    stroke="#e2e8f0"
                    strokeWidth="7"
                  />
                  <circle
                    cx="40"
                    cy="40"
                    r={radius}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    className="transition-all duration-500"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-lg font-bold text-slate-900">
                    {matchResult.score}%
                  </span>
                  <span className="text-[10px] text-slate-500">匹配度</span>
                </div>
              </div>

              <div className="flex-1 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">硬技能匹配 (55%)</span>
                  <span className="font-semibold text-slate-900">
                    {matchResult.breakdown.hardSkillsScore}%
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">软实力匹配 (20%)</span>
                  <span className="font-semibold text-slate-900">
                    {matchResult.breakdown.softSkillsScore}%
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">岗位语境契合 (25%)</span>
                  <span className="font-semibold text-slate-900">
                    {matchResult.breakdown.roleContextScore}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Missing Keywords (Actionable) */}
          {(matchResult.missingHard.length > 0 ||
            matchResult.missingSoft.length > 0) && (
            <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-rose-800">
                  缺失关键词（点击可一键加入技能栏或复制）
                </span>
              </div>

              {matchResult.missingHard.length > 0 && (
                <div className="space-y-1">
                  <span className="text-[11px] font-medium text-slate-600">
                    核心硬技能：
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {matchResult.missingHard.map((kw) => (
                      <div
                        key={kw}
                        className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-white pl-2.5 pr-1 py-0.5 text-[11px] font-medium text-rose-700"
                      >
                        <span>{kw}</span>
                        <button
                          type="button"
                          title="一键加入技能栏"
                          onClick={() => handleInsertIntoSkills(kw)}
                          className="rounded-full p-0.5 text-blue-600 hover:bg-blue-50"
                        >
                          {insertedKeyword === kw ? (
                            <Check className="h-3 w-3 text-emerald-600" />
                          ) : (
                            <Plus className="h-3 w-3" />
                          )}
                        </button>
                        <button
                          type="button"
                          title="复制关键词"
                          onClick={() => handleCopyKeyword(kw)}
                          className="rounded-full p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                        >
                          {copiedKeyword === kw ? (
                            <Check className="h-3 w-3 text-emerald-600" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {matchResult.missingSoft.length > 0 && (
                <div className="space-y-1">
                  <span className="text-[11px] font-medium text-slate-600">
                    软实力要求：
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {matchResult.missingSoft.map((kw) => (
                      <button
                        key={kw}
                        type="button"
                        onClick={() => handleCopyKeyword(kw)}
                        className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-amber-800 hover:bg-amber-50"
                      >
                        <span>{kw}</span>
                        {copiedKeyword === kw ? (
                          <Check className="h-3 w-3 text-emerald-600" />
                        ) : (
                          <Copy className="h-3 w-3 opacity-60" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Matched Keywords */}
          {(matchResult.matchedHard.length > 0 ||
            matchResult.matchedSoft.length > 0) && (
            <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2">
              <span className="text-xs font-semibold text-slate-800">
                已命中关键词
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[...matchResult.matchedHard, ...matchResult.matchedSoft].map(
                  (item) => (
                    <span
                      key={item.keyword}
                      title={
                        item.inSkillsOnly
                          ? '仅出现在技能清单，建议补充到工作/项目经历中'
                          : `在简历中出现 ${item.countInResume} 次`
                      }
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                        item.inSkillsOnly
                          ? 'border-amber-200 bg-amber-50 text-amber-800'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      }`}
                    >
                      <span>{item.keyword}</span>
                      <span className="text-[10px] opacity-75">
                        ×{item.countInResume}
                      </span>
                      {item.inSkillsOnly && (
                        <span className="rounded bg-amber-200/70 px-1 text-[9px]">
                          仅技能栏
                        </span>
                      )}
                    </span>
                  )
                )}
              </div>
            </div>
          )}

          {/* Contextual Tips */}
          <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-3 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-900">
              <Sparkles className="h-3.5 w-3.5 text-blue-600" />
              <span>智能优化建议</span>
            </div>
            <ul className="space-y-1">
              {matchResult.tips.map((tip, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-1.5 text-[11px] text-blue-900/80 leading-relaxed"
                >
                  <AlertCircle className="mt-0.5 h-3 w-3 shrink-0 text-blue-600" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  );
};