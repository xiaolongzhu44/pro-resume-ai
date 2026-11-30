import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useResumeStore } from '../../store/useResumeStore';
import { ResumeData } from '../../types/resume';
import { analyzeResumeAts, AuditStatus } from '../../utils/atsAnalyzer';

export interface AtsAuditPanelProps {
  resume?: ResumeData;
}

type FilterMode = 'all' | 'issues' | 'pass';

const STATUS_META: Record<
  AuditStatus,
  {
    label: string;
    badgeClass: string;
    barClass: string;
    strokeColor: string;
    Icon: React.FC<{ className?: string }>;
  }
> = {
  pass: {
    label: '通过',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    barClass: 'bg-emerald-500',
    strokeColor: '#10b981',
    Icon: CheckCircle2,
  },
  warn: {
    label: '待优化',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    barClass: 'bg-amber-500',
    strokeColor: '#f59e0b',
    Icon: AlertTriangle,
  },
  fail: {
    label: '需修复',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    barClass: 'bg-rose-500',
    strokeColor: '#f43f5e',
    Icon: XCircle,
  },
};

export const AtsAuditPanel: React.FC<AtsAuditPanelProps> = ({ resume }) => {
  const { activeResume } = useResumeStore();
  const targetResume = resume ?? activeResume;
  const [filter, setFilter] = useState<FilterMode>('all');

  const analysis = useMemo(() => analyzeResumeAts(targetResume), [targetResume]);

  const overallStatus: AuditStatus =
    analysis.overallScore >= 80
      ? 'pass'
      : analysis.overallScore >= 55
      ? 'warn'
      : 'fail';
  const overallMeta = STATUS_META[overallStatus];

  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - analysis.overallScore / 100);

  const filteredItems = useMemo(() => {
    if (filter === 'issues') {
      return analysis.items.filter((i) => i.status !== 'pass');
    }
    if (filter === 'pass') {
      return analysis.items.filter((i) => i.status === 'pass');
    }
    return analysis.items;
  }, [analysis.items, filter]);

  const issueCount = analysis.items.filter((i) => i.status !== 'pass').length;

  return (
    <div className="space-y-4">
      {/* Score Overview Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
            <svg className="h-24 w-24 -rotate-90" viewBox="0 0 96 96">
              <circle
                cx="48"
                cy="48"
                r={radius}
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="8"
              />
              <circle
                cx="48"
                cy="48"
                r={radius}
                fill="none"
                stroke={overallMeta.strokeColor}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-slate-900">
                {analysis.overallScore}
              </span>
              <span className="text-[10px] font-medium text-slate-500">ATS 总分</span>
            </div>
          </div>

          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-blue-600" />
              <h3 className="text-sm font-semibold text-slate-900">
                ATS 简历健康度诊断
              </h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              共检测 {analysis.stats.bulletCount} 条经历要点，其中{' '}
              <span className="font-semibold text-slate-800">
                {analysis.stats.quantifiedBulletCount} 条
              </span>{' '}
              包含量化指标，强行动动词{' '}
              <span className="font-semibold text-slate-800">
                {analysis.stats.actionVerbCount} 条
              </span>
              。
            </p>
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              <span
                className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${overallMeta.badgeClass}`}
              >
                {analysis.overallScore >= 80
                  ? '优秀 · 可直接投递'
                  : analysis.overallScore >= 55
                  ? '良好 · 建议优化细节'
                  : '偏弱 · 建议重点完善'}
              </span>
              {issueCount > 0 && (
                <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">
                  {issueCount} 项改进建议
                </span>
              )}
            </div>
          </div>
        </div>

        {/* 5 Dimension Bars */}
        <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-3.5">
          {analysis.categories.map((cat) => {
            const meta = STATUS_META[cat.status];
            return (
              <div key={cat.key} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">
                    {cat.label}
                    <span className="ml-1 text-[11px] text-slate-400">
                      ({cat.weight}%)
                    </span>
                  </span>
                  <span className="font-semibold text-slate-800">{cat.score}</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${meta.barClass}`}
                    style={{ width: `${cat.score}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Checklist Filter & Items */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-700">诊断清单</span>
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`rounded-md px-2 py-1 font-medium transition ${
                filter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              全部 ({analysis.items.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('issues')}
              className={`rounded-md px-2 py-1 font-medium transition ${
                filter === 'issues'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              待优化 ({issueCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter('pass')}
              className={`rounded-md px-2 py-1 font-medium transition ${
                filter === 'pass'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              已通过 ({analysis.items.length - issueCount})
            </button>
          </div>
        </div>

        <div className="space-y-2">
          {filteredItems.map((item) => {
            const meta = STATUS_META[item.status];
            const Icon = meta.Icon;
            return (
              <div
                key={item.id}
                className="rounded-lg border border-slate-200 bg-white p-3 transition hover:border-slate-300"
              >
                <div className="flex items-start gap-2.5">
                  <Icon
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      item.status === 'pass'
                        ? 'text-emerald-600'
                        : item.status === 'warn'
                        ? 'text-amber-500'
                        : 'text-rose-500'
                    }`}
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900">
                        {item.title}
                      </span>
                      <span
                        className={`shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-medium ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {item.detail}
                    </p>
                    {item.status !== 'pass' && (
                      <div className="mt-1.5 flex items-start gap-1.5 rounded-md bg-slate-50 px-2.5 py-1.5 text-[11px] text-slate-700">
                        <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                        <span>{item.fixHint}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};