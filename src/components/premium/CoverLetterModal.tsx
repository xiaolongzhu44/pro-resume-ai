import React, { useState } from 'react';
import {
  Check,
  Copy,
  FileText,
  Printer,
  Sparkles,
  X,
} from 'lucide-react';
import { useResumeStore } from '../../store/useResumeStore';
import { CoverLetterTone } from '../../types/resume';
import { generateCoverLetter } from '../../utils/aiEnhancer';

export interface CoverLetterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const TONE_OPTIONS: Array<{ id: CoverLetterTone; label: string }> = [
  { id: 'professional', label: '专业稳重' },
  { id: 'enthusiastic', label: '热情积极' },
  { id: 'concise', label: '简明干练' },
  { id: 'executive', label: '高管/架构风' },
];

export const CoverLetterModal: React.FC<CoverLetterModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { activeResume, coverLetter, updateCoverLetter } = useResumeStore();
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleGenerate = () => {
    const generated = generateCoverLetter(activeResume, coverLetter);
    updateCoverLetter({ content: generated });
  };

  const handleCopy = async () => {
    const text = coverLetter.content || generateCoverLetter(activeResume, coverLetter);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const handlePrint = () => {
    const text = coverLetter.content || generateCoverLetter(activeResume, coverLetter);
    const win = window.open('', '_blank', 'width=800,height=900');
    if (!win) return;
    const escaped = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\n/g, '<br/>');
    win.document.write(`
      <!doctype html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>求职信 - ${coverLetter.companyName || ''} ${coverLetter.targetRole || ''}</title>
          <style>
            @page { size: A4; margin: 22mm; }
            body {
              font-family: "Inter", "Noto Sans SC", -apple-system, BlinkMacSystemFont, sans-serif;
              color: #0f172a;
              line-height: 1.8;
              font-size: 14px;
              max-width: 700px;
              margin: 0 auto;
              padding: 20px;
            }
            .header {
              border-bottom: 2px solid #2563eb;
              padding-bottom: 12px;
              margin-bottom: 24px;
            }
            .name { font-size: 20px; font-weight: 700; }
            .meta { font-size: 12px; color: #475569; margin-top: 4px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="name">${activeResume.personalInfo.fullName || '求职信'}</div>
            <div class="meta">${[
              activeResume.personalInfo.jobTitle,
              activeResume.personalInfo.email,
              activeResume.personalInfo.phone,
            ]
              .filter(Boolean)
              .join(' · ')}</div>
          </div>
          <div>${escaped}</div>
        </body>
      </html>
    `);
    win.document.close();
    win.focus();
    win.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <FileText className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                智能求职信生成器 (Cover Letter)
              </h2>
              <p className="text-[11px] text-slate-500">
                自动同步当前简历「{activeResume.name}」与目标 JD 生成三段式求职信
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="grid flex-1 grid-cols-1 overflow-y-auto md:grid-cols-5">
          {/* Left Config */}
          <div className="space-y-3.5 border-b border-slate-200 bg-slate-50/70 p-5 md:col-span-2 md:border-b-0 md:border-r">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                目标公司
              </label>
              <input
                type="text"
                value={coverLetter.companyName}
                onChange={(e) =>
                  updateCoverLetter({ companyName: e.target.value })
                }
                placeholder="例如：字节跳动 / Stripe"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                应聘岗位
              </label>
              <input
                type="text"
                value={coverLetter.targetRole}
                onChange={(e) =>
                  updateCoverLetter({ targetRole: e.target.value })
                }
                placeholder="例如：高级前端架构师"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                表达语气
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {TONE_OPTIONS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => updateCoverLetter({ tone: t.id })}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                      coverLetter.tone === t.id
                        ? 'border-blue-600 bg-blue-50 text-blue-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                目标职位 JD（可选，自动同步 JD 匹配面板）
              </label>
              <textarea
                value={coverLetter.jdText}
                onChange={(e) => updateCoverLetter({ jdText: e.target.value })}
                rows={5}
                placeholder="粘贴职位描述，求职信将自动融入关键技能与匹配亮点..."
                className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={handleGenerate}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>一键生成求职信</span>
            </button>
          </div>

          {/* Right Live Preview / Editor */}
          <div className="flex flex-col p-5 md:col-span-3 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">
                求职信正文预览（可直接编辑）
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      <span className="text-emerald-600">已复制</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>复制全文</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handlePrint}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-slate-800"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>打印 / 导出 PDF</span>
                </button>
              </div>
            </div>

            <textarea
              value={coverLetter.content}
              onChange={(e) => updateCoverLetter({ content: e.target.value })}
              rows={16}
              placeholder="点击左侧「一键生成求职信」，系统将结合您的最新工作经历、核心技能与目标公司自动生成中/英文求职信..."
              className="flex-1 w-full rounded-xl border border-slate-200 bg-white p-4 text-xs leading-relaxed text-slate-800 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
};