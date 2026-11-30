import { useMemo, useState } from 'react';
import {
  FileText,
  FileUp,
  Mail,
  PanelRightClose,
  PanelRightOpen,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react';
import { EditorPanel } from './components/editor/EditorPanel';
import { ResumePreview } from './components/preview/ResumePreview';
import { AiEnhanceModal } from './components/premium/AiEnhanceModal';
import { AtsAuditPanel } from './components/premium/AtsAuditPanel';
import { CoverLetterModal } from './components/premium/CoverLetterModal';
import { JdMatcherPanel } from './components/premium/JdMatcherPanel';
import { ResumeImportModal } from './components/premium/ResumeImportModal';
import { useResumeStore } from './store/useResumeStore';
import { analyzeResumeAts } from './utils/atsAnalyzer';

type ProTab = 'ats' | 'jd';
type MobilePane = 'editor' | 'preview' | 'pro';

interface AiModalState {
  isOpen: boolean;
  initialText: string;
  onApply: (newText: string) => void;
}

export default function App() {
  const { resumes, activeResume, activeResumeId, switchResume } = useResumeStore();

  const [showProSidebar, setShowProSidebar] = useState(true);
  const [proTab, setProTab] = useState<ProTab>('ats');
  const [mobilePane, setMobilePane] = useState<MobilePane>('editor');
  const [isCoverLetterOpen, setIsCoverLetterOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);

  const [aiModal, setAiModal] = useState<AiModalState>({
    isOpen: false,
    initialText: '',
    onApply: () => {},
  });

  const atsResult = useMemo(() => analyzeResumeAts(activeResume), [activeResume]);
  const score = atsResult.overallScore;

  const scoreBadgeClass =
    score >= 80
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
      : score >= 60
        ? 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
        : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100';

  const openAiEnhance = (text: string, onApply: (newText: string) => void) => {
    setAiModal({
      isOpen: true,
      initialText: text,
      onApply,
    });
  };

  const openStandaloneAiModal = () => {
    openAiEnhance(activeResume.experience[0]?.highlights[0] ?? '', (newText) => {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(newText).catch(() => {});
      }
    });
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-slate-100 text-slate-900 print:block print:h-auto print:overflow-visible print:bg-white">
      {/* Top Header */}
      <header className="no-print z-20 flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-xs">
              <FileText className="h-4 w-4" />
            </div>
            <div className="leading-tight">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-bold tracking-tight text-slate-900">
                  ProResume AI
                </span>
                <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-600">
                  PRO
                </span>
                <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                  v1.10
                </span>
              </div>
              <p className="hidden text-[11px] text-slate-500 sm:block">智能简历生成器</p>
            </div>
          </div>

          <div className="hidden h-5 w-px bg-slate-200 md:block" />

          {/* Active Resume Selector */}
          <div className="hidden items-center gap-2 md:flex">
            <label htmlFor="resume-switcher" className="text-xs font-medium text-slate-500">
              当前简历:
            </label>
            <select
              id="resume-switcher"
              value={activeResumeId}
              onChange={(e) => switchResume(e.target.value)}
              className="max-w-[210px] rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none transition hover:border-slate-300 focus:border-blue-500 focus:bg-white"
            >
              {resumes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {/* Import Resume Button (Word / PDF / Image) */}
          <button
            type="button"
            onClick={() => setIsImportOpen(true)}
            className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-blue-700"
            title="支持导入 Word (.docx)、PDF 或图片简历并自动解析填入"
          >
            <FileUp className="h-3.5 w-3.5" />
            <span>导入简历</span>
          </button>

          {/* Live ATS Score Pill */}
          <button
            type="button"
            onClick={() => {
              setProTab('ats');
              setShowProSidebar(true);
              setMobilePane('pro');
            }}
            className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition ${scoreBadgeClass}`}
            title="点击查看 ATS 简历体检详情"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>ATS {score}分</span>
          </button>

          {/* AI Phrase & Rewrite Button */}
          <button
            type="button"
            onClick={openStandaloneAiModal}
            className="hidden items-center gap-1.5 rounded-lg border border-violet-200 bg-violet-50 px-2.5 py-1.5 text-xs font-medium text-violet-700 transition hover:bg-violet-100 sm:flex"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>AI 话术/润色</span>
          </button>

          {/* Cover Letter Button */}
          <button
            type="button"
            onClick={() => setIsCoverLetterOpen(true)}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <Mail className="h-3.5 w-3.5 text-blue-600" />
            <span className="hidden sm:inline">求职信生成器</span>
          </button>

          {/* Toggle Pro Tools Sidebar */}
          <button
            type="button"
            onClick={() => setShowProSidebar((prev) => !prev)}
            className={`hidden items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition lg:flex ${
              showProSidebar
                ? 'border-blue-200 bg-blue-50 text-blue-700'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
            title={showProSidebar ? '收起 AI 体检与 JD 匹配面板' : '展开 AI 体检与 JD 匹配面板'}
          >
            {showProSidebar ? (
              <PanelRightClose className="h-3.5 w-3.5" />
            ) : (
              <PanelRightOpen className="h-3.5 w-3.5" />
            )}
            <span>AI 诊断</span>
          </button>
        </div>
      </header>

      {/* Mobile Pane Switcher */}
      <div className="no-print flex border-b border-slate-200 bg-white px-3 py-1.5 lg:hidden">
        <div className="grid w-full grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setMobilePane('editor')}
            className={`rounded-md py-1 text-xs font-medium transition ${
              mobilePane === 'editor'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600'
            }`}
          >
            编辑内容
          </button>
          <button
            type="button"
            onClick={() => setMobilePane('preview')}
            className={`rounded-md py-1 text-xs font-medium transition ${
              mobilePane === 'preview'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600'
            }`}
          >
            A4 预览
          </button>
          <button
            type="button"
            onClick={() => setMobilePane('pro')}
            className={`rounded-md py-1 text-xs font-medium transition ${
              mobilePane === 'pro'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600'
            }`}
          >
            ATS / JD
          </button>
        </div>
      </div>

      {/* Main 3-Pane Workspace */}
      <main className="flex min-h-0 flex-1 overflow-hidden print:block print:overflow-visible">
        {/* Left Pane: Editor */}
        <aside
          className={`no-print h-full w-full shrink-0 overflow-hidden border-r border-slate-200 bg-white lg:block lg:w-[400px] xl:w-[430px] ${
            mobilePane === 'editor' ? 'block' : 'hidden'
          }`}
        >
          <EditorPanel onOpenAiEnhance={openAiEnhance} />
        </aside>

        {/* Center Pane: A4 Resume Preview (Printable) */}
        <section
          className={`h-full min-w-0 flex-1 overflow-hidden lg:block print:block print:h-auto print:overflow-visible ${
            mobilePane === 'preview' ? 'block' : 'hidden'
          }`}
        >
          <ResumePreview />
        </section>

        {/* Right Collapsible Pane: ATS Audit & JD Matcher */}
        {showProSidebar && (
          <aside
            className={`no-print flex h-full w-full shrink-0 flex-col overflow-hidden border-l border-slate-200 bg-white lg:flex lg:w-[360px] xl:w-[390px] ${
              mobilePane === 'pro' ? 'flex' : 'hidden'
            }`}
          >
            <div className="flex shrink-0 border-b border-slate-200 bg-slate-50/70 p-1.5">
              <button
                type="button"
                onClick={() => setProTab('ats')}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-semibold transition ${
                  proTab === 'ats'
                    ? 'bg-white text-blue-600 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>ATS 体检 ({score})</span>
              </button>
              <button
                type="button"
                onClick={() => setProTab('jd')}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-semibold transition ${
                  proTab === 'jd'
                    ? 'bg-white text-blue-600 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Target className="h-3.5 w-3.5" />
                <span>JD 关键词匹配</span>
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto">
              {proTab === 'ats' ? (
                <AtsAuditPanel resume={activeResume} />
              ) : (
                <JdMatcherPanel resume={activeResume} />
              )}
            </div>
          </aside>
        )}
      </main>

      {/* Root Modals */}
      <AiEnhanceModal
        isOpen={aiModal.isOpen}
        initialText={aiModal.initialText}
        onApply={aiModal.onApply}
        onClose={() => setAiModal((prev) => ({ ...prev, isOpen: false }))}
      />

      <CoverLetterModal
        isOpen={isCoverLetterOpen}
        onClose={() => setIsCoverLetterOpen(false)}
      />

      <ResumeImportModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
      />
    </div>
  );
}