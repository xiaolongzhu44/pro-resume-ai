import React from 'react';
import { Plus, Trash2, Award, Languages, Layers } from 'lucide-react';
import { useResumeStore } from '../../store/useResumeStore';
import {
  CertificationItem,
  CustomSection,
  CustomSectionItem,
  LanguageItem,
  SectionId,
} from '../../types/resume';

export const ExtraSectionsForm: React.FC = () => {
  const { activeResume, updateActiveResume } = useResumeStore();

  // Certifications
  const addCertification = () => {
    const newItem: CertificationItem = {
      id: `cert-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: '',
      issuer: '',
      date: '',
      credentialId: '',
    };
    updateActiveResume((prev) => ({
      ...prev,
      certifications: [...prev.certifications, newItem],
    }));
  };

  const updateCertification = (id: string, patch: Partial<CertificationItem>) => {
    updateActiveResume((prev) => ({
      ...prev,
      certifications: prev.certifications.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  };

  const removeCertification = (id: string) => {
    updateActiveResume((prev) => ({
      ...prev,
      certifications: prev.certifications.filter((c) => c.id !== id),
    }));
  };

  // Languages
  const addLanguage = () => {
    const newItem: LanguageItem = {
      id: `lang-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      language: '',
      proficiency: '',
    };
    updateActiveResume((prev) => ({
      ...prev,
      languages: [...prev.languages, newItem],
    }));
  };

  const updateLanguage = (id: string, patch: Partial<LanguageItem>) => {
    updateActiveResume((prev) => ({
      ...prev,
      languages: prev.languages.map((l) => (l.id === id ? { ...l, ...patch } : l)),
    }));
  };

  const removeLanguage = (id: string) => {
    updateActiveResume((prev) => ({
      ...prev,
      languages: prev.languages.filter((l) => l.id !== id),
    }));
  };

  // Custom Sections
  const addCustomSection = () => {
    const id = `sec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newSection: CustomSection = {
      id,
      title: '荣誉与奖项',
      items: [
        {
          id: `csi-${Date.now()}`,
          title: '',
          subtitle: '',
          date: '',
          highlights: [],
        },
      ],
    };
    const sectionKey: SectionId = `custom:${id}`;
    updateActiveResume((prev) => ({
      ...prev,
      customSections: [...prev.customSections, newSection],
      sectionOrder: prev.sectionOrder.includes(sectionKey)
        ? prev.sectionOrder
        : [...prev.sectionOrder, sectionKey],
    }));
  };

  const updateCustomSectionTitle = (secId: string, title: string) => {
    updateActiveResume((prev) => ({
      ...prev,
      customSections: prev.customSections.map((s) => (s.id === secId ? { ...s, title } : s)),
    }));
  };

  const removeCustomSection = (secId: string) => {
    const sectionKey: SectionId = `custom:${secId}`;
    updateActiveResume((prev) => ({
      ...prev,
      customSections: prev.customSections.filter((s) => s.id !== secId),
      sectionOrder: prev.sectionOrder.filter((id) => id !== sectionKey),
      hiddenSections: prev.hiddenSections.filter((id) => id !== sectionKey),
    }));
  };

  const addCustomItem = (secId: string) => {
    const newItem: CustomSectionItem = {
      id: `csi-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: '',
      subtitle: '',
      date: '',
      highlights: [],
    };
    updateActiveResume((prev) => ({
      ...prev,
      customSections: prev.customSections.map((s) =>
        s.id === secId ? { ...s, items: [...s.items, newItem] } : s
      ),
    }));
  };

  const updateCustomItem = (
    secId: string,
    itemId: string,
    patch: Partial<CustomSectionItem>
  ) => {
    updateActiveResume((prev) => ({
      ...prev,
      customSections: prev.customSections.map((s) =>
        s.id === secId
          ? {
              ...s,
              items: s.items.map((it) => (it.id === itemId ? { ...it, ...patch } : it)),
            }
          : s
      ),
    }));
  };

  const removeCustomItem = (secId: string, itemId: string) => {
    updateActiveResume((prev) => ({
      ...prev,
      customSections: prev.customSections.map((s) =>
        s.id === secId
          ? { ...s, items: s.items.filter((it) => it.id !== itemId) }
          : s
      ),
    }));
  };

  const inputClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-800 placeholder-slate-400 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20';

  return (
    <div className="space-y-6">
      {/* Certifications */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h4 className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <Award className="h-4 w-4 text-blue-500" />
            资格证书与认证
          </h4>
          <button
            type="button"
            onClick={addCertification}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50"
          >
            <Plus className="h-3.5 w-3.5" />
            添加证书
          </button>
        </div>

        {activeResume.certifications.length === 0 && (
          <p className="rounded-lg border border-dashed border-slate-200 py-3 text-center text-xs text-slate-400">
            暂无证书记录
          </p>
        )}

        {activeResume.certifications.map((cert) => (
          <div
            key={cert.id}
            className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-slate-50/40 p-3 sm:grid-cols-12"
          >
            <input
              type="text"
              value={cert.name}
              onChange={(e) => updateCertification(cert.id, { name: e.target.value })}
              placeholder="证书名称（如 AWS Solutions Architect）"
              className={`${inputClass} sm:col-span-5`}
            />
            <input
              type="text"
              value={cert.issuer}
              onChange={(e) => updateCertification(cert.id, { issuer: e.target.value })}
              placeholder="颁发机构"
              className={`${inputClass} sm:col-span-3`}
            />
            <input
              type="text"
              value={cert.date}
              onChange={(e) => updateCertification(cert.id, { date: e.target.value })}
              placeholder="取得时间"
              className={`${inputClass} sm:col-span-3`}
            />
            <button
              type="button"
              onClick={() => removeCertification(cert.id)}
              className="flex items-center justify-center rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 sm:col-span-1"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Languages */}
      <div className="space-y-2.5 border-t border-slate-100 pt-4">
        <div className="flex items-center justify-between">
          <h4 className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <Languages className="h-4 w-4 text-blue-500" />
            语言能力
          </h4>
          <button
            type="button"
            onClick={addLanguage}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50"
          >
            <Plus className="h-3.5 w-3.5" />
            添加语言
          </button>
        </div>

        {activeResume.languages.length === 0 && (
          <p className="rounded-lg border border-dashed border-slate-200 py-3 text-center text-xs text-slate-400">
            暂无语言能力记录
          </p>
        )}

        {activeResume.languages.map((lang) => (
          <div
            key={lang.id}
            className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-slate-50/40 p-3 sm:grid-cols-12"
          >
            <input
              type="text"
              value={lang.language}
              onChange={(e) => updateLanguage(lang.id, { language: e.target.value })}
              placeholder="语言（如：英语）"
              className={`${inputClass} sm:col-span-5`}
            />
            <input
              type="text"
              value={lang.proficiency}
              onChange={(e) => updateLanguage(lang.id, { proficiency: e.target.value })}
              placeholder="熟练度（如：CET-6 / 流利读写与工作沟通）"
              className={`${inputClass} sm:col-span-6`}
            />
            <button
              type="button"
              onClick={() => removeLanguage(lang.id)}
              className="flex items-center justify-center rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 sm:col-span-1"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Custom Sections */}
      <div className="space-y-3 border-t border-slate-100 pt-4">
        <div className="flex items-center justify-between">
          <h4 className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <Layers className="h-4 w-4 text-blue-500" />
            自定义模块
          </h4>
          <button
            type="button"
            onClick={addCustomSection}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-medium text-white hover:bg-slate-900"
          >
            <Plus className="h-3.5 w-3.5" />
            新建自定义模块
          </button>
        </div>

        {activeResume.customSections.map((sec) => (
          <div
            key={sec.id}
            className="space-y-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs"
          >
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={sec.title}
                onChange={(e) => updateCustomSectionTitle(sec.id, e.target.value)}
                placeholder="模块标题（如：开源贡献、专利发表）"
                className={`${inputClass} font-semibold`}
              />
              <button
                type="button"
                onClick={() => addCustomItem(sec.id)}
                className="shrink-0 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50"
              >
                + 条目
              </button>
              <button
                type="button"
                onClick={() => removeCustomSection(sec.id)}
                title="删除此模块"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2.5">
              {sec.items.map((item) => (
                <div
                  key={item.id}
                  className="space-y-2 rounded-lg border border-slate-100 bg-slate-50/60 p-2.5"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) =>
                        updateCustomItem(sec.id, item.id, { title: e.target.value })
                      }
                      placeholder="条目标题"
                      className={inputClass}
                    />
                    <input
                      type="text"
                      value={item.date ?? ''}
                      onChange={(e) =>
                        updateCustomItem(sec.id, item.id, { date: e.target.value })
                      }
                      placeholder="日期（可选）"
                      className={`${inputClass} w-32`}
                    />
                    <button
                      type="button"
                      onClick={() => removeCustomItem(sec.id, item.id)}
                      className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={item.subtitle ?? ''}
                    onChange={(e) =>
                      updateCustomItem(sec.id, item.id, { subtitle: e.target.value })
                    }
                    placeholder="副标题 / 描述说明（可选）"
                    className={inputClass}
                  />
                  <textarea
                    rows={2}
                    value={item.highlights.join('\n')}
                    onChange={(e) =>
                      updateCustomItem(sec.id, item.id, {
                        highlights: e.target.value.split('\n'),
                      })
                    }
                    placeholder="详细描述要点（每行一条）"
                    className={`${inputClass} resize-y`}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};