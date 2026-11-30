import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Loader2,
  Search,
  Settings2,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import {
  PHRASE_LIBRARY,
  PHRASE_ROLES,
  PhraseRoleId,
} from '../../data/phraseLibrary';
import {
  AiApiConfig,
  BulletVariant,
  enhanceBulletWithAi,
  generateLocalStarVariants,
  isAiApiConfigured,
  loadAiApiConfig,
  saveAiApiConfig,
} from '../../utils/aiEnhancer';

export interface AiEnhanceModalProps {
  isOpen: boolean;
  initialText: string;
  onApply: (newText: string) => void;
  onClose: () => void;
}

function renderHighlightedPlaceholders(text: string): React.ReactNode {
  const parts = text.split(/(\[[^\]]+\])/g);
  return parts.map((part, index) => {
    if (part.startsWith('[') && part.endsWith(']')) {
      return (
        <span
          key={index}
          className="mx-0.5 inline-block rounded bg-amber-100 px-1 py-0.2 font-semibold text-amber-800"
        >
          {part}
        </span>
      );
    }
    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
}

export const AiEnhanceModal: React.FC<AiEnhanceModalProps> = ({
  isOpen,
  initialText,
  onApply,
  onClose,
}) => {
  const [sourceText, setSourceText] = useState(initialText);
  const [variants, setVariants] = useState<BulletVariant[]>([]);
  const [activeTab, setActiveTab] = useState<'star' | 'library'>('star');
  const [selectedRole, setSelectedRole] = useState<PhraseRoleId>('frontend');
  const [searchQuery, setSearchQuery] = useState('');

  const [showApiDrawer, setShowApiDrawer] = useState(false);
  const [apiConfig, setApiConfig] = useState<AiApiConfig>(() => loadAiApiConfig());
  const [apiSaved, setApiSaved] = useState(false);
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSourceText(initialText);
      setVariants(generateLocalStarVariants(initialText));
      setAiError(null);
    }
  }, [isOpen, initialText]);

  const handleRegenerateLocal = (text: string) => {
    setSourceText(text);
    setVariants(generateLocalStarVariants(text));
  };

  const handleCallAi = async () => {
    if (!isAiApiConfigured(apiConfig)) {
      setShowApiDrawer(true);
      setAiError('请先填写 OpenAI 兼容 API Endpoint 与 API Key。');
      return;
    }
    setIsLoadingAi(true);
    setAiError(null);
    try {
      const aiVariants = await enhanceBulletWithAi(sourceText, apiConfig);
      setVariants(aiVariants);
    } catch (err) {
      setAiError(
        err instanceof Error ? err.message : 'AI 调用失败，已保留本地改写结果'
      );
    } finally {
      setIsLoadingAi(false);
    }
  };

  const handleSaveApiConfig = () => {
    saveAiApiConfig(apiConfig);
    setApiSaved(true);
    setAiError(null);
    setTimeout(() => setApiSaved(false), 1600);
  };

  const filteredPhrases = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PHRASE_LIBRARY.filter((p) => {
      if (p.role !== selectedRole) return false;
      if (!q) return true;
      return (
        p.text.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [selectedRole, searchQuery]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                AI STAR 润色 & 角色金句库
              </h2>
              <p className="text-[11px] text-slate-500">
                自动将平淡描述升级为「强动词 + 方案 + 量化成果」结构
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowApiDrawer((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                showApiDrawer || isAiApiConfigured(apiConfig)
                  ? 'border-blue-200 bg-blue-50 text-blue-700'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Settings2 className="h-3.5 w-3.5" />
              <span>AI 接口配置</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Optional AI API Settings Drawer */}
        {showApiDrawer && (
          <div className="border-b border-slate-200 bg-slate-50 px-5 py-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-800">
                可选：配置 OpenAI 兼容 API（仅保存在本地浏览器）
              </span>
              {apiSaved && (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600">
                  <Check className="h-3 w-3" /> 已保存
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <input
                type="text"
                value={apiConfig.endpoint}
                onChange={(e) =>
                  setApiConfig((c) => ({ ...c, endpoint: e.target.value }))
                }
                placeholder="https://api.openai.com/v1/chat/completions"
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
              />
              <input
                type="password"
                value={apiConfig.apiKey}
                onChange={(e) =>
                  setApiConfig((c) => ({ ...c, apiKey: e.target.value }))
                }
                placeholder="sk-... (API Key)"
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
              />
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={apiConfig.model}
                  onChange={(e) =>
                    setApiConfig((c) => ({ ...c, model: e.target.value }))
                  }
                  placeholder="gpt-4o-mini"
                  className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleSaveApiConfig}
                  className="shrink-0 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
                >
                  保存
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Mode Tabs */}
        <div className="flex items-center gap-2 border-b border-slate-200 px-5 pt-2.5">
          <button
            type="button"
            onClick={() => setActiveTab('star')}
            className={`inline-flex items-center gap-1.5 border-b-2 px-3 pb-2.5 text-xs font-semibold transition ${
              activeTab === 'star'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Wand2 className="h-3.5 w-3.5" />
            STAR 智能改写 (3 风格)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('library')}
            className={`inline-flex items-center gap-1.5 border-b-2 px-3 pb-2.5 text-xs font-semibold transition ${
              activeTab === 'library'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            高分角色短语库
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {activeTab === 'star' ? (
            <>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">
                    原始描述
                  </label>
                  <button
                    type="button"
                    onClick={handleCallAi}
                    disabled={isLoadingAi}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                  >
                    {isLoadingAi ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {isAiApiConfigured(apiConfig)
                        ? 'AI 深度改写'
                        : '配置 API 深度改写'}
                    </span>
                  </button>
                </div>
                <textarea
                  value={sourceText}
                  onChange={(e) => handleRegenerateLocal(e.target.value)}
                  rows={2}
                  placeholder="输入你负责的工作内容，例如：负责前端页面开发和性能优化..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
                />
                {aiError && (
                  <p className="text-[11px] text-rose-600">{aiError}</p>
                )}
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">
                    改写方案（高亮部分请替换为真实数据）
                  </span>
                </div>
                {variants.map((variant) => (
                  <div
                    key={variant.id}
                    className="rounded-xl border border-slate-200 bg-white p-3.5 transition hover:border-blue-300 hover:shadow-xs"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                          {variant.label}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {variant.description}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onApply(variant.text);
                          onClose();
                        }}
                        className="shrink-0 rounded-lg bg-slate-900 px-3 py-1 text-xs font-medium text-white hover:bg-blue-600 transition"
                      >
                        应用此版本
                      </button>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-800">
                      {renderHighlightedPlaceholders(variant.text)}
                    </p>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="space-y-3.5">
              {/* Role Filter + Search */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {PHRASE_ROLES.map((role) => (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => setSelectedRole(role.id)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                        selectedRole === role.id
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {role.label}
                    </button>
                  ))}
                </div>

                <div className="relative w-full sm:w-52">
                  <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="搜索关键词或分类..."
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-2.5 text-xs focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2.5">
                {filteredPhrases.map((phrase) => (
                  <div
                    key={phrase.id}
                    className="rounded-xl border border-slate-200 bg-white p-3.5 hover:border-blue-300 transition"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-1.5">
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                          {phrase.category}
                        </span>
                        {phrase.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded bg-blue-50/70 px-1.5 py-0.5 text-[10px] text-blue-700"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onApply(phrase.text);
                          onClose();
                        }}
                        className="shrink-0 rounded-lg bg-slate-900 px-3 py-1 text-xs font-medium text-white hover:bg-blue-600 transition"
                      >
                        插入模板
                      </button>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-800">
                      {renderHighlightedPlaceholders(phrase.text)}
                    </p>
                  </div>
                ))}
                {filteredPhrases.length === 0 && (
                  <div className="py-8 text-center text-xs text-slate-400">
                    未找到匹配的模板，请尝试更换搜索词或切换岗位分类。
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};