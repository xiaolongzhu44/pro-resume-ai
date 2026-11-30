import React from 'react';
import { Palette, Type, RotateCcw, Sparkles, EyeOff, Check } from 'lucide-react';
import { useResumeStore } from '../../store/useResumeStore';
import { FontFamilyId, TemplateId } from '../../types/resume';

const TEMPLATES: { id: TemplateId; name: string; desc: string }[] = [
  { id: 'modern', name: '现代主题', desc: '顶部色条 + 清晰分栏，视觉层次鲜明' },
  { id: 'classic', name: '经典 ATS', desc: '单栏标准结构，招聘系统解析率 100%' },
  { id: 'minimal', name: '极简纯净', desc: '大留白与精细排版，适合设计/研发岗' },
  { id: 'executive', name: '高管沉稳', desc: '深色页眉与衬线质感，突出资历与格局' },
];

const COLOR_PRESETS: { name: string; hex: string }[] = [
  { name: '商务蓝', hex: '#2563eb' },
  { name: '靛青紫', hex: '#4f46e5' },
  { name: '翡翠绿', hex: '#059669' },
  { name: '深海青', hex: '#0891b2' },
  { name: '炭墨黑', hex: '#1e293b' },
  { name: '赤焰红', hex: '#dc2626' },
  { name: '琥珀橙', hex: '#d97706' },
];

const FONT_OPTIONS: { id: FontFamilyId; label: string; sample: string }[] = [
  { id: 'sans', label: '思源黑体 / 无衬线', sample: '清晰现代' },
  { id: 'modern', label: 'Inter / 科技感', sample: 'Clean UI' },
  { id: 'serif', label: '思源宋体 / 衬线', sample: '学术稳重' },
  { id: 'compact', label: '紧凑窄体', sample: '高信息密度' },
];

export const ThemeCustomizer: React.FC = () => {
  const { theme, updateTheme, resetTheme } = useResumeStore();

  return (
    <div className="space-y-6">
      {/* Templates */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-semibold text-slate-700">简历模板风格</h4>
          <button
            type="button"
            onClick={resetTheme}
            className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-blue-600"
          >
            <RotateCcw className="h-3 w-3" />
            恢复默认
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          {TEMPLATES.map((tpl) => {
            const active = theme.templateId === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => updateTheme({ templateId: tpl.id })}
                className={`relative rounded-xl border p-3 text-left transition ${
                  active
                    ? 'border-blue-500 bg-blue-50/50 ring-2 ring-blue-500/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                {active && (
                  <span className="absolute top-2.5 right-2.5 flex h-4 w-4 items-center justify-center rounded-full bg-blue-600 text-white">
                    <Check className="h-2.5 w-2.5" />
                  </span>
                )}
                <div className="text-sm font-semibold text-slate-800">{tpl.name}</div>
                <div className="mt-1 text-[11px] leading-snug text-slate-500">{tpl.desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Primary Color */}
      <div className="space-y-2.5 border-t border-slate-100 pt-4">
        <h4 className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
          <Palette className="h-3.5 w-3.5 text-blue-500" />
          主题强调色
        </h4>
        <div className="flex flex-wrap items-center gap-2.5">
          {COLOR_PRESETS.map((c) => {
            const selected = theme.primaryColor.toLowerCase() === c.hex.toLowerCase();
            return (
              <button
                key={c.hex}
                type="button"
                title={c.name}
                onClick={() => updateTheme({ primaryColor: c.hex })}
                className={`flex h-7 w-7 items-center justify-center rounded-full border-2 transition ${
                  selected ? 'scale-110 border-slate-900 shadow-sm' : 'border-white ring-1 ring-slate-200'
                }`}
                style={{ backgroundColor: c.hex }}
              >
                {selected && <Check className="h-3.5 w-3.5 text-white" />}
              </button>
            );
          })}

          <label className="ml-1 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-50">
            <input
              type="color"
              value={theme.primaryColor}
              onChange={(e) => updateTheme({ primaryColor: e.target.value })}
              className="h-4 w-4 cursor-pointer border-0 bg-transparent p-0"
            />
            <span className="font-mono text-[11px] uppercase">{theme.primaryColor}</span>
          </label>
        </div>
      </div>

      {/* Font Family */}
      <div className="space-y-2.5 border-t border-slate-100 pt-4">
        <h4 className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
          <Type className="h-3.5 w-3.5 text-blue-500" />
          字体风格
        </h4>
        <div className="grid grid-cols-2 gap-2">
          {FONT_OPTIONS.map((font) => {
            const active = theme.fontFamily === font.id;
            return (
              <button
                key={font.id}
                type="button"
                onClick={() => updateTheme({ fontFamily: font.id })}
                className={`rounded-lg border px-3 py-2 text-left transition ${
                  active
                    ? 'border-blue-500 bg-blue-50/50 text-blue-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div className="text-xs font-medium">{font.label}</div>
                <div className="text-[10px] text-slate-400">{font.sample}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sliders: Font size, line height, padding */}
      <div className="space-y-4 border-t border-slate-100 pt-4">
        <div>
          <div className="mb-1 flex justify-between text-xs">
            <span className="font-medium text-slate-700">正文字号</span>
            <span className="font-mono text-slate-500">{theme.fontSize} px</span>
          </div>
          <input
            type="range"
            min={11}
            max={16}
            step={0.5}
            value={theme.fontSize}
            onChange={(e) => updateTheme({ fontSize: Number(e.target.value) })}
            className="w-full accent-blue-600"
          />
        </div>

        <div>
          <div className="mb-1 flex justify-between text-xs">
            <span className="font-medium text-slate-700">行间距</span>
            <span className="font-mono text-slate-500">{theme.lineHeight.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={1.2}
            max={1.8}
            step={0.05}
            value={theme.lineHeight}
            onChange={(e) => updateTheme({ lineHeight: Number(e.target.value) })}
            className="w-full accent-blue-600"
          />
        </div>

        <div>
          <div className="mb-1 flex justify-between text-xs">
            <span className="font-medium text-slate-700">页面边距</span>
            <span className="font-mono text-slate-500">{theme.pagePadding} mm</span>
          </div>
          <input
            type="range"
            min={8}
            max={22}
            step={1}
            value={theme.pagePadding}
            onChange={(e) => updateTheme({ pagePadding: Number(e.target.value) })}
            className="w-full accent-blue-600"
          />
        </div>
      </div>

      {/* Toggles */}
      <div className="space-y-2.5 border-t border-slate-100 pt-4">
        <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5">
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-4 w-4 text-indigo-500" />
            <div>
              <div className="text-xs font-semibold text-slate-800">一页纸智能适配 (Auto-Fit)</div>
              <div className="text-[11px] text-slate-500">自动微调字号与行距，避免内容溢出到第二页</div>
            </div>
          </div>
          <input
            type="checkbox"
            checked={theme.autoFitOnePage}
            onChange={(e) => updateTheme({ autoFitOnePage: e.target.checked })}
            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5">
          <div className="flex items-center gap-2.5">
            <EyeOff className="h-4 w-4 text-slate-500" />
            <div>
              <div className="text-xs font-semibold text-slate-800">隐私脱敏模式</div>
              <div className="text-[11px] text-slate-500">分享预览或截图时自动隐藏姓名、手机与邮箱</div>
            </div>
          </div>
          <input
            type="checkbox"
            checked={theme.anonymizeMode}
            onChange={(e) => updateTheme({ anonymizeMode: e.target.checked })}
            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
          />
        </label>
      </div>
    </div>
  );
};