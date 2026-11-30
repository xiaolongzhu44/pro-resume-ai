import { CoverLetterData, ResumeData } from '../types/resume';

export interface AiApiConfig {
  endpoint: string;
  apiKey: string;
  model: string;
}

export interface BulletVariant {
  id: 'metric' | 'architecture' | 'concise';
  label: string;
  description: string;
  text: string;
  source: 'local' | 'ai';
}

const AI_CONFIG_STORAGE_KEY = 'proresume_ai_api_config_v1';

export function loadAiApiConfig(): AiApiConfig {
  try {
    const raw = localStorage.getItem(AI_CONFIG_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AiApiConfig>;
      return {
        endpoint: parsed.endpoint ?? 'https://api.openai.com/v1/chat/completions',
        apiKey: parsed.apiKey ?? '',
        model: parsed.model ?? 'gpt-4o-mini',
      };
    }
  } catch {
    // ignore
  }
  return {
    endpoint: 'https://api.openai.com/v1/chat/completions',
    apiKey: '',
    model: 'gpt-4o-mini',
  };
}

export function saveAiApiConfig(config: AiApiConfig): void {
  try {
    localStorage.setItem(AI_CONFIG_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // ignore
  }
}

export function isAiApiConfigured(config?: AiApiConfig): boolean {
  const cfg = config ?? loadAiApiConfig();
  return Boolean(cfg.endpoint.trim() && cfg.apiKey.trim());
}

function stripWeakOpeners(text: string): string {
  return text
    .trim()
    .replace(/^(我|我们|本人)?\s*(主要)?(负责|参与|协助|配合|支持|进行|做过)\s*/i, '')
    .replace(/^(I\s+)?(helped|assisted(\s+with)?|was\s+responsible\s+for|worked\s+on)\s+/i, '')
    .replace(/[。.]$/, '');
}

function hasMetric(text: string): boolean {
  return /\d+\s*(%|万|亿|倍|ms|s|人|个|QPS|DAU|MAU)/i.test(text);
}

export function generateLocalStarVariants(rawBullet: string): BulletVariant[] {
  const cleaned = stripWeakOpeners(rawBullet);
  const core = cleaned || '核心业务模块开发与架构优化';
  const isEnglish = /^[a-zA-Z0-9\s,.;:'"()/-]+$/.test(core) && core.length > 8;

  if (isEnglish) {
    const metricSuffix = hasMetric(core)
      ? ''
      : ', driving a [X%] improvement in core efficiency and reducing latency by [Y%]';
    return [
      {
        id: 'metric',
        label: '数据量化版',
        description: '突出可量化业务成果与性能收益',
        text: `Spearheaded ${core}${metricSuffix}, supporting [N+] active users with [99.9%] reliability.`,
        source: 'local',
      },
      {
        id: 'architecture',
        label: '架构主导版',
        description: '强调技术决策、方案选型与跨团队影响',
        text: `Architected and delivered ${core} across [N] core services, establishing scalable standards that cut maintenance overhead by [X%].`,
        source: 'local',
      },
      {
        id: 'concise',
        label: '精简干练版',
        description: '一行为主，适合高密度单页简历',
        text: `Engineered ${core}, accelerating delivery velocity by [X%] and eliminating [N+] production bottlenecks.`,
        source: 'local',
      },
    ];
  }

  const metricPart = hasMetric(core)
    ? ''
    : '，将核心流程处理效率提升 [X%]，线上异常率降低 [Y%]';

  return [
    {
      id: 'metric',
      label: '数据量化版',
      description: '突出可量化成果、指标对比与业务价值（含 [X%] 占位符）',
      text: `主导${core}，通过全链路指标拆解与关键瓶颈治理${metricPart}，稳定支撑 [N万+] 日活/请求规模。`,
      source: 'local',
    },
    {
      id: 'architecture',
      label: '架构主导版',
      description: '强调个人主导权、系统设计与跨团队推进',
      text: `统筹规划并架构落地${core}，制定标准化技术方案与最佳实践，赋能 [N] 个业务模块高效复用，团队交付周期缩短 [X%]。`,
      source: 'local',
    },
    {
      id: 'concise',
      label: '精简干练版',
      description: '强动词开头，控制在 1-2 行黄金阅读长度',
      text: `重构并优化${core}，核心耗时下降 [X%]，显著提升产品稳定性与研发交付效率。`,
      source: 'local',
    },
  ];
}

export async function enhanceBulletWithAi(
  rawBullet: string,
  config?: AiApiConfig
): Promise<BulletVariant[]> {
  const cfg = config ?? loadAiApiConfig();
  if (!isAiApiConfigured(cfg)) {
    return generateLocalStarVariants(rawBullet);
  }

  const prompt = `你是一位资深硅谷与一线大厂简历顾问。请使用 STAR 法则将以下简历要点改写为 3 个版本：
1. 数据量化版（id: "metric"，如果没有具体数字请用 [X%]、[N万] 等占位符提示用户补充）
2. 架构主导版（id: "architecture"，强调用强动词开头、突出技术/业务主导权）
3. 精简干练版（id: "concise"，控制在 1-2 行内，去除废话）

原要点：${rawBullet}

请严格以 JSON 数组返回，不要包含 markdown 代码块标记，格式如下：
[{"id":"metric","text":"..."},{"id":"architecture","text":"..."},{"id":"concise","text":"..."}]`;

  const response = await fetch(cfg.endpoint.trim(), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${cfg.apiKey.trim()}`,
    },
    body: JSON.stringify({
      model: cfg.model.trim() || 'gpt-4o-mini',
      temperature: 0.5,
      messages: [
        { role: 'system', content: 'You are an expert ATS resume writer. Output valid JSON only.' },
        { role: 'user', content: prompt },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`AI 接口返回错误 (${response.status})`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = data.choices?.[0]?.message?.content?.trim() ?? '';
  const jsonText = content.replace(/^```json\s*/i, '').replace(/```$/, '').trim();
  const parsed = JSON.parse(jsonText) as Array<{ id: string; text: string }>;

  const localFallback = generateLocalStarVariants(rawBullet);
  return localFallback.map((item) => {
    const match = parsed.find((p) => p.id === item.id && p.text?.trim());
    return match
      ? { ...item, text: match.text.trim(), source: 'ai' }
      : item;
  });
}

// ---------- Cover Letter Generator ----------

function detectEnglishResume(resume: ResumeData, coverLetter: CoverLetterData): boolean {
  const sample = `${resume.summary} ${coverLetter.targetRole} ${coverLetter.jdText}`;
  const zhCount = (sample.match(/[\u4e00-\u9fa5]/g) ?? []).length;
  return zhCount < 8 && sample.trim().length > 10;
}

export function generateCoverLetter(
  resume: ResumeData,
  coverLetter: CoverLetterData
): string {
  const isEn = detectEnglishResume(resume, coverLetter);
  const name = resume.personalInfo.fullName || (isEn ? 'Candidate' : '求职者');
  const role =
    coverLetter.targetRole.trim() ||
    resume.personalInfo.jobTitle ||
    (isEn ? 'the open position' : '贵司相关岗位');
  const company = coverLetter.companyName.trim() || (isEn ? 'your company' : '贵公司');

  const topExp = resume.experience[0];
  const topHighlight = topExp?.highlights[0] || resume.summary || '';
  const secondHighlight = topExp?.highlights[1] || resume.projects[0]?.highlights[0] || '';

  const topSkills = resume.skills
    .flatMap((s) => s.items)
    .slice(0, 6)
    .join(isEn ? ', ' : '、');

  if (isEn) {
    const toneOpeners: Record<CoverLetterData['tone'], string> = {
      professional: `I am writing to express my strong interest in the ${role} position at ${company}. With a proven track record in ${topSkills || 'modern software engineering'}, I am confident in my ability to deliver immediate impact to your team.`,
      enthusiastic: `I was thrilled to see the ${role} opening at ${company}! As an admirer of ${company}'s product innovation and engineering culture, I am eager to bring my hands-on expertise in ${topSkills || 'building scalable products'} to help accelerate your roadmap.`,
      concise: `I am applying for the ${role} role at ${company}. My background aligns directly with your core technical and product requirements.`,
      executive: `I am pleased to submit my candidacy for the ${role} role at ${company}, bringing strategic leadership and deep execution experience across ${topSkills || 'high-growth product delivery'}.`,
    };

    const bodyParagraph = topExp
      ? `In my recent role as ${topExp.role} at ${topExp.company}, ${topHighlight}${secondHighlight ? ` Additionally, ${secondHighlight}` : ''}`
      : resume.summary ||
        `Across my recent projects, I have consistently focused on measurable impact, clean architecture, and cross-functional delivery.`;

    const closingTone =
      coverLetter.tone === 'concise'
        ? `Thank you for your time and consideration. I welcome the opportunity to discuss how my experience fits ${company}.`
        : `I would welcome the opportunity to discuss how my background and problem-solving approach can contribute to ${company}'s upcoming goals. Thank you very much for your time and consideration.`;

    return [
      `Dear Hiring Manager at ${company},`,
      toneOpeners[coverLetter.tone],
      bodyParagraph,
      closingTone,
      `Sincerely,\n${name}\n${resume.personalInfo.email ? `${resume.personalInfo.email} · ` : ''}${resume.personalInfo.phone || ''}`.trim(),
    ].join('\n\n');
  }

  // Chinese 3-paragraph tailored cover letter
  const toneOpeners: Record<CoverLetterData['tone'], string> = {
    professional: `您好！我对贵司（${company}）开放的「${role}」职位非常感兴趣。凭借在 ${topSkills || '核心业务研发与架构'} 领域的扎实积累，我相信自己能够快速融入团队并创造可量化的业务价值。`,
    enthusiastic: `您好！得知${company}正在招募「${role}」，我感到非常振奋！我长期关注贵司在行业内的产品创新与技术实践，非常期待能将自己在 ${topSkills || '核心技术栈与项目交付'} 上的实战经验带入团队，共同推进业务突破。`,
    concise: `您好！特此申请${company}「${role}」岗位。我的过往履历与技术栈高度契合贵司当前业务需求，期待有机会进一步交流。`,
    executive: `您好！我希望能申请${company}「${role}」一职。结合多年大型项目架构统筹与跨团队管理经验，我致力于在复杂业务场景下实现技术与商业价值的双重突破。`,
  };

  const p2Parts: string[] = [];
  if (topExp) {
    p2Parts.push(
      `在最近一段于「${topExp.company}」担任「${topExp.role}」的经历中，我${topHighlight ? topHighlight.replace(/^我/, '') : '主导了核心系统的架构升级与性能治理。'}`
    );
    if (secondHighlight) {
      p2Parts.push(`此外，我还${secondHighlight.replace(/^我/, '')}`);
    }
  } else if (resume.summary) {
    p2Parts.push(resume.summary);
  }

  if (coverLetter.jdText.trim()) {
    p2Parts.push(
      `结合贵司 JD 中对核心能力的要求，我在 ${topSkills || '相关技术与业务领域'} 具备直接落地经验，能够迅速承接关键模块的设计与交付。`
    );
  }

  const p3 =
    coverLetter.tone === 'concise'
      ? `感谢您在百忙之中审阅我的自荐信与简历，期待能有机会参加面试，进一步探讨如何为${company}贡献价值。`
      : `随信附上我的详细简历。非常期待有机会与您及团队深入交流，探讨我过往的实践经验如何助力${company}下一阶段的产品与技术目标。感谢您的宝贵时间！`;

  return [
    `尊敬的${company}招聘团队：`,
    toneOpeners[coverLetter.tone],
    p2Parts.join(''),
    p3,
    `此致\n敬礼！\n\n${name}\n${[resume.personalInfo.phone, resume.personalInfo.email].filter(Boolean).join(' | ')}`.trim(),
  ].join('\n\n');
}