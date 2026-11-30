import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  createEmptyResume,
  DEFAULT_COVER_LETTER,
  DEFAULT_SECTION_ORDER,
  DEFAULT_THEME,
  SAMPLE_RESUMES,
} from '../data/sampleResumes';
import {
  CoverLetterData,
  ResumeBundleExport,
  ResumeData,
  SectionId,
  ThemeConfig,
} from '../types/resume';

const STORAGE_KEY = 'proresume_ai_state_v1';
const MAX_HISTORY = 30;

interface PersistedState {
  resumes: ResumeData[];
  activeResumeId: string;
  theme: ThemeConfig;
  coverLetter: CoverLetterData;
}

function cloneData<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (Array.isArray(parsed.resumes) && parsed.resumes.length > 0) {
        const activeId =
          parsed.activeResumeId && parsed.resumes.some((r) => r.id === parsed.activeResumeId)
            ? parsed.activeResumeId
            : parsed.resumes[0].id;
        return {
          resumes: parsed.resumes,
          activeResumeId: activeId,
          theme: { ...DEFAULT_THEME, ...(parsed.theme ?? {}) },
          coverLetter: { ...DEFAULT_COVER_LETTER, ...(parsed.coverLetter ?? {}) },
        };
      }
    }
  } catch {
    // Ignore corrupt localStorage and fall back to defaults
  }

  const initialResumes = cloneData(SAMPLE_RESUMES);
  return {
    resumes: initialResumes,
    activeResumeId: initialResumes[0].id,
    theme: { ...DEFAULT_THEME },
    coverLetter: { ...DEFAULT_COVER_LETTER },
  };
}

export interface ResumeStoreContextValue {
  resumes: ResumeData[];
  activeResumeId: string;
  activeResume: ResumeData;
  theme: ThemeConfig;
  coverLetter: CoverLetterData;
  canUndo: boolean;

  // Resume version management
  createResume: (name?: string) => ResumeData;
  duplicateResume: (id: string) => ResumeData | null;
  renameResume: (id: string, name: string) => void;
  deleteResume: (id: string) => void;
  switchResume: (id: string) => void;
  loadSampleResume: (sampleId: string) => void;

  // Active resume editing & history
  updateActiveResume: (updater: (prev: ResumeData) => ResumeData) => void;
  undo: () => void;
  resetToSamples: () => void;

  // Section management
  reorderSections: (newOrder: SectionId[]) => void;
  moveSection: (sectionId: SectionId, direction: 'up' | 'down') => void;
  toggleSectionVisibility: (sectionId: SectionId) => void;

  // Theme & Cover Letter
  updateTheme: (patch: Partial<ThemeConfig>) => void;
  resetTheme: () => void;
  updateCoverLetter: (patch: Partial<CoverLetterData>) => void;

  // JSON & Document Import / Export
  exportResumeJson: () => string;
  importResumeJson: (jsonText: string) => { ok: boolean; error?: string };
  importParsedResume: (parsed: ResumeData, mode: 'overwrite' | 'new') => void;
}

const ResumeStoreContext = createContext<ResumeStoreContextValue | null>(null);

export const ResumeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [history, setHistory] = useState<ResumeData[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const activeResume = useMemo(() => {
    return state.resumes.find((r) => r.id === state.activeResumeId) ?? state.resumes[0];
  }, [state.resumes, state.activeResumeId]);

  const updateActiveResume = useCallback((updater: (prev: ResumeData) => ResumeData) => {
    setState((prev) => {
      const current = prev.resumes.find((r) => r.id === prev.activeResumeId) ?? prev.resumes[0];
      if (!current) return prev;

      const updated = updater(cloneData(current));
      updated.updatedAt = new Date().toISOString();

      setHistory((hist) => [...hist.slice(-(MAX_HISTORY - 1)), cloneData(current)]);

      return {
        ...prev,
        resumes: prev.resumes.map((r) => (r.id === current.id ? updated : r)),
      };
    });
  }, []);

  const undo = useCallback(() => {
    setHistory((hist) => {
      if (hist.length === 0) return hist;
      const previousSnapshot = hist[hist.length - 1];
      setState((prev) => ({
        ...prev,
        resumes: prev.resumes.map((r) =>
          r.id === previousSnapshot.id ? previousSnapshot : r
        ),
        activeResumeId: previousSnapshot.id,
      }));
      return hist.slice(0, -1);
    });
  }, []);

  const createResume = useCallback((name?: string) => {
    const newResume = createEmptyResume(name?.trim() || `新简历 ${state.resumes.length + 1}`);
    setState((prev) => ({
      ...prev,
      resumes: [newResume, ...prev.resumes],
      activeResumeId: newResume.id,
    }));
    setHistory([]);
    return newResume;
  }, [state.resumes.length]);

  const duplicateResume = useCallback((id: string) => {
    let created: ResumeData | null = null;
    setState((prev) => {
      const target = prev.resumes.find((r) => r.id === id);
      if (!target) return prev;
      const copy: ResumeData = {
        ...cloneData(target),
        id: `resume-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: `${target.name} (副本)`,
        updatedAt: new Date().toISOString(),
      };
      created = copy;
      return {
        ...prev,
        resumes: [copy, ...prev.resumes],
        activeResumeId: copy.id,
      };
    });
    setHistory([]);
    return created;
  }, []);

  const renameResume = useCallback((id: string, name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      resumes: prev.resumes.map((r) =>
        r.id === id ? { ...r, name: trimmed, updatedAt: new Date().toISOString() } : r
      ),
    }));
  }, []);

  const deleteResume = useCallback((id: string) => {
    setState((prev) => {
      if (prev.resumes.length <= 1) return prev;
      const remaining = prev.resumes.filter((r) => r.id !== id);
      const nextActiveId =
        prev.activeResumeId === id ? remaining[0].id : prev.activeResumeId;
      return {
        ...prev,
        resumes: remaining,
        activeResumeId: nextActiveId,
      };
    });
    setHistory([]);
  }, []);

  const switchResume = useCallback((id: string) => {
    setState((prev) => {
      if (!prev.resumes.some((r) => r.id === id)) return prev;
      return { ...prev, activeResumeId: id };
    });
    setHistory([]);
  }, []);

  const loadSampleResume = useCallback((sampleId: string) => {
    const sample = SAMPLE_RESUMES.find((s) => s.id === sampleId);
    if (!sample) return;
    const copy: ResumeData = {
      ...cloneData(sample),
      id: `resume-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      updatedAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      resumes: [copy, ...prev.resumes],
      activeResumeId: copy.id,
    }));
    setHistory([]);
  }, []);

  const resetToSamples = useCallback(() => {
    const initialResumes = cloneData(SAMPLE_RESUMES);
    setState({
      resumes: initialResumes,
      activeResumeId: initialResumes[0].id,
      theme: { ...DEFAULT_THEME },
      coverLetter: { ...DEFAULT_COVER_LETTER },
    });
    setHistory([]);
  }, []);

  const reorderSections = useCallback(
    (newOrder: SectionId[]) => {
      updateActiveResume((prev) => ({
        ...prev,
        sectionOrder: newOrder,
      }));
    },
    [updateActiveResume]
  );

  const moveSection = useCallback(
    (sectionId: SectionId, direction: 'up' | 'down') => {
      updateActiveResume((prev) => {
        const order = [...(prev.sectionOrder?.length ? prev.sectionOrder : DEFAULT_SECTION_ORDER)];
        const index = order.indexOf(sectionId);
        if (index === -1) return prev;
        const targetIndex = direction === 'up' ? index - 1 : index + 1;
        if (targetIndex < 0 || targetIndex >= order.length) return prev;
        const [item] = order.splice(index, 1);
        order.splice(targetIndex, 0, item);
        return { ...prev, sectionOrder: order };
      });
    },
    [updateActiveResume]
  );

  const toggleSectionVisibility = useCallback(
    (sectionId: SectionId) => {
      updateActiveResume((prev) => {
        const hidden = prev.hiddenSections ?? [];
        const isHidden = hidden.includes(sectionId);
        return {
          ...prev,
          hiddenSections: isHidden
            ? hidden.filter((s) => s !== sectionId)
            : [...hidden, sectionId],
        };
      });
    },
    [updateActiveResume]
  );

  const updateTheme = useCallback((patch: Partial<ThemeConfig>) => {
    setState((prev) => ({
      ...prev,
      theme: { ...prev.theme, ...patch },
    }));
  }, []);

  const resetTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: { ...DEFAULT_THEME },
    }));
  }, []);

  const updateCoverLetter = useCallback((patch: Partial<CoverLetterData>) => {
    setState((prev) => ({
      ...prev,
      coverLetter: { ...prev.coverLetter, ...patch },
    }));
  }, []);

  const exportResumeJson = useCallback(() => {
    const payload: ResumeBundleExport = {
      version: 1,
      exportedAt: new Date().toISOString(),
      resumes: state.resumes,
      activeResumeId: state.activeResumeId,
      theme: state.theme,
      coverLetter: state.coverLetter,
    };
    return JSON.stringify(payload, null, 2);
  }, [state]);

  const importResumeJson = useCallback((jsonText: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<ResumeBundleExport> & Partial<ResumeData>;

      if (Array.isArray(parsed.resumes) && parsed.resumes.length > 0) {
        const importedResumes = parsed.resumes.map((r) => ({
          ...createEmptyResume(r.name || '导入的简历'),
          ...r,
          id: r.id || `resume-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          updatedAt: new Date().toISOString(),
        }));
        const nextActiveId =
          parsed.activeResumeId && importedResumes.some((r) => r.id === parsed.activeResumeId)
            ? parsed.activeResumeId
            : importedResumes[0].id;

        setState((prev) => ({
          resumes: importedResumes,
          activeResumeId: nextActiveId,
          theme: parsed.theme ? { ...DEFAULT_THEME, ...parsed.theme } : prev.theme,
          coverLetter: parsed.coverLetter
            ? { ...DEFAULT_COVER_LETTER, ...parsed.coverLetter }
            : prev.coverLetter,
        }));
        setHistory([]);
        return { ok: true };
      }

      if (parsed.personalInfo && typeof parsed.personalInfo === 'object') {
        const singleResume: ResumeData = {
          ...createEmptyResume(parsed.name || '导入的简历'),
          ...parsed,
          id: `resume-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          updatedAt: new Date().toISOString(),
        };
        setState((prev) => ({
          ...prev,
          resumes: [singleResume, ...prev.resumes],
          activeResumeId: singleResume.id,
        }));
        setHistory([]);
        return { ok: true };
      }

      return { ok: false, error: '无效的简历 JSON 格式：缺少 resumes 或 personalInfo 字段。' };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? `JSON 解析失败: ${err.message}` : 'JSON 解析失败',
      };
    }
  }, []);

  const importParsedResume = useCallback(
    (parsed: ResumeData, mode: 'overwrite' | 'new') => {
      const genericNames = new Set([
        '',
        '新简历',
        '未命名简历',
        '导入的简历',
        '解析的简历',
        '导入简历',
        'imported resume',
        'untitled resume',
      ]);

      const cloned = cloneData(parsed);

      if (mode === 'overwrite') {
        updateActiveResume((current) => {
          const parsedName = cloned.name?.trim() || '';
          const isGeneric = genericNames.has(parsedName.toLowerCase());
          const resolvedName = !isGeneric ? parsedName : current.name;
          const base = createEmptyResume(resolvedName);
          return {
            ...base,
            ...cloned,
            id: current.id,
            name: resolvedName,
            personalInfo: {
              ...base.personalInfo,
              ...(cloned.personalInfo ?? {}),
            },
            sectionOrder: cloned.sectionOrder?.length
              ? cloned.sectionOrder
              : DEFAULT_SECTION_ORDER,
            hiddenSections: Array.isArray(cloned.hiddenSections)
              ? cloned.hiddenSections
              : [],
            updatedAt: new Date().toISOString(),
          };
        });
        return;
      }

      const rawName = cloned.name?.trim() || '';
      const resolvedNewName =
        rawName && !genericNames.has(rawName.toLowerCase())
          ? rawName
          : cloned.personalInfo?.fullName?.trim()
            ? `${cloned.personalInfo.fullName.trim()} - 导入简历`
            : '导入的简历';
      const base = createEmptyResume(resolvedNewName);
      const newResume: ResumeData = {
        ...base,
        ...cloned,
        id: `resume-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: resolvedNewName,
        personalInfo: {
          ...base.personalInfo,
          ...(cloned.personalInfo ?? {}),
        },
        sectionOrder: cloned.sectionOrder?.length
          ? cloned.sectionOrder
          : DEFAULT_SECTION_ORDER,
        hiddenSections: Array.isArray(cloned.hiddenSections)
          ? cloned.hiddenSections
          : [],
        updatedAt: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        resumes: [newResume, ...prev.resumes],
        activeResumeId: newResume.id,
      }));
      setHistory([]);
    },
    [updateActiveResume]
  );

  const value: ResumeStoreContextValue = {
    resumes: state.resumes,
    activeResumeId: state.activeResumeId,
    activeResume,
    theme: state.theme,
    coverLetter: state.coverLetter,
    canUndo: history.length > 0,
    createResume,
    duplicateResume,
    renameResume,
    deleteResume,
    switchResume,
    loadSampleResume,
    updateActiveResume,
    undo,
    resetToSamples,
    reorderSections,
    moveSection,
    toggleSectionVisibility,
    updateTheme,
    resetTheme,
    updateCoverLetter,
    exportResumeJson,
    importResumeJson,
    importParsedResume,
  };

  return React.createElement(ResumeStoreContext.Provider, { value }, children);
};

export function useResumeStore(): ResumeStoreContextValue {
  const ctx = useContext(ResumeStoreContext);
  if (!ctx) {
    throw new Error('useResumeStore must be used within a ResumeProvider');
  }
  return ctx;
}