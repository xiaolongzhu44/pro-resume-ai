import React, { useState } from 'react';
import {
  FileEdit,
  Palette,
  ListOrdered,
  FolderKanban,
  Undo2,
  User,
  Briefcase,
  FolderGit2,
  GraduationCap,
  Wrench,
  Layers,
  ChevronDown,
} from 'lucide-react';
import { useResumeStore } from '../../store/useResumeStore';
import { PersonalInfoForm } from './PersonalInfoForm';
import { ExperienceForm } from './ExperienceForm';
import { ProjectsForm } from './ProjectsForm';
import { EducationForm } from './EducationForm';
import { SkillsForm } from './SkillsForm';
import { ExtraSectionsForm } from './ExtraSectionsForm';
import { ThemeCustomizer } from './ThemeCustomizer';
import { SectionOrderModal } from './SectionOrderModal';
import { VersionManager } from './VersionManager';

export interface EditorPanelProps {
  onOpenAiEnhance?: (text: string, onApply: (newText: string) => void) => void;
}

type EditorTabId = 'content' | 'theme' | 'order' | 'versions';
type ContentSectionKey =
  | 'personal'
  | 'experience'
  | 'projects'
  | 'education'
  | 'skills'
  | 'extra';

const TABS: { id: EditorTabId; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'content', label: '内容编辑', icon: FileEdit },
  { id: 'theme', label: '版式主题', icon: Palette },
  { id: 'order', label: '模块排序', icon: ListOrdered },
  { id: 'versions', label: '版本管理', icon: FolderKanban },
];

export const EditorPanel: React.FC<EditorPanelProps> = ({ onOpenAiEnhance }) => {
  const { activeResume, canUndo, undo } = useResumeStore();
  const [activeTab, setActiveTab] = useState<EditorTabId>('content');
  const [openSection, setOpenSection] = useState<ContentSectionKey | null>('personal');

  const contentSections: {
    key: ContentSectionKey;
    title: string;
    badge?: string;
    icon: React.FC<{ className?: string }>;
  }[] = [
    { key: 'personal', title: '基本信息与个人简介', icon: User },
    {
      key: 'experience',
      title: '工作经历',
      badge: `${activeResume.experience.length}`,
      icon: Briefcase,
    },
    {
      key: 'projects',
      title: '项目经历',
      badge: `${activeResume.projects.length}`,
      icon: FolderGit2,
    },
    {
      key: 'education',
      title: '教育背景',
      badge: `${activeResume.education.length}`,
      icon: GraduationCap,
    },
    {
      key: 'skills',
      title: '专业技能',
      badge: `${activeResume.skills.length}`,
      icon: Wrench,
    },
    {
      key: 'extra',
      title: '证书、语言与自定义模块',
      icon: Layers,
    },
  ];

  const renderSectionBody = (key: ContentSectionKey) => {
    switch (key) {
      case 'personal':
        return <PersonalInfoForm onOpenAiEnhance={onOpenAiEnhance} />;
      case 'experience':
        return <ExperienceForm onOpenAiEnhance={onOpenAiEnhance} />;
      case 'projects':
        return <ProjectsForm onOpenAiEnhance={onOpenAiEnhance} />;
      case 'education':
        return <EducationForm />;
      case 'skills':
        return <SkillsForm />;
      case 'extra':
        return <ExtraSectionsForm />;
    }
  };

  return (
    <div className="flex h-full flex-col bg-slate-50/70">
      {/* Top Bar */}
      <div className="shrink-0 border-b border-slate-200 bg-white px-4 pt-3 pb-2.5">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-slate-800">
              {activeResume.name}
            </div>
            <div className="text-[11px] text-slate-400">实时自动保存至本地浏览器</div>
          </div>

          <button
            type="button"
            onClick={undo}
            disabled={!canUndo}
            title="撤销上一步修改"
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Undo2 className="h-3.5 w-3.5" />
            撤销
          </button>
        </div>

        {/* Segmented Tabs */}
        <div className="grid grid-cols-4 gap-1 rounded-xl bg-slate-100 p-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition ${
                  active
                    ? 'bg-white text-blue-600 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === 'content' && (
          <div className="space-y-3">
            {contentSections.map((sec) => {
              const Icon = sec.icon;
              const isOpen = openSection === sec.key;
              return (
                <div
                  key={sec.key}
                  className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs"
                >
                  <button
                    type="button"
                    onClick={() => setOpenSection(isOpen ? null : sec.key)}
                    className={`flex w-full items-center justify-between px-4 py-3 text-left transition ${
                      isOpen ? 'bg-slate-50/80' : 'hover:bg-slate-50/50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-lg ${
                          isOpen
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <span className="text-sm font-semibold text-slate-800">
                        {sec.title}
                      </span>
                      {sec.badge !== undefined && (
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
                          {sec.badge}
                        </span>
                      )}
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 text-slate-400 transition-transform ${
                        isOpen ? 'rotate-180 text-blue-600' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="border-t border-slate-100 p-4">
                      {renderSectionBody(sec.key)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'theme' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
            <ThemeCustomizer />
          </div>
        )}

        {activeTab === 'order' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
            <SectionOrderModal />
          </div>
        )}

        {activeTab === 'versions' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
            <VersionManager />
          </div>
        )}
      </div>
    </div>
  );
};