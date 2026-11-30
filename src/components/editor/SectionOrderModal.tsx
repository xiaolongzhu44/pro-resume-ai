import React from 'react';
import { ArrowUp, ArrowDown, Eye, EyeOff, GripVertical, X } from 'lucide-react';
import { useResumeStore } from '../../store/useResumeStore';
import { DEFAULT_SECTION_ORDER } from '../../data/sampleResumes';
import { BuiltInSectionKey, SectionId } from '../../types/resume';

export interface SectionOrderModalProps {
  isOpen?: boolean;
  onClose?: () => void;
}

const SECTION_LABELS: Record<BuiltInSectionKey, string> = {
  summary: '个人简介',
  experience: '工作经历',
  projects: '项目经历',
  education: '教育背景',
  skills: '专业技能',
  certifications: '资格证书',
  languages: '语言能力',
};

export const SectionOrderModal: React.FC<SectionOrderModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { activeResume, moveSection, toggleSectionVisibility, reorderSections } =
    useResumeStore();

  // If used as a modal (isOpen explicitly provided) and closed, render nothing
  if (isOpen === false) return null;

  const currentOrder: SectionId[] =
    activeResume.sectionOrder && activeResume.sectionOrder.length > 0
      ? activeResume.sectionOrder
      : DEFAULT_SECTION_ORDER;

  const hiddenSet = new Set(activeResume.hiddenSections ?? []);

  const getSectionLabel = (sectionId: SectionId): string => {
    if (sectionId.startsWith('custom:')) {
      const customId = sectionId.slice('custom:'.length);
      const found = activeResume.customSections.find((c) => c.id === customId);
      return found ? `${found.title || '自定义模块'} (自定义)` : '自定义模块';
    }
    return SECTION_LABELS[sectionId as BuiltInSectionKey] ?? sectionId;
  };

  const resetOrder = () => {
    const customIds = activeResume.customSections.map((c) => `custom:${c.id}` as SectionId);
    reorderSections([...DEFAULT_SECTION_ORDER, ...customIds]);
  };

  const content = (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500">
          调整各模块在简历中的上下顺序，或点击眼睛图标控制显示/隐藏
        </p>
        <button
          type="button"
          onClick={resetOrder}
          className="text-xs font-medium text-blue-600 hover:text-blue-700"
        >
          恢复默认排序
        </button>
      </div>

      <div className="space-y-2">
        {currentOrder.map((sectionId, idx) => {
          const isHidden = hiddenSet.has(sectionId);
          return (
            <div
              key={sectionId}
              className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 transition ${
                isHidden
                  ? 'border-slate-200/70 bg-slate-50/70 opacity-65'
                  : 'border-slate-200 bg-white shadow-2xs'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <GripVertical className="h-4 w-4 text-slate-300" />
                <span className="text-sm font-medium text-slate-800">
                  {getSectionLabel(sectionId)}
                </span>
                {isHidden && (
                  <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                    已隐藏
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => moveSection(sectionId, 'up')}
                  disabled={idx === 0}
                  title="上移"
                  className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveSection(sectionId, 'down')}
                  disabled={idx === currentOrder.length - 1}
                  title="下移"
                  className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleSectionVisibility(sectionId)}
                  title={isHidden ? '显示此模块' : '隐藏此模块'}
                  className={`rounded-md p-1.5 transition ${
                    isHidden
                      ? 'text-slate-400 hover:bg-blue-50 hover:text-blue-600'
                      : 'text-blue-600 hover:bg-blue-50'
                  }`}
                >
                  {isHidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  // Modal wrapper when explicitly controlled with isOpen
  if (isOpen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
        <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
          <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-base font-semibold text-slate-800">模块顺序与显示设置</h3>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          {content}
        </div>
      </div>
    );
  }

  return content;
};