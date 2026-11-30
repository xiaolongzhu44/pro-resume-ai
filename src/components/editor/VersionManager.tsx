import React, { useRef, useState } from 'react';
import {
  Plus,
  Copy,
  Trash2,
  Edit3,
  Check,
  X,
  Download,
  Upload,
  FileText,
  FileUp,
  RotateCcw,
} from 'lucide-react';
import { useResumeStore } from '../../store/useResumeStore';
import { SAMPLE_RESUMES } from '../../data/sampleResumes';
import { ResumeImportModal } from '../premium/ResumeImportModal';

export const VersionManager: React.FC = () => {
  const {
    resumes,
    activeResumeId,
    createResume,
    duplicateResume,
    renameResume,
    deleteResume,
    switchResume,
    loadSampleResume,
    resetToSamples,
    exportResumeJson,
    importResumeJson,
  } = useResumeStore();

  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [importStatus, setImportStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleCreate = () => {
    createResume(newName.trim() || undefined);
    setNewName('');
  };

  const startRename = (id: string, currentName: string) => {
    setEditingId(id);
    setEditingName(currentName);
  };

  const commitRename = (id: string) => {
    if (editingName.trim()) {
      renameResume(id, editingName);
    }
    setEditingId(null);
  };

  const handleExportJson = () => {
    const json = exportResumeJson();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `proresume-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const res = importResumeJson(text);
      setImportStatus({
        ok: res.ok,
        message: res.ok ? '简历数据导入成功！' : res.error || '导入失败',
      });
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-5">
      {/* Smart Document Import (Word / PDF / Image) */}
      <div className="rounded-xl border border-blue-200 bg-linear-to-br from-blue-50/80 to-indigo-50/50 p-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5">
              <FileUp className="h-4 w-4 text-blue-600" />
              <h4 className="text-xs font-semibold text-slate-900">
                导入现有简历文件 (Word / PDF / 图片)
              </h4>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-600">
              自动提取 `.docx`、`.pdf` 或图片 OCR 内容，智能拆分为个人信息、工作/项目经历、教育背景与技能模块并一键填入。
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setIsImportOpen(true)}
          className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white shadow-2xs transition hover:bg-blue-700"
        >
          <FileUp className="h-3.5 w-3.5" />
          <span>上传 Word / PDF / 图片简历</span>
        </button>
      </div>

      {/* Create New */}
      <div className="space-y-2">
        <h4 className="text-xs font-semibold text-slate-700">新建简历版本</h4>
        <div className="flex gap-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleCreate();
            }}
            placeholder="输入版本名称（如：字节跳动-高级前端）"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleCreate}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
          >
            <Plus className="h-3.5 w-3.5" />
            新建空白
          </button>
        </div>
      </div>

      {/* Resume Versions List */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-semibold text-slate-700">
            我的简历版本 ({resumes.length})
          </h4>
          <button
            type="button"
            onClick={resetToSamples}
            className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-rose-600"
          >
            <RotateCcw className="h-3 w-3" />
            重置为初始示例
          </button>
        </div>

        <div className="space-y-2">
          {resumes.map((r) => {
            const isActive = r.id === activeResumeId;
            const isEditing = editingId === r.id;
            return (
              <div
                key={r.id}
                onClick={() => {
                  if (!isEditing) switchResume(r.id);
                }}
                className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 transition ${
                  isActive
                    ? 'border-blue-500 bg-blue-50/50 ring-1 ring-blue-500/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  <FileText
                    className={`h-4 w-4 shrink-0 ${isActive ? 'text-blue-600' : 'text-slate-400'}`}
                  />
                  {isEditing ? (
                    <div
                      className="flex flex-1 items-center gap-1.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <input
                        type="text"
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') commitRename(r.id);
                          if (e.key === 'Escape') setEditingId(null);
                        }}
                        autoFocus
                        className="w-full rounded border border-blue-400 bg-white px-2 py-0.5 text-sm text-slate-800 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => commitRename(r.id)}
                        className="rounded p-1 text-emerald-600 hover:bg-emerald-50"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded p-1 text-slate-400 hover:bg-slate-100"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-sm font-medium text-slate-800">
                          {r.name}
                        </span>
                        {isActive && (
                          <span className="shrink-0 rounded bg-blue-600 px-1.5 py-0.5 text-[10px] font-medium text-white">
                            当前
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        更新于 {new Date(r.updatedAt).toLocaleString('zh-CN', { hour12: false })}
                      </div>
                    </div>
                  )}
                </div>

                {!isEditing && (
                  <div
                    className="flex shrink-0 items-center gap-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => startRename(r.id, r.name)}
                      title="重命名"
                      className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicateResume(r.id)}
                      title="复制版本"
                      className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteResume(r.id)}
                      disabled={resumes.length <= 1}
                      title="删除版本"
                      className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Create from Sample */}
      <div className="space-y-2 border-t border-slate-100 pt-4">
        <h4 className="text-xs font-semibold text-slate-700">从行业范例导入</h4>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {SAMPLE_RESUMES.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => loadSampleResume(sample.id)}
              className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-left text-xs font-medium text-slate-700 transition hover:border-blue-300 hover:bg-blue-50/50"
            >
              <span className="truncate">{sample.name}</span>
              <Plus className="h-3.5 w-3.5 shrink-0 text-blue-600" />
            </button>
          ))}
        </div>
      </div>

      {/* JSON Import / Export */}
      <div className="space-y-2.5 border-t border-slate-100 pt-4">
        <h4 className="text-xs font-semibold text-slate-700">数据备份与迁移 (JSON)</h4>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5 text-blue-600" />
            导出 JSON 备份
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Upload className="h-3.5 w-3.5 text-emerald-600" />
            导入 JSON 文件
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileImport}
            className="hidden"
          />
        </div>

        {importStatus && (
          <p
            className={`rounded-lg px-3 py-2 text-xs ${
              importStatus.ok
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-rose-50 text-rose-700'
            }`}
          >
            {importStatus.message}
          </p>
        )}
      </div>

      <ResumeImportModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
      />
    </div>
  );
};