import { ResumeData } from '../types/resume';

export type AuditStatus = 'pass' | 'warn' | 'fail';

export type AuditCategoryKey =
  | 'contact'
  | 'actionVerbs'
  | 'metrics'
  | 'length'
  | 'style';

export interface AuditCategoryScore {
  key: AuditCategoryKey;
  label: string;
  weight: number;
  score: number;
  status: AuditStatus;
}

export interface AuditItem {
  id: string;
  category: AuditCategoryKey;
  status: AuditStatus;
  title: string;
  detail: string;
  fixHint: string;
}

export interface AtsAnalysisResult {
  overallScore: number;
  categories: AuditCategoryScore[];
  items: AuditItem[];
  stats: {
    wordCount: number;
    charCount: number;
    bulletCount: number;
    quantifiedBulletCount: number;
    actionVerbCount: number;
    weakVerbCount: number;
  };
}

export interface JdKeywordMatch {
  keyword: string;
  canonical: string;
  countInResume: number;
  inExperience: boolean;
  inSkillsOnly: boolean;
  stuffed: boolean;
}

export interface JdMatchResult {
  score: number;
  breakdown: {
    hardSkillsScore: number;
    softSkillsScore: number;
    roleContextScore: number;
  };
  matchedHard: JdKeywordMatch[];
  missingHard: string[];
  matchedSoft: JdKeywordMatch[];
  missingSoft: string[];
  skillsOnlyKeywords: string[];
  stuffedKeywords: string[];
  tips: string[];
}

export interface SampleJdItem {
  id: string;
  title: string;
  company: string;
  jdText: string;
}

export const SAMPLE_JDS: SampleJdItem[] = [
  {
    id: 'jd-frontend',
    title: '高级前端工程师 / 前端架构师',
    company: '字节跳动',
    jdText: `岗位职责：
1. 负责核心 SaaS 与协同办公平台的前端架构设计与核心模块研发，主导性能优化与工程化建设；
2. 深入应用 React、TypeScript、Next.js 与 Tailwind CSS 构建高性能 Web 应用，推进微前端与组件库落地；
3. 建立全链路性能监控与自动化测试体系（Playwright / Vitest），持续提升首屏加载速度（LCP）与稳定性；
4. 跨团队协作，与产品、后端及设计团队高效沟通，具备良好的团队管理与技术领导力。

任职要求：
1. 本科及以上学历，3年以上大型前端研发经验，精通 JavaScript / TypeScript / React / Vite；
2. 熟悉微前端架构（Module Federation）、前端性能治理（SSR / RSC / 虚拟列表）与 CI/CD 工程化；
3. 具备优秀的问题排查能力、数据驱动意识与自驱力，有 Node.js 或全栈开发经验者优先。`,
  },
  {
    id: 'jd-pm',
    title: '高级 AI 产品经理',
    company: '腾讯 / 阿里',
    jdText: `岗位职责：
1. 负责企业级 AI SaaS / Copilot 产品的规划、需求分析与商业化落地，制定产品路线图（Roadmap）；
2. 深入理解 LLM（大语言模型）、RAG 与 Agent 工作流，主导 A/B测试与转化漏斗优化，提升用户留存与付费率；
3. 编写高质量 PRD，协调研发、算法、设计团队推进项目按期交付，具备极强的跨部门沟通与项目管理能力。

任职要求：
1. 3年以上 B2B SaaS 或 AI 产品经验，熟练使用 SQL、Figma、数据分析工具；
2. 具备扎实的数据分析与用户研究能力，善于通过指标拆解驱动业务增长；
3. 逻辑清晰、结果导向、抗压且具备良好的团队协作精神。`,
  },
  {
    id: 'jd-backend',
    title: '资深后端工程师（Go / 分布式）',
    company: '美团',
    jdText: `岗位职责：
1. 负责高并发核心交易与微服务架构设计，保障系统高可用（SLA 99.99%）与低延迟；
2. 主导基于 Go / Kubernetes / Docker / Redis / Kafka 的分布式服务开发与性能调优；
3. 推进服务可观测性（Prometheus / Grafana）与 CI/CD 自动化部署体系建设。

任职要求：
1. 精通 Go 或 Java，深入理解 MySQL / PostgreSQL 索引优化与分库分表；
2. 熟悉微服务治理、gRPC、消息队列与高并发限流降级方案；
3. 具备良好的系统设计能力、责任心及跨团队协同推进能力。`,
  },
];

const STRONG_ZH_VERBS = [
  '主导',
  '架构',
  '设计',
  '重构',
  '优化',
  '推进',
  '落地',
  '搭建',
  '构建',
  '建立',
  '打造',
  '实现',
  '提升',
  '降低',
  '缩短',
  '攻克',
  '统筹',
  '带领',
  '领导',
  '孵化',
  '赋能',
  '制定',
  '策划',
  '驱动',
  '重塑',
  '迁移',
  '自动化',
  '完成',
  '交付',
];

const WEAK_ZH_VERBS = ['负责', '参与', '协助', '配合', '支持', '做过', '进行', '处理', '日常'];

const STRONG_EN_VERBS = [
  'architected',
  'spearheaded',
  'streamlined',
  'led',
  'built',
  'designed',
  'engineered',
  'launched',
  'optimized',
  'reduced',
  'increased',
  'accelerated',
  'delivered',
  'scaled',
  'implemented',
  'automated',
  'established',
  'migrated',
  'pioneered',
  'orchestrated',
  'drove',
  'revamped',
  'mentored',
  'transformed',
];

const WEAK_EN_VERBS = [
  'helped',
  'assisted',
  'responsible for',
  'worked on',
  'participated',
  'supported',
  'handled',
  'did',
  'tasked with',
];

const CLICHE_TERMS = [
  '抗压能力强',
  '吃苦耐劳',
  '认真负责',
  '性格开朗',
  '学习能力强',
  '团队精神',
  'detail-oriented',
  'hardworking',
  'team player',
  'self-motivated',
  'go-getter',
  'dynamic',
  'synergy',
  'think outside the box',
];

const FIRST_PERSON_REGEX = /(?:^|[\s，。；,;])(我|我们|本人|I|me|my|mine|we|our|ours)(?=[\s，。；,;的]|$)/gi;

const METRIC_REGEX =
  /(\d+(?:\.\d+)?\s*%|\$\s*\d+|\¥\s*\d+|\d+(?:\.\d+)?\s*[万亿千百kKmMbB]+|\d+(?:\.\d+)?\s*(?:倍|x|X|ms|s|秒|分钟|小时|天|人|个|家|条|项|次|fps|QPS|TPS|DAU|MAU|PV|UV|GMV|ROI|LCP|SLA))/i;

function scoreToStatus(score: number): AuditStatus {
  if (score >= 80) return 'pass';
  if (score >= 55) return 'warn';
  return 'fail';
}

function clamp(n: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, Math.round(n)));
}

function collectResumeText(resume: ResumeData): string {
  const parts: string[] = [
    resume.personalInfo.fullName,
    resume.personalInfo.jobTitle,
    resume.summary,
  ];
  for (const exp of resume.experience) {
    parts.push(exp.company, exp.role, ...exp.highlights);
  }
  for (const proj of resume.projects) {
    parts.push(proj.name, proj.role, ...proj.techStack, ...proj.highlights);
  }
  for (const edu of resume.education) {
    parts.push(edu.school, edu.degree, edu.major, ...edu.highlights);
  }
  for (const sg of resume.skills) {
    parts.push(sg.category, ...sg.items);
  }
  for (const cert of resume.certifications) {
    parts.push(cert.name, cert.issuer);
  }
  for (const cs of resume.customSections) {
    parts.push(cs.title);
    for (const item of cs.items) {
      parts.push(item.title, item.subtitle ?? '', ...item.highlights);
    }
  }
  return parts.filter(Boolean).join('\n');
}

function startsWithStrongVerb(bullet: string): boolean {
  const trimmed = bullet.trim();
  if (!trimmed) return false;
  if (STRONG_ZH_VERBS.some((v) => trimmed.startsWith(v))) return true;
  const lower = trimmed.toLowerCase();
  return STRONG_EN_VERBS.some((v) => lower.startsWith(v + ' ') || lower === v);
}

function startsWithWeakVerb(bullet: string): string | null {
  const trimmed = bullet.trim();
  for (const v of WEAK_ZH_VERBS) {
    if (trimmed.startsWith(v)) return v;
  }
  const lower = trimmed.toLowerCase();
  for (const v of WEAK_EN_VERBS) {
    if (lower.startsWith(v)) return v;
  }
  return null;
}

function extractLeadingVerb(bullet: string): string {
  const trimmed = bullet.trim();
  if (/^[\u4e00-\u9fa5]/.test(trimmed)) {
    return trimmed.slice(0, 2);
  }
  const firstWord = trimmed.split(/\s+/)[0]?.toLowerCase() ?? '';
  return firstWord;
}

export function analyzeResumeAts(resume: ResumeData): AtsAnalysisResult {
  const items: AuditItem[] = [];

  // 1. Contact & Completeness (15%)
  let contactScore = 0;
  const hasName = Boolean(resume.personalInfo.fullName?.trim());
  const hasTitle = Boolean(resume.personalInfo.jobTitle?.trim());
  const hasEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resume.personalInfo.email?.trim() ?? '');
  const hasPhone = (resume.personalInfo.phone?.replace(/\D/g, '').length ?? 0) >= 7;
  const hasLocation = Boolean(resume.personalInfo.location?.trim());
  const hasSummary = (resume.summary?.trim().length ?? 0) >= 20;
  const hasExp = resume.experience.length > 0;
  const hasEdu = resume.education.length > 0;
  const hasSkills = resume.skills.some((s) => s.items.length > 0);

  if (hasName) contactScore += 15;
  if (hasTitle) contactScore += 10;
  if (hasEmail) contactScore += 20;
  if (hasPhone) contactScore += 15;
  if (hasLocation) contactScore += 10;
  if (hasSummary) contactScore += 10;
  if (hasExp) contactScore += 10;
  if (hasEdu) contactScore += 5;
  if (hasSkills) contactScore += 5;

  const missingContacts: string[] = [];
  if (!hasEmail) missingContacts.push('有效邮箱');
  if (!hasPhone) missingContacts.push('联系电话');
  if (!hasLocation) missingContacts.push('所在城市');
  if (!hasTitle) missingContacts.push('求职意向/头衔');

  if (missingContacts.length === 0) {
    items.push({
      id: 'contact-info',
      category: 'contact',
      status: 'pass',
      title: '联系信息完整规范',
      detail: '姓名、求职头衔、邮箱、电话与城市信息均已齐全，符合 ATS 解析标准。',
      fixHint: '保持邮箱与手机号格式标准，避免在联系方式中插入特殊表情符号。',
    });
  } else {
    items.push({
      id: 'contact-info',
      category: 'contact',
      status: missingContacts.includes('有效邮箱') || missingContacts.includes('联系电话') ? 'fail' : 'warn',
      title: `缺少关键联系信息（${missingContacts.join('、')}）`,
      detail: 'ATS 系统和 HR 依赖头部联系信息进行建档与初筛触达。',
      fixHint: `请在「基本信息」中补充：${missingContacts.join('、')}。`,
    });
  }

  const missingSections: string[] = [];
  if (!hasExp) missingSections.push('工作经历');
  if (!hasEdu) missingSections.push('教育背景');
  if (!hasSkills) missingSections.push('技能专长');
  if (!hasSummary) missingSections.push('个人总结');

  items.push({
    id: 'core-sections',
    category: 'contact',
    status: missingSections.length === 0 ? 'pass' : missingSections.length <= 1 ? 'warn' : 'fail',
    title:
      missingSections.length === 0
        ? '核心模块完整（经历 / 教育 / 技能 / 总结）'
        : `缺少核心模块：${missingSections.join('、')}`,
    detail:
      missingSections.length === 0
        ? '简历结构完整，包含招聘方与 ATS 必查的四大核心区块。'
        : '缺少标准模块会导致 ATS 无法提取关键履历信息，降低简历完整度评分。',
    fixHint:
      missingSections.length === 0
        ? '确保未在左侧面板意外隐藏核心模块。'
        : `建议补充 ${missingSections.join('、')} 内容并保持标准标题。`,
  });

  // Collect all experience & project bullets
  const expBullets = resume.experience.flatMap((e) =>
    e.highlights.map((h) => ({ text: h, source: `${e.company || '工作经历'}` }))
  );
  const projBullets = resume.projects.flatMap((p) =>
    p.highlights.map((h) => ({ text: h, source: `${p.name || '项目经历'}` }))
  );
  const allBullets = [...expBullets, ...projBullets].filter((b) => b.text.trim().length > 0);

  // 2. Action Verbs (20%)
  let actionVerbCount = 0;
  let weakVerbCount = 0;
  const weakExamples: string[] = [];

  for (const b of allBullets) {
    const weak = startsWithWeakVerb(b.text);
    if (weak) {
      weakVerbCount++;
      if (weakExamples.length < 2) {
        weakExamples.push(`「${weak}...」(${b.source})`);
      }
    } else if (startsWithStrongVerb(b.text)) {
      actionVerbCount++;
    }
  }

  const bulletTotal = allBullets.length;
  const actionRatio = bulletTotal > 0 ? actionVerbCount / bulletTotal : 0;
  const weakPenalty = bulletTotal > 0 ? (weakVerbCount / bulletTotal) * 45 : 0;
  const actionScore =
    bulletTotal === 0 ? 30 : clamp(actionRatio * 95 + 15 - weakPenalty);

  items.push({
    id: 'action-verbs',
    category: 'actionVerbs',
    status: scoreToStatus(actionScore),
    title:
      bulletTotal === 0
        ? '暂无工作或项目要点可检测'
        : weakVerbCount === 0 && actionRatio >= 0.6
        ? `强行动动词使用出色（${actionVerbCount}/${bulletTotal} 条）`
        : `行动动词力度不足（强动词 ${actionVerbCount} 条，弱动词 ${weakVerbCount} 条）`,
    detail:
      weakVerbCount > 0
        ? `检测到被动/弱开头表述如 ${weakExamples.join('、')}，容易显得职责流于表面。`
        : '使用「主导、架构、优化、重构 / Architected, Spearheaded」等动词能显著提升主导感。',
    fixHint:
      weakVerbCount > 0
        ? '将「负责/参与/协助」替换为「主导/架构/重构/推进」，并使用 AI STAR 改写优化。'
        : '尽量让每条经历都以强动作动词开头，突出个人贡献。',
  });

  // 3. Quantified Metrics (25%)
  const quantifiedBullets = allBullets.filter((b) => METRIC_REGEX.test(b.text));
  const quantifiedCount = quantifiedBullets.length;
  const metricRatio = bulletTotal > 0 ? quantifiedCount / bulletTotal : 0;
  const metricsScore =
    bulletTotal === 0
      ? 25
      : metricRatio >= 0.65
      ? 96
      : metricRatio >= 0.5
      ? 85
      : metricRatio >= 0.3
      ? 65
      : clamp(metricRatio * 150 + 15);

  items.push({
    id: 'quantified-metrics',
    category: 'metrics',
    status: scoreToStatus(metricsScore),
    title:
      bulletTotal === 0
        ? '缺少可量化的成果描述'
        : metricRatio >= 0.5
        ? `成果量化充分（${quantifiedCount}/${bulletTotal} 条含数据指标）`
        : `量化数据偏少（仅 ${quantifiedCount}/${bulletTotal} 条含数字或百分比）`,
    detail:
      metricRatio >= 0.5
        ? '超过半数要点包含百分比、规模或耗时对比等硬指标，极具说服力。'
        : '顶级简历通常要求至少 50% 的经历要点包含可量化结果（如 %、QPS、DAU、耗时降幅、成本节省）。',
    fixHint:
      '为没有数字的经历补充具体指标或规模估算（如「首屏耗时降低 [35%]」「支撑 [10万+] 日活」）。',
  });

  // 4. Length & Conciseness (20%)
  const fullText = collectResumeText(resume);
  const zhChars = (fullText.match(/[\u4e00-\u9fa5]/g) ?? []).length;
  const enWords = (fullText.match(/[a-zA-Z0-9_+#.-]+/g) ?? []).length;
  const effectiveWords = zhChars + enWords;

  let lengthScore = 85;
  let lengthStatus: AuditStatus = 'pass';
  let lengthTitle = `篇幅适中（约 ${effectiveWords} 字/词）`;
  let lengthDetail = '信息密度符合单页黄金简历标准（建议中文 500-1100 字 / 英文 400-750 词）。';
  let lengthHint = '保持一页聚焦，重点突出最近 3-5 年高价值产出。';

  if (effectiveWords < 220) {
    lengthScore = 38;
    lengthStatus = 'fail';
    lengthTitle = `内容过于单薄（仅约 ${effectiveWords} 字/词）`;
    lengthDetail = '简历内容过少会让 ATS 认为匹配度不足，建议补充核心项目细节与技术栈。';
    lengthHint = '每段工作经历建议写 3-4 条 STAR 法则要点，并完善个人总结。';
  } else if (effectiveWords < 380) {
    lengthScore = 65;
    lengthStatus = 'warn';
    lengthTitle = `内容略显偏短（约 ${effectiveWords} 字/词）`;
    lengthDetail = '适当补充关键业务背景、技术方案与结果数据，可提升简历丰满度。';
    lengthHint = '可借助「AI STAR 改写」或角色短语库扩充核心经历细节。';
  } else if (effectiveWords > 1450) {
    lengthScore = 62;
    lengthStatus = 'warn';
    lengthTitle = `篇幅偏长（约 ${effectiveWords} 字/词）`;
    lengthDetail = '内容过多可能导致单页排版溢出或重点被稀释，HR 平均初筛仅看 6-8 秒。';
    lengthHint = '精简早期次要经历，或开启「单页自动适配」并删除冗余修饰词。';
  }

  const longBullets = allBullets.filter((b) => {
    const t = b.text.trim();
    const isMostlyEn = (t.match(/[\u4e00-\u9fa5]/g) ?? []).length < t.length * 0.2;
    return isMostlyEn ? t.split(/\s+/).length > 36 : t.length > 110;
  });

  if (longBullets.length > 0) {
    lengthScore = clamp(lengthScore - longBullets.length * 8);
    items.push({
      id: 'bullet-conciseness',
      category: 'length',
      status: longBullets.length >= 3 ? 'fail' : 'warn',
      title: `有 ${longBullets.length} 条要点过长（超过 2-3 行）`,
      detail: '单条要点超过 110 字或 36 个英文词会形成文字墙，降低快速扫读体验。',
      fixHint: '将长要点拆分为两条独立要点，或使用「精简干练版」改写压缩在 1-2 行内。',
    });
  } else {
    items.push({
      id: 'bullet-conciseness',
      category: 'length',
      status: 'pass',
      title: '单条要点长度精炼',
      detail: '所有经历要点均控制在 1-2 行黄金阅读长度内，易于 HR 快速扫读。',
      fixHint: '继续保持每条只讲清一个核心动作与结果的原则。',
    });
  }

  items.push({
    id: 'overall-length',
    category: 'length',
    status: lengthStatus,
    title: lengthTitle,
    detail: lengthDetail,
    fixHint: lengthHint,
  });

  // 5. Style & Anti-Patterns (20%)
  let styleScore = 95;
  const firstPersonMatches = fullText.match(FIRST_PERSON_REGEX) ?? [];
  if (firstPersonMatches.length > 0) {
    styleScore -= Math.min(30, firstPersonMatches.length * 10);
    items.push({
      id: 'first-person',
      category: 'style',
      status: firstPersonMatches.length >= 2 ? 'fail' : 'warn',
      title: `检测到 ${firstPersonMatches.length} 处第一人称代词`,
      detail: '专业简历应省略「我 / 我们 / 本人 / I / my / we」，直接以动词或客观陈述开头。',
      fixHint: '删除第一人称主语，直接以「主导…」「构建…」开头。',
    });
  } else {
    items.push({
      id: 'first-person',
      category: 'style',
      status: 'pass',
      title: '无第一人称冗余代词',
      detail: '全文保持客观、精炼的履历叙述口吻，符合国际与国内一线大厂规范。',
      fixHint: '保持当前专业叙述风格。',
    });
  }

  const foundCliches = CLICHE_TERMS.filter((term) =>
    fullText.toLowerCase().includes(term.toLowerCase())
  );
  if (foundCliches.length > 0) {
    styleScore -= Math.min(25, foundCliches.length * 10);
    items.push({
      id: 'cliches',
      category: 'style',
      status: 'warn',
      title: `包含空泛套话（${foundCliches.slice(0, 3).join('、')}）`,
      detail: '「抗压能力强 / 吃苦耐劳 / detail-oriented」等形容词缺乏事实支撑，ATS 与面试官通常忽略。',
      fixHint: '用具体项目成果或跨团队协作案例替代空泛自我评价。',
    });
  }

  // Repeated leading verbs within the same experience item
  let repeatedVerbIssues = 0;
  for (const exp of resume.experience) {
    const counts = new Map<string, number>();
    for (const h of exp.highlights) {
      const verb = extractLeadingVerb(h);
      if (verb) counts.set(verb, (counts.get(verb) ?? 0) + 1);
    }
    for (const count of counts.values()) {
      if (count > 2) repeatedVerbIssues++;
    }
  }
  if (repeatedVerbIssues > 0) {
    styleScore -= repeatedVerbIssues * 12;
    items.push({
      id: 'repeated-verbs',
      category: 'style',
      status: 'warn',
      title: '同一段经历中开头动词重复过多',
      detail: '连续多条要点使用相同动词开头（超过 2 次）会让表达显得单调。',
      fixHint: '交替使用「主导、设计、搭建、优化、推进」等不同维度动词。',
    });
  } else if (foundCliches.length === 0) {
    items.push({
      id: 'style-clean',
      category: 'style',
      status: 'pass',
      title: '表达专业且动词丰富，无套话堆砌',
      detail: '未发现空泛形容词或同一经历高频重复动词。',
      fixHint: '保持单栏或清晰层次结构，确保 PDF 可被文本复制选中。',
    });
  }

  styleScore = clamp(styleScore);

  const categories: AuditCategoryScore[] = [
    {
      key: 'contact',
      label: '信息完整度',
      weight: 15,
      score: clamp(contactScore),
      status: scoreToStatus(contactScore),
    },
    {
      key: 'actionVerbs',
      label: '强行动动词',
      weight: 20,
      score: actionScore,
      status: scoreToStatus(actionScore),
    },
    {
      key: 'metrics',
      label: '成果量化度',
      weight: 25,
      score: metricsScore,
      status: scoreToStatus(metricsScore),
    },
    {
      key: 'length',
      label: '篇幅与精炼度',
      weight: 20,
      score: clamp(lengthScore),
      status: scoreToStatus(lengthScore),
    },
    {
      key: 'style',
      label: '专业规范度',
      weight: 20,
      score: styleScore,
      status: scoreToStatus(styleScore),
    },
  ];

  const overallScore = clamp(
    categories.reduce((acc, c) => acc + c.score * (c.weight / 100), 0)
  );

  return {
    overallScore,
    categories,
    items,
    stats: {
      wordCount: enWords,
      charCount: zhChars,
      bulletCount: bulletTotal,
      quantifiedBulletCount: quantifiedCount,
      actionVerbCount,
      weakVerbCount,
    },
  };
}

// ---------- JD Keyword Matching ----------

interface SkillDictEntry {
  canonical: string;
  aliases: string[];
  kind: 'hard' | 'soft' | 'role';
}

const KEYWORD_DICTIONARY: SkillDictEntry[] = [
  // Hard Skills - Frontend & Web
  { canonical: 'React', aliases: ['react', 'react.js', 'reactjs', 'react 18', 'react 19'], kind: 'hard' },
  { canonical: 'TypeScript', aliases: ['typescript', 'ts'], kind: 'hard' },
  { canonical: 'JavaScript', aliases: ['javascript', 'js', 'es6'], kind: 'hard' },
  { canonical: 'Next.js', aliases: ['next.js', 'nextjs'], kind: 'hard' },
  { canonical: 'Vue', aliases: ['vue', 'vue.js', 'vuejs', 'vue3', 'vue 3'], kind: 'hard' },
  { canonical: 'Tailwind CSS', aliases: ['tailwind', 'tailwindcss', 'tailwind css'], kind: 'hard' },
  { canonical: 'Vite', aliases: ['vite'], kind: 'hard' },
  { canonical: 'Webpack', aliases: ['webpack', 'module federation'], kind: 'hard' },
  { canonical: 'Node.js', aliases: ['node.js', 'nodejs', 'node'], kind: 'hard' },
  { canonical: 'Playwright', aliases: ['playwright'], kind: 'hard' },
  { canonical: 'Vitest', aliases: ['vitest', 'jest'], kind: 'hard' },
  { canonical: 'SSR', aliases: ['ssr', 'rsc', '服务端渲染'], kind: 'hard' },
  { canonical: '微前端', aliases: ['微前端', 'micro-frontend', 'micro frontend'], kind: 'hard' },
  { canonical: '性能优化', aliases: ['性能优化', '性能治理', 'lcp', 'core web vitals'], kind: 'hard' },

  // Hard Skills - Backend / Cloud / Data / AI
  { canonical: 'Go', aliases: ['golang', 'go语言'], kind: 'hard' },
  { canonical: 'Java', aliases: ['java', 'spring boot', 'springboot'], kind: 'hard' },
  { canonical: 'Python', aliases: ['python', 'fastapi', 'django'], kind: 'hard' },
  { canonical: 'Kubernetes', aliases: ['kubernetes', 'k8s'], kind: 'hard' },
  { canonical: 'Docker', aliases: ['docker', '容器化'], kind: 'hard' },
  { canonical: 'Redis', aliases: ['redis'], kind: 'hard' },
  { canonical: 'Kafka', aliases: ['kafka', '消息队列'], kind: 'hard' },
  { canonical: 'MySQL', aliases: ['mysql', '分库分表'], kind: 'hard' },
  { canonical: 'PostgreSQL', aliases: ['postgresql', 'postgres'], kind: 'hard' },
  { canonical: 'MongoDB', aliases: ['mongodb', 'mongo'], kind: 'hard' },
  { canonical: 'GraphQL', aliases: ['graphql'], kind: 'hard' },
  { canonical: 'gRPC', aliases: ['grpc'], kind: 'hard' },
  { canonical: 'CI/CD', aliases: ['ci/cd', 'cicd', 'github actions', '自动化部署'], kind: 'hard' },
  { canonical: 'AWS', aliases: ['aws', 'amazon web services'], kind: 'hard' },
  { canonical: 'GCP', aliases: ['gcp', 'google cloud'], kind: 'hard' },
  { canonical: 'SQL', aliases: ['sql'], kind: 'hard' },
  { canonical: 'Figma', aliases: ['figma'], kind: 'hard' },
  { canonical: 'LLM', aliases: ['llm', '大语言模型', '大模型'], kind: 'hard' },
  { canonical: 'RAG', aliases: ['rag', '检索增强'], kind: 'hard' },
  { canonical: 'Agent', aliases: ['agent', '智能体'], kind: 'hard' },
  { canonical: 'A/B测试', aliases: ['a/b测试', 'a/b test', 'ab测试', 'ab test'], kind: 'hard' },
  { canonical: 'PRD', aliases: ['prd', '需求文档'], kind: 'hard' },
  { canonical: 'Prometheus', aliases: ['prometheus', 'grafana', '可观测性'], kind: 'hard' },
  { canonical: '微服务', aliases: ['微服务', 'microservice', 'microservices', '分布式'], kind: 'hard' },
  { canonical: '高并发', aliases: ['高并发', '高可用', '限流', 'sla'], kind: 'hard' },

  // Soft Skills
  { canonical: '跨团队协作', aliases: ['跨团队协作', '跨部门沟通', '团队协作', 'cross-functional', 'collaboration'], kind: 'soft' },
  { canonical: '技术领导力', aliases: ['技术领导力', '团队管理', 'leadership', 'mentoring'], kind: 'soft' },
  { canonical: '问题排查能力', aliases: ['问题排查', 'problem solving', 'troubleshooting'], kind: 'soft' },
  { canonical: '数据驱动', aliases: ['数据驱动', '数据分析', 'data-driven', 'data analysis'], kind: 'soft' },
  { canonical: '项目管理', aliases: ['项目管理', 'project management', 'roadmap', '路线图'], kind: 'soft' },
  { canonical: '自驱力', aliases: ['自驱力', 'ownership', 'self-driven'], kind: 'soft' },
  { canonical: '沟通能力', aliases: ['沟通能力', '高效沟通', 'communication'], kind: 'soft' },
  { canonical: '用户研究', aliases: ['用户研究', '需求分析', 'user research'], kind: 'soft' },

  // Role & Context
  { canonical: 'SaaS', aliases: ['saas', 'b2b'], kind: 'role' },
  { canonical: '商业化', aliases: ['商业化', '转化漏斗', '留存', '付费率', 'monetization'], kind: 'role' },
  { canonical: '前端架构', aliases: ['前端架构', '架构设计', 'system design', 'architecture'], kind: 'role' },
  { canonical: '工程化', aliases: ['工程化', 'monorepo', 'turborepo'], kind: 'role' },
  { canonical: '组件库', aliases: ['组件库', 'design system'], kind: 'role' },
  { canonical: '自动化测试', aliases: ['自动化测试', 'e2e', '单元测试'], kind: 'role' },
  { canonical: '产品规划', aliases: ['产品规划', '产品经理', 'product manager'], kind: 'role' },
];

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function countOccurrences(text: string, aliases: string[]): number {
  let total = 0;
  const lower = text.toLowerCase();
  for (const alias of aliases) {
    const isAscii = /^[a-z0-9.+/_ -]+$/i.test(alias);
    if (isAscii) {
      const pattern = new RegExp(`(?<![a-z0-9])${escapeRegExp(alias.toLowerCase())}(?![a-z0-9])`, 'g');
      const matches = lower.match(pattern);
      if (matches) total += matches.length;
    } else {
      const pattern = new RegExp(escapeRegExp(alias.toLowerCase()), 'g');
      const matches = lower.match(pattern);
      if (matches) total += matches.length;
    }
  }
  return total;
}

export function matchJobDescription(resume: ResumeData, jdText: string): JdMatchResult {
  const trimmedJd = jdText.trim();
  if (!trimmedJd) {
    return {
      score: 0,
      breakdown: { hardSkillsScore: 0, softSkillsScore: 0, roleContextScore: 0 },
      matchedHard: [],
      missingHard: [],
      matchedSoft: [],
      missingSoft: [],
      skillsOnlyKeywords: [],
      stuffedKeywords: [],
      tips: ['请先粘贴目标职位 JD 或点击「加载示例 JD」开始匹配分析。'],
    };
  }

  const expAndProjText = [
    resume.summary,
    resume.personalInfo.jobTitle,
    ...resume.experience.flatMap((e) => [e.role, ...e.highlights]),
    ...resume.projects.flatMap((p) => [p.name, p.role, ...p.techStack, ...p.highlights]),
  ].join('\n');

  const skillsOnlyText = resume.skills.flatMap((s) => [s.category, ...s.items]).join('\n');
  const fullResumeText = collectResumeText(resume);

  const jdHard: SkillDictEntry[] = [];
  const jdSoft: SkillDictEntry[] = [];
  const jdRole: SkillDictEntry[] = [];

  for (const entry of KEYWORD_DICTIONARY) {
    if (countOccurrences(trimmedJd, entry.aliases) > 0) {
      if (entry.kind === 'hard') jdHard.push(entry);
      else if (entry.kind === 'soft') jdSoft.push(entry);
      else jdRole.push(entry);
    }
  }

  const matchedHard: JdKeywordMatch[] = [];
  const missingHard: string[] = [];
  const matchedSoft: JdKeywordMatch[] = [];
  const missingSoft: string[] = [];
  const skillsOnlyKeywords: string[] = [];
  const stuffedKeywords: string[] = [];

  const evaluateBucket = (entries: SkillDictEntry[], outMatched?: JdKeywordMatch[], outMissing?: string[]) => {
    if (entries.length === 0) return 75; // neutral baseline if JD has none in this bucket
    let earned = 0;

    for (const entry of entries) {
      const expCount = countOccurrences(expAndProjText, entry.aliases);
      const skillCount = countOccurrences(skillsOnlyText, entry.aliases);
      const totalCount = countOccurrences(fullResumeText, entry.aliases);

      if (totalCount > 0) {
        const inExperience = expCount > 0;
        const inSkillsOnly = !inExperience && skillCount > 0;
        const stuffed = totalCount > 5;

        if (inSkillsOnly) skillsOnlyKeywords.push(entry.canonical);
        if (stuffed) stuffedKeywords.push(entry.canonical);

        // Experience bullets get full credit (1.0), skills-only gets 0.55x
        const baseCredit = inExperience ? 1.0 : 0.55;
        // Stuffing dampening: no extra credit past 4, slight penalty if >5
        const effectiveCredit = stuffed ? Math.max(0.7, baseCredit - 0.15) : baseCredit;
        earned += effectiveCredit;

        outMatched?.push({
          keyword: entry.canonical,
          canonical: entry.canonical,
          countInResume: totalCount,
          inExperience,
          inSkillsOnly,
          stuffed,
        });
      } else {
        outMissing?.push(entry.canonical);
      }
    }

    return clamp((earned / entries.length) * 100);
  };

  const hardSkillsScore = evaluateBucket(jdHard, matchedHard, missingHard);
  const softSkillsScore = evaluateBucket(jdSoft, matchedSoft, missingSoft);
  const roleContextScore = evaluateBucket(jdRole);

  const overallScore = clamp(
    hardSkillsScore * 0.55 + softSkillsScore * 0.2 + roleContextScore * 0.25
  );

  const tips: string[] = [];
  if (missingHard.length > 0) {
    tips.push(`补充缺失的核心硬技能：${missingHard.slice(0, 5).join('、')}，建议优先写入项目/工作经历要点中。`);
  }
  if (skillsOnlyKeywords.length > 0) {
    tips.push(
      `「${skillsOnlyKeywords.slice(0, 4).join('、')}」目前仅出现在技能清单中，建议在工作经历要点里体现实际应用与产出（权重可提升 2 倍）。`
    );
  }
  if (missingSoft.length > 0) {
    tips.push(`JD 关注软实力「${missingSoft.slice(0, 3).join('、')}」，可在工作经历中通过跨团队推进或带教案例体现。`);
  }
  if (stuffedKeywords.length > 0) {
    tips.push(`关键词「${stuffedKeywords.join('、')}」出现超过 5 次，请注意避免关键词堆砌。`);
  }
  if (tips.length === 0) {
    tips.push('当前简历与目标 JD 高度契合，硬技能与经历上下文覆盖均衡！');
  }

  return {
    score: overallScore,
    breakdown: {
      hardSkillsScore,
      softSkillsScore,
      roleContextScore,
    },
    matchedHard,
    missingHard,
    matchedSoft,
    missingSoft,
    skillsOnlyKeywords,
    stuffedKeywords,
    tips,
  };
}