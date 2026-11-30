import {
  BuiltInSectionKey,
  CertificationItem,
  EducationItem,
  ExperienceItem,
  LanguageItem,
  ProjectItem,
  ResumeData,
  SkillGroup,
} from '../types/resume';
import { createEmptyResume, DEFAULT_SECTION_ORDER } from '../data/sampleResumes';
import { isAiApiConfigured, loadAiApiConfig } from './aiEnhancer';

export interface ParseResumeResult {
  resume: ResumeData;
  confidence: number;
  detectedSections: string[];
  warnings: string[];
  usedAi: boolean;
}

let idCounter = 0;
function makeId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${idCounter}`;
}

const SECTION_LABELS: Record<BuiltInSectionKey, string> = {
  summary: '个人简介',
  experience: '工作经历',
  projects: '项目经历',
  education: '教育背景',
  skills: '专业技能',
  certifications: '证书与荣誉',
  languages: '语言能力',
};

const SECTION_HEADER_PATTERNS: Array<{
  key: BuiltInSectionKey;
  patterns: RegExp[];
}> = [
  {
    key: 'summary',
    patterns: [
      /^(个人简介|个人总结|自我评价|自我介绍|个人优势|核心优势|职业概述|简介|概述)$/,
      /^(professional\s+summary|executive\s+summary|summary|profile|about\s+me|career\s+summary|objective|career\s+objective)$/i,
    ],
  },
  {
    key: 'experience',
    patterns: [
      /^(工作经历|工作经验|实习经历|实习经验|工作及实习经历|工作\/实习经历|职业经历|任职经历|相关经历|从业经历)$/,
      /^(work\s+experience|professional\s+experience|experience|employment(\s+history)?|career\s+history|internships?|relevant\s+experience)$/i,
    ],
  },
  {
    key: 'projects',
    patterns: [
      /^(项目经历|项目经验|代表项目|核心项目|开源项目|科研项目|个人项目|主要项目)$/,
      /^(projects?|project\s+experience|selected\s+projects|key\s+projects|personal\s+projects|open\s+source(\s+projects)?)$/i,
    ],
  },
  {
    key: 'education',
    patterns: [
      /^(教育背景|教育经历|学习经历|学历背景|学历信息|学历|毕业院校)$/,
      /^(education|academic\s+background|educational\s+background|academics)$/i,
    ],
  },
  {
    key: 'skills',
    patterns: [
      /^(专业技能|个人技能|技能特长|技术栈|核心技能|技能清单|技能与工具|技能|it技能|专业能力|技术能力)$/,
      /^(skills?|technical\s+skills|core\s+competencies|technologies|tech\s+stack|skills\s*[&/]\s*tools|key\s+skills)$/i,
    ],
  },
  {
    key: 'certifications',
    patterns: [
      /^(证书|资格证书|证书与荣誉|荣誉与证书|荣誉奖项|荣誉与奖项|获奖经历|获奖情况|奖项与证书|资质认证|所获荣誉|所获奖项)$/,
      /^(certifications?|certificates?|awards?|honors?|honors?\s*[&/]\s*awards?|awards?\s*[&/]\s*honors?|licenses?\s*[&/]\s*certifications?)$/i,
    ],
  },
  {
    key: 'languages',
    patterns: [
      /^(语言能力|外语水平|语言水平|语言技能|语言)$/,
      /^(languages?|language\s+skills|language\s+proficiency)$/i,
    ],
  },
];

const BULLET_PREFIX_RE = /^\s*(?:[-*•●▪▫◦◆◇►▸➤➔→·]\s*|(?:\d{1,2}|[a-z])[.、)）]\s+)/;

const ROLE_KEYWORDS_RE =
  /(工程师|架构师|经理|总监|专家|主管|负责人|实习生|开发|研发|设计师|分析师|科学家|顾问|运营|测试|算法|前端|后端|全栈|产品|研究员|讲师|教授|助理|专员|组长|技术官|cto|ceo|vp|engineer|developer|architect|manager|lead|director|designer|analyst|scientist|intern|consultant|specialist|head\s+of|staff|principal|senior|junior|fellow|researcher|coordinator|producer)/i;

const COMPANY_KEYWORDS_RE =
  /(有限公司|有限责任公司|股份|科技|集团|网络|信息|软件|互联网|银行|证券|保险|基金|研究院|实验室|公司|studio|inc\.?|ltd\.?|llc|corp\.?|corporation|company|technologies|tech|systems|labs?|group|solutions|consulting|腾讯|阿里|字节跳动|百度|美团|京东|华为|网易|小米|快手|拼多多|滴滴|携程|蚂蚁|小红书|哔哩哔哩|商汤|智谱|google|meta|amazon|microsoft|apple|netflix|stripe|uber|airbnb|openai|anthropic|nvidia|bytedance|tencent|alibaba)/i;

const SCHOOL_KEYWORDS_RE =
  /(大学|学院|研究所|研究院|中学|高中|university|institute|college|school\s+of|academy|polytechnic|mit|stanford|harvard|berkeley|cmu|caltech|oxford|cambridge|eth\s+zurich)/i;

const DEGREE_PATTERNS: Array<{ re: RegExp; normalize?: string }> = [
  { re: /(博士研究生|博士后|博士|Ph\.?\s*D\.?|Doctor(?:\s+of\s+[A-Za-z]+)?)/i },
  { re: /(硕士研究生|研究生|硕士|MBA|M\.?\s*S\.?(?:c\.?)?|M\.?\s*Eng\.?|M\.?\s*A\.?|Master(?:\s+of\s+[A-Za-z\s]+)?)/i },
  { re: /(本科|学士|B\.?\s*S\.?(?:c\.?)?|B\.?\s*Eng\.?|B\.?\s*A\.?|Bachelor(?:\s+of\s+[A-Za-z\s]+)?)/i },
  { re: /(大专|专科|Associate(?:\s+of\s+[A-Za-z\s]+)?)/i },
];

const CN_CITIES = [
  '北京', '上海', '深圳', '广州', '杭州', '成都', '武汉', '南京', '西安',
  '苏州', '重庆', '天津', '厦门', '长沙', '青岛', '大连', '郑州', '合肥',
  '宁波', '无锡', '福州', '济南', '沈阳', '哈尔滨', '昆明', '南宁', '太原',
  '石家庄', '长春', '南昌', '贵阳', '珠海', '东莞', '佛山', '香港', '澳门',
  '台北', '台湾', '新加坡', '东京', '伦敦', '纽约', '旧金山', '硅谷', '西雅图',
];

const EN_LOCATION_RE =
  /\b([A-Z][a-z]+(?:[ \t]+[A-Z][a-z]+)*,[ \t]*(?:[A-Z]{2}|UK|USA|US|Canada|Germany|France|Singapore|Japan|Australia|China)|Remote|San Francisco|New York|Seattle|Austin|Boston|Los Angeles|Chicago|London|Singapore|Toronto|Vancouver|Berlin|Tokyo)\b/;

function normalizeText(raw: string): string {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[\u200B\uFEFF]/g, '')
    .replace(/\u00A0/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .trim();
}

function stripBullet(line: string): string {
  return line.replace(BULLET_PREFIX_RE, '').trim();
}

function isBulletLine(line: string): boolean {
  return /^\s*(?:[-*•●▪▫◦◆◇►▸➤➔→]|(?:\d{1,2})[.、)）])\s+/.test(line) ||
    /^\s*[•●▪▫◦◆◇►▸➤]\s*\S/.test(line);
}

function collapseSpacedCjk(text: string): string {
  // Turns "工 作 经 历" into "工作经历"
  return text.replace(/([\u4e00-\u9fa5])\s+(?=[\u4e00-\u9fa5])/g, '$1');
}

function cleanHeaderCandidate(text: string): string {
  const cleaned = text
    .replace(/^[\s■□●○◆◇▪▫►▸★☆|｜【\[（(—–\-=_#]+/, '')
    .replace(/[\s■□●○◆◇▪▫►▸★☆|｜】\]）)—–\-=_#:：]+$/, '')
    .replace(/^(?:[一二三四五六七八九十]+[、.．]|\d{1,2}[、.．\s])\s*/, '')
    .trim();
  return collapseSpacedCjk(cleaned);
}

function matchSectionHeader(
  line: string,
  activeSection: BuiltInSectionKey | null = null
): { key: BuiltInSectionKey; inlineContent?: string } | null {
  const trimmed = line.trim();
  if (!trimmed || trimmed.length > 60) return null;

  // Check for bilingual header like "工作经历 / Work Experience" or "工作经历 WORK EXPERIENCE"
  const bilingualSplit = trimmed.split(/\s*[|/｜]\s*/);
  if (bilingualSplit.length === 2) {
    const left = cleanHeaderCandidate(bilingualSplit[0]);
    const right = cleanHeaderCandidate(bilingualSplit[1]);
    for (const entry of SECTION_HEADER_PATTERNS) {
      if (
        entry.patterns.some((p) => p.test(left)) &&
        entry.patterns.some((p) => p.test(right))
      ) {
        return { key: entry.key };
      }
    }
  }

  // Check for "Header: inline content"
  const colonMatch = trimmed.match(/^([^:：]{2,24})[:：]\s*(.+)$/);
  if (colonMatch) {
    const candidate = cleanHeaderCandidate(colonMatch[1]);
    const rest = colonMatch[2].trim();
    // Skip personal-info labels like "求职意向：高级前端工程师"
    if (/^(求职意向|期望职位|目标职位|意向岗位|应聘职位|姓名|电话|邮箱|地址|所在城市)$/i.test(candidate)) {
      return null;
    }
    // Avoid mistaking project tech-stack or skill category labels for new top-level sections
    if (
      activeSection === 'projects' &&
      /^(技术栈|核心技术|使用技术|tech\s*stack|technologies|skills?)$/i.test(candidate)
    ) {
      return null;
    }
    if (
      activeSection === 'skills' &&
      /^(语言|languages?|technologies|tech\s*stack|skills?)$/i.test(candidate)
    ) {
      return null;
    }
    for (const entry of SECTION_HEADER_PATTERNS) {
      if (entry.patterns.some((p) => p.test(candidate))) {
        return { key: entry.key, inlineContent: rest };
      }
    }
  }

  // Check pure header line (also handle "工作经历 Experience")
  const candidate = cleanHeaderCandidate(trimmed);
  if (!candidate || candidate.length > 32) return null;

  for (const entry of SECTION_HEADER_PATTERNS) {
    if (entry.patterns.some((p) => p.test(candidate))) {
      return { key: entry.key };
    }
  }

  // Handle "工作经历 Work Experience" separated by space
  const cnEnMatch = candidate.match(/^([\u4e00-\u9fa5]{2,8})\s+([A-Za-z][A-Za-z\s&/]{2,26})$/);
  if (cnEnMatch) {
    for (const entry of SECTION_HEADER_PATTERNS) {
      if (
        entry.patterns.some((p) => p.test(cnEnMatch[1])) ||
        entry.patterns.some((p) => p.test(cnEnMatch[2].trim()))
      ) {
        return { key: entry.key };
      }
    }
  }

  return null;
}

interface ExtractedDateRange {
  startDate: string;
  endDate: string;
  current: boolean;
  remainder: string;
  raw: string;
}

const CURRENT_DATE_RE = /^(至今|现在|目前|在职|present|current|now)$/i;

const MONTH_NAME_MAP: Record<string, string> = {
  jan: '01', january: '01',
  feb: '02', february: '02',
  mar: '03', march: '03',
  apr: '04', april: '04',
  may: '05',
  jun: '06', june: '06',
  jul: '07', july: '07',
  aug: '08', august: '08',
  sep: '09', sept: '09', september: '09',
  oct: '10', october: '10',
  nov: '11', november: '11',
  dec: '12', december: '12',
};

function normalizeDateToken(token: string, preferChinese: boolean): string {
  const t = token.trim();
  if (CURRENT_DATE_RE.test(t)) {
    return preferChinese ? '至今' : 'Present';
  }
  // 2022年6月 -> 2022.06
  const zhYm = t.match(/^((?:19|20)\d{2})\s*年\s*(\d{1,2})\s*月?$/);
  if (zhYm) {
    return `${zhYm[1]}.${zhYm[2].padStart(2, '0')}`;
  }
  // 2022年 -> 2022
  const zhY = t.match(/^((?:19|20)\d{2})\s*年$/);
  if (zhY) return zhY[1];

  // 2022.6 / 2022-06 / 2022/6 -> 2022.06
  const numYm = t.match(/^((?:19|20)\d{2})[./-](\d{1,2})$/);
  if (numYm) {
    return `${numYm[1]}.${numYm[2].padStart(2, '0')}`;
  }

  // 06/2022 -> 2022.06
  const mdy = t.match(/^(\d{1,2})[./-]((?:19|20)\d{2})$/);
  if (mdy) {
    return `${mdy[2]}.${mdy[1].padStart(2, '0')}`;
  }

  // Jan 2022 / Sep. 2019 -> 2022.01 (or keep clean)
  const monYear = t.match(/^([A-Za-z]+)\.?\s+((?:19|20)\d{2})$/);
  if (monYear) {
    const mm = MONTH_NAME_MAP[monYear[1].toLowerCase()];
    if (mm) return `${monYear[2]}.${mm}`;
  }

  return t;
}

const SINGLE_DATE_PART =
  '(?:(?:(?:19|20)\\d{2}\\s*[./\\-年]\\s*(?:1[0-2]|0?[1-9])\\s*月?)|(?:(?:1[0-2]|0?[1-9])[./-](?:19|20)\\d{2})|(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\\.?\\s+(?:19|20)\\d{2})|(?:(?:19|20)\\d{2}\\s*年?))';

const END_DATE_PART = `(?:${SINGLE_DATE_PART}|至今|现在|目前|在职|Present|Current|Now)`;

const DATE_RANGE_RE = new RegExp(
  `[（(\\[]?\\s*(${SINGLE_DATE_PART})\\s*(?:[-–—~～至到]+|\\bto\\b)\\s*(${END_DATE_PART})\\s*[）)\\]]?`,
  'i'
);

function extractDateRange(
  line: string,
  preferChinese: boolean
): ExtractedDateRange | null {
  const m = line.match(DATE_RANGE_RE);
  if (!m) return null;
  const startRaw = m[1].trim();
  const endRaw = m[2].trim();
  const current = CURRENT_DATE_RE.test(endRaw);
  const startDate = normalizeDateToken(startRaw, preferChinese);
  const endDate = normalizeDateToken(endRaw, preferChinese);
  const remainder = (
    line.slice(0, m.index ?? 0) +
    ' ' +
    line.slice((m.index ?? 0) + m[0].length)
  )
    .replace(/\s*[|｜·•—–]\s*$/, '')
    .replace(/^\s*[|｜·•—–]\s*/, '')
    .replace(/\s{2,}/g, '  ')
    .trim();

  return {
    startDate,
    endDate,
    current,
    remainder,
    raw: m[0],
  };
}

function extractSingleDate(line: string, preferChinese: boolean): { date: string; remainder: string } | null {
  const re = new RegExp(`[（(\\[]?\\s*(${SINGLE_DATE_PART})\\s*[）)\\]]?`, 'i');
  const m = line.match(re);
  if (!m) return null;
  const date = normalizeDateToken(m[1], preferChinese);
  const remainder = (
    line.slice(0, m.index ?? 0) +
    ' ' +
    line.slice((m.index ?? 0) + m[0].length)
  )
    .replace(/\s*[|｜·•—–-]\s*$/, '')
    .replace(/^\s*[|｜·•—–-]\s*/, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return { date, remainder };
}

function detectLocationInText(text: string): string {
  // Explicit label first
  const labelMatch = text.match(
    /(?:所在城市|现居地|居住地|期望城市|城市|地址|Location|Address)\s*[:：]\s*([^\n|｜,，/]{2,20})/i
  );
  if (labelMatch) {
    return labelMatch[1].trim();
  }

  // Chinese cities (optionally with district like 上海 · 浦东新区 or 北京市海淀区)
  for (const city of CN_CITIES) {
    const cityDistrictRe = new RegExp(
      `(${city}(?:市)?(?:\\s*[·•\\-\\s]?\\s*[\\u4e00-\\u9fa5]{2,4}(?:区|县))?)`
    );
    const m = text.match(cityDistrictRe);
    if (m) {
      return m[1].trim();
    }
  }

  const enMatch = text.match(EN_LOCATION_RE);
  if (enMatch) {
    return enMatch[1].trim();
  }

  return '';
}

function looksLikeLocationToken(token: string): boolean {
  const t = token.trim();
  if (!t || t.length > 26) return false;
  for (const city of CN_CITIES) {
    if (t === city || t === `${city}市` || t.startsWith(`${city}·`) || t.startsWith(`${city} ·`) || t.startsWith(`${city}市`)) {
      return true;
    }
  }
  return EN_LOCATION_RE.test(t) && t.split(/\s+/).length <= 4;
}

function splitHeaderSegments(line: string): string[] {
  // If explicit pipe delimiter is present, respect it without splitting internal dashes/dots
  if (/[|｜]/.test(line)) {
    return line
      .split(/\s*(?:\||｜|\t|\s{2,})\s*/)
      .map((p) => p.trim())
      .filter(Boolean);
  }

  let parts = line
    .split(/\s*(?:\t|\s{2,}|—|–|·)\s*/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (parts.length === 1 && /\s+-\s+/.test(line)) {
    parts = line
      .split(/\s+-\s+/)
      .map((p) => p.trim())
      .filter(Boolean);
  }
  if (parts.length === 1 && /[,，]/.test(line)) {
    const commaParts = line
      .split(/\s*[,，]\s*/)
      .map((p) => p.trim())
      .filter(Boolean);
    if (commaParts.length >= 2 && commaParts.length <= 4) {
      parts = commaParts;
    }
  }
  return parts;
}

function extractNameFromFileName(fileName?: string): string {
  if (!fileName) return '';
  const base = fileName
    .replace(/\.[^.]+$/, '')
    .replace(/(个人)?简历|resume|cv|20\d{2}|v\d+(\.\d+)?/gi, ' ')
    .replace(/[_-]+/g, ' ')
    .trim();

  const zhMatch = base.match(/([\u4e00-\u9fa5]{2,4})/);
  if (zhMatch && !ROLE_KEYWORDS_RE.test(zhMatch[1])) {
    return zhMatch[1];
  }
  const enMatch = base.match(/^([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,2})\b/);
  if (enMatch && !ROLE_KEYWORDS_RE.test(enMatch[1])) {
    return enMatch[1];
  }
  return '';
}

function extractPersonalInfo(
  headerLines: string[],
  fullText: string,
  fileName?: string
): ResumeData['personalInfo'] {
  const headerText = headerLines.join('\n');

  // Email
  const emailMatch =
    headerText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/) ||
    fullText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const email = emailMatch ? emailMatch[0] : '';

  // Phone (CN mobile or international)
  const cnPhoneRe = /(?:\+?86[\s-]?)?1[3-9]\d[\s-]?\d{4}[\s-]?\d{4}(?!\d)/;
  const intlPhoneRe = /(?:\+\d{1,3}[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]\d{3}[\s.-]\d{4}(?!\d)/;
  const phoneMatch =
    headerText.match(cnPhoneRe) ||
    headerText.match(intlPhoneRe) ||
    fullText.match(cnPhoneRe) ||
    fullText.match(intlPhoneRe);
  const phone = phoneMatch ? phoneMatch[0].trim() : '';

  // GitHub
  const githubMatch =
    headerText.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[a-zA-Z0-9_-]+/i) ||
    fullText.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[a-zA-Z0-9_-]+/i);
  const github = githubMatch
    ? githubMatch[0].replace(/^https?:\/\/(www\.)?/i, '')
    : '';

  // LinkedIn
  const linkedinMatch =
    headerText.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_%-]+/i) ||
    fullText.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_%-]+/i);
  const linkedin = linkedinMatch
    ? linkedinMatch[0].replace(/^https?:\/\/(www\.)?/i, '')
    : '';

  // Website (other http/https URL not github/linkedin)
  const textWithoutEmail = headerText.replace(email, '');
  const urlMatches = textWithoutEmail.match(/https?:\/\/[^\s|｜,，）)\]>]+/gi) ?? [];
  let website = '';
  for (const u of urlMatches) {
    if (!/github\.com|linkedin\.com/i.test(u)) {
      website = u.replace(/[.,;]+$/, '');
      break;
    }
  }
  if (!website) {
    const labelSite = headerText.match(
      /(?:个人网站|博客|主页|Portfolio|Website|Blog)\s*[:：]\s*([a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(?:\/[^\s|｜,，]*)?)/i
    );
    if (labelSite && !/github\.com|linkedin\.com/i.test(labelSite[1])) {
      website = labelSite[1].startsWith('http')
        ? labelSite[1]
        : `https://${labelSite[1]}`;
    }
  }

  // Location
  const location = detectLocationInText(headerText);

  // Explicit jobTitle label
  let jobTitle = '';
  const jobLabelMatch = headerText.match(
    /(?:求职意向|期望职位|目标职位|意向岗位|应聘职位|当前职位|职位|Position|Target\s+Role|Desired\s+Role)\s*[:：]\s*([^\n|｜]+)/i
  );
  if (jobLabelMatch) {
    jobTitle = jobLabelMatch[1].trim();
  }

  // Explicit fullName label
  let fullName = '';
  const nameLabelMatch = headerText.match(
    /(?:姓名|Name)\s*[:：]\s*([^\n|｜,，/]{2,30})/i
  );
  if (nameLabelMatch) {
    fullName = nameLabelMatch[1].trim();
  }

  // Helper to strip contact info from a header line
  const stripContactTokens = (line: string): string => {
    let s = line;
    if (email) s = s.replace(email, ' ');
    if (phone) s = s.replace(phone, ' ');
    if (github) s = s.replace(new RegExp(`(?:https?://)?(?:www\\.)?${github.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i'), ' ');
    if (linkedin) s = s.replace(new RegExp(`(?:https?://)?(?:www\\.)?${linkedin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i'), ' ');
    if (website) s = s.replace(website, ' ');
    s = s
      .replace(/(?:电话|手机|邮箱|微信|地址|所在城市|求职意向|期望职位|年龄|性别|籍贯|Tel|Phone|Email|Mobile|Website|GitHub|LinkedIn)\s*[:：]\s*/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return s;
  };

  // Infer fullName & jobTitle from top header lines
  const skipTitleRe = /^(个人简历|我的简历|简历|curriculum\s+vitae|resume|cv)$/i;
  for (let i = 0; i < Math.min(headerLines.length, 6); i++) {
    const rawLine = headerLines[i].trim();
    if (!rawLine || skipTitleRe.test(collapseSpacedCjk(rawLine))) continue;

    // Skip lines that are purely metadata key:value already handled
    if (/^(?:求职意向|期望职位|目标职位|意向岗位|电话|手机|邮箱|地址|所在城市)\s*[:：]/i.test(rawLine)) {
      continue;
    }

    const cleaned = stripContactTokens(rawLine);
    if (!cleaned) continue;

    const segments = splitHeaderSegments(cleaned);
    for (const seg of segments) {
      const s = seg.trim();
      if (!s || skipTitleRe.test(s)) continue;
      if (looksLikeLocationToken(s)) continue;
      if (/^\d+\s*岁$|^[男女]$|^\d+年(工作)?经验$/.test(s)) continue;

      if (!fullName) {
        const collapsed = collapseSpacedCjk(s);
        const isZhName = /^[\u4e00-\u9fa5]{2,4}$/.test(collapsed) && !ROLE_KEYWORDS_RE.test(collapsed);
        const isEnName =
          /^[A-Z][a-zA-Z'.-]+(?:\s+[A-Z][a-zA-Z'.-]+){1,3}$/.test(s) &&
          !ROLE_KEYWORDS_RE.test(s);
        const isAllCapsEnName =
          /^[A-Z]{2,}(?:\s+[A-Z]{2,}){1,2}$/.test(s) && !ROLE_KEYWORDS_RE.test(s);

        if (isZhName) {
          fullName = collapsed;
          continue;
        }
        if (isEnName || isAllCapsEnName) {
          fullName = isAllCapsEnName
            ? s
                .toLowerCase()
                .replace(/\b\w/g, (ch) => ch.toUpperCase())
            : s;
          continue;
        }
      }

      if (!jobTitle && (ROLE_KEYWORDS_RE.test(s) || (fullName && s.length <= 42))) {
        if (!/@|\d{4,}/.test(s)) {
          jobTitle = s;
        }
      }
    }

    if (fullName && jobTitle) break;
  }

  if (!fullName) {
    fullName = extractNameFromFileName(fileName);
  }

  return {
    fullName,
    jobTitle,
    email,
    phone,
    location,
    website,
    github,
    linkedin,
  };
}

function assignCompanyRoleLocation(parts: string[]): {
  company: string;
  role: string;
  location: string;
} {
  let company = '';
  let role = '';
  let location = '';
  const remaining: string[] = [];

  for (const rawPart of parts) {
    const p = rawPart.trim();
    if (!p) continue;

    if (!location && looksLikeLocationToken(p)) {
      location = p;
    } else if (!company && COMPANY_KEYWORDS_RE.test(p) && !ROLE_KEYWORDS_RE.test(p)) {
      company = p;
    } else if (!role && ROLE_KEYWORDS_RE.test(p) && !COMPANY_KEYWORDS_RE.test(p)) {
      role = p;
    } else {
      remaining.push(p);
    }
  }

  for (const p of remaining) {
    if (!company && COMPANY_KEYWORDS_RE.test(p)) {
      company = p;
    } else if (!role && ROLE_KEYWORDS_RE.test(p)) {
      role = p;
    } else if (!company) {
      company = p;
    } else if (!role) {
      role = p;
    } else if (!location && p.length <= 16) {
      location = p;
    }
  }

  return { company, role, location };
}

function parseExperienceSection(
  lines: string[],
  preferChinese: boolean
): ExperienceItem[] {
  const items: ExperienceItem[] = [];
  let current: ExperienceItem | null = null;
  let pendingHeaderLine: string | null = null;

  const pushCurrent = () => {
    if (!current) return;
    if (
      current.company ||
      current.role ||
      current.highlights.length > 0
    ) {
      items.push(current);
    }
    current = null;
  };

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i].trim();
    if (!rawLine) continue;

    const bullet = isBulletLine(rawLine);
    const dateInfo = !bullet ? extractDateRange(rawLine, preferChinese) : null;

    if (dateInfo) {
      const parts = splitHeaderSegments(dateInfo.remainder);
      const parsed = assignCompanyRoleLocation(parts);

      // Check if previous short non-bullet line was actually the first line of this entry
      // e.g. Line 1: "Stripe, Inc. | San Francisco, CA"
      //      Line 2: "Staff Frontend Engineer | Jun 2021 - Present"
      if (pendingHeaderLine) {
        const prevParts = splitHeaderSegments(pendingHeaderLine);
        const prevParsed = assignCompanyRoleLocation(prevParts);
        pendingHeaderLine = null;
        pushCurrent();
        current = {
          id: makeId('exp'),
          company: parsed.company || prevParsed.company || '',
          role: parsed.role || prevParsed.role || '',
          location: parsed.location || prevParsed.location || '',
          startDate: dateInfo.startDate,
          endDate: dateInfo.endDate,
          current: dateInfo.current,
          highlights: [],
        };
        // If both lines only filled company (neither matched role keywords), make first company and second role
        if (!current.role && prevParsed.company && parsed.company && prevParsed.company !== parsed.company) {
          current.company = prevParsed.company;
          current.role = parsed.company;
        }
        continue;
      }

      // If current item exists with NO highlights and NO dates yet, merge into it
      if (
        current &&
        current.highlights.length === 0 &&
        !current.startDate &&
        !current.endDate
      ) {
        current.startDate = dateInfo.startDate;
        current.endDate = dateInfo.endDate;
        current.current = dateInfo.current;
        if (!current.company && parsed.company) current.company = parsed.company;
        else if (!current.role && parsed.role) current.role = parsed.role;
        else if (!current.role && parsed.company) current.role = parsed.company;
        if (!current.location && parsed.location) current.location = parsed.location;
        continue;
      }

      pushCurrent();
      current = {
        id: makeId('exp'),
        company: parsed.company,
        role: parsed.role,
        location: parsed.location,
        startDate: dateInfo.startDate,
        endDate: dateInfo.endDate,
        current: dateInfo.current,
        highlights: [],
      };
      continue;
    }

    if (bullet) {
      if (pendingHeaderLine) {
        const prevParsed = assignCompanyRoleLocation(splitHeaderSegments(pendingHeaderLine));
        pendingHeaderLine = null;
        pushCurrent();
        current = {
          id: makeId('exp'),
          company: prevParsed.company,
          role: prevParsed.role,
          location: prevParsed.location,
          startDate: '',
          endDate: '',
          current: false,
          highlights: [],
        };
      }
      if (!current) {
        current = {
          id: makeId('exp'),
          company: '',
          role: '',
          location: '',
          startDate: '',
          endDate: '',
          current: false,
          highlights: [],
        };
      }
      const cleaned = stripBullet(rawLine);
      if (cleaned) current.highlights.push(cleaned);
      continue;
    }

    // Non-bullet, non-date line
    const nextLine = lines[i + 1]?.trim() ?? '';
    const nextHasDate = nextLine ? Boolean(extractDateRange(nextLine, preferChinese)) : false;
    const isShortHeaderLike =
      rawLine.length <= 55 && !/[。.;；]$/.test(rawLine);

    // If next line has a date and this line looks like a company/role header, buffer it for the next entry
    if (
      nextHasDate &&
      isShortHeaderLike &&
      (!current || current.highlights.length > 0 || (current.company && current.role))
    ) {
      pendingHeaderLine = rawLine;
      continue;
    }

    // If current entry has no highlights yet and is missing role or company, fill from this subtitle line
    if (
      current &&
      current.highlights.length === 0 &&
      isShortHeaderLike &&
      (!current.role || !current.company)
    ) {
      const subParts = splitHeaderSegments(rawLine);
      const subParsed = assignCompanyRoleLocation(subParts);
      if (!current.location && subParsed.location) {
        current.location = subParsed.location;
      }
      if (!current.role) {
        current.role = subParsed.role || subParsed.company || rawLine;
      } else if (!current.company) {
        current.company = subParsed.company || subParsed.role || rawLine;
      }
      continue;
    }

    // Otherwise, if this line looks like a brand-new company header (no dates in entire section)
    if (
      isShortHeaderLike &&
      (COMPANY_KEYWORDS_RE.test(rawLine) || rawLine.includes('|') || rawLine.includes('｜')) &&
      (!current || current.highlights.length > 0)
    ) {
      pushCurrent();
      const parsed = assignCompanyRoleLocation(splitHeaderSegments(rawLine));
      current = {
        id: makeId('exp'),
        company: parsed.company,
        role: parsed.role,
        location: parsed.location,
        startDate: '',
        endDate: '',
        current: false,
        highlights: [],
      };
      continue;
    }

    // Treat as highlight or continuation of previous highlight
    if (!current) {
      current = {
        id: makeId('exp'),
        company: '',
        role: '',
        location: '',
        startDate: '',
        endDate: '',
        current: false,
        highlights: [],
      };
    }
    current.highlights.push(rawLine);
  }

  if (pendingHeaderLine) {
    const prevParsed = assignCompanyRoleLocation(splitHeaderSegments(pendingHeaderLine));
    pushCurrent();
    current = {
      id: makeId('exp'),
      company: prevParsed.company,
      role: prevParsed.role,
      location: prevParsed.location,
      startDate: '',
      endDate: '',
      current: false,
      highlights: [],
    };
  }

  pushCurrent();
  return items;
}

function splitSkillTokens(raw: string): string[] {
  return raw
    .split(/[,，、;；|｜•·]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && s.length <= 45);
}

function parseProjectsSection(
  lines: string[],
  preferChinese: boolean
): ProjectItem[] {
  const items: ProjectItem[] = [];
  let current: ProjectItem | null = null;

  const pushCurrent = () => {
    if (!current) return;
    if (current.name || current.highlights.length > 0) {
      items.push(current);
    }
    current = null;
  };

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i].trim();
    if (!rawLine) continue;

    // Check explicit Tech Stack line
    const techMatch = rawLine.match(
      /^(?:[-*•●▪]\s*)?(?:技术栈|核心技术|使用技术|关键词|Tech\s*Stack|Technologies|Stack|Tools)\s*[:：]\s*(.+)$/i
    );
    if (techMatch && current) {
      const tokens = splitSkillTokens(techMatch[1]);
      for (const t of tokens) {
        if (!current.techStack.includes(t)) {
          current.techStack.push(t);
        }
      }
      continue;
    }

    // Check explicit Link line
    const linkMatch = rawLine.match(
      /^(?:[-*•●▪]\s*)?(?:项目链接|开源地址|仓库地址|链接|Link|Repo|GitHub|Demo|URL)\s*[:：]\s*(\S+)/i
    );
    if (linkMatch && current) {
      current.link = linkMatch[1].trim();
      continue;
    }

    const bullet = isBulletLine(rawLine);
    const dateInfo = !bullet ? extractDateRange(rawLine, preferChinese) : null;

    if (dateInfo) {
      pushCurrent();
      let remainder = dateInfo.remainder;
      let link = '';
      const inlineLink = remainder.match(
        /(?:https?:\/\/[^\s|｜]+|(?:github\.com|gitlab\.com)\/[^\s|｜]+)/i
      );
      if (inlineLink) {
        link = inlineLink[0];
        remainder = remainder.replace(inlineLink[0], '').trim();
      }

      const parts = splitHeaderSegments(remainder);
      let name = parts[0] || '';
      let role = '';
      for (let pIdx = 1; pIdx < parts.length; pIdx++) {
        if (!role && ROLE_KEYWORDS_RE.test(parts[pIdx])) {
          role = parts[pIdx];
        } else if (!role && parts.length === 2) {
          role = parts[pIdx];
        } else {
          name = name ? `${name} — ${parts[pIdx]}` : parts[pIdx];
        }
      }

      current = {
        id: makeId('proj'),
        name,
        role,
        link: link || undefined,
        startDate: dateInfo.startDate,
        endDate: dateInfo.endDate,
        techStack: [],
        highlights: [],
      };
      continue;
    }

    if (bullet) {
      if (!current) {
        current = {
          id: makeId('proj'),
          name: preferChinese ? '核心项目' : 'Key Project',
          role: '',
          startDate: '',
          endDate: '',
          techStack: [],
          highlights: [],
        };
      }
      const cleaned = stripBullet(rawLine);
      if (cleaned) current.highlights.push(cleaned);
      continue;
    }

    // Non-bullet, non-date line
    const isShortHeaderLike = rawLine.length <= 58 && !/[。.;；]$/.test(rawLine);

    if (current && current.highlights.length === 0 && isShortHeaderLike && !current.role) {
      const linkOnly = rawLine.match(
        /^(?:https?:\/\/\S+|(?:github\.com|gitlab\.com)\/\S+)$/i
      );
      if (linkOnly) {
        current.link = linkOnly[0];
        continue;
      }
      if (ROLE_KEYWORDS_RE.test(rawLine) || rawLine.length <= 28) {
        current.role = rawLine;
        continue;
      }
    }

    // New project header without date
    const nextLine = lines[i + 1]?.trim() ?? '';
    const followedByDetails =
      isBulletLine(nextLine) ||
      /^(?:技术栈|Tech\s*Stack|项目描述|项目背景|核心职责)/i.test(nextLine);

    if (isShortHeaderLike && (!current || (current.highlights.length > 0 && followedByDetails))) {
      pushCurrent();
      const parts = splitHeaderSegments(rawLine.replace(/^项目[一二三四五\d]+[：:.\s]*/, ''));
      current = {
        id: makeId('proj'),
        name: parts[0] || rawLine,
        role: parts[1] || '',
        startDate: '',
        endDate: '',
        techStack: [],
        highlights: [],
      };
      continue;
    }

    if (!current) {
      current = {
        id: makeId('proj'),
        name: rawLine.length <= 40 ? rawLine : preferChinese ? '核心项目' : 'Key Project',
        role: '',
        startDate: '',
        endDate: '',
        techStack: [],
        highlights: rawLine.length > 40 ? [rawLine] : [],
      };
    } else {
      current.highlights.push(rawLine);
    }
  }

  pushCurrent();
  return items;
}

function extractEducationFields(text: string): {
  school: string;
  degree: string;
  major: string;
  location: string;
  gpa: string;
} {
  let working = text;
  let gpa = '';

  const gpaMatch = working.match(
    /(?:GPA|绩点)\s*[:：]?\s*([0-9.]+(?:\s*\/\s*[0-9.]+)?(?:\s*[（(][^）)]+[）)])?)/i
  );
  if (gpaMatch) {
    gpa = gpaMatch[1].trim();
    working = working.replace(gpaMatch[0], ' ').trim();
  }

  let degree = '';
  for (const dp of DEGREE_PATTERNS) {
    const dm = working.match(dp.re);
    if (dm) {
      degree = dm[1].trim();
      working = working.replace(dm[0], ' | ').trim();
      break;
    }
  }

  const parts = splitHeaderSegments(working);
  let school = '';
  let major = '';
  let location = '';

  for (const rawPart of parts) {
    const p = rawPart
      .replace(/^(?:in|of|专业[:：]?)\s+/i, '')
      .replace(/[,，]+$/, '')
      .trim();
    if (!p) continue;
    if (!school && SCHOOL_KEYWORDS_RE.test(p)) {
      school = p;
    } else if (!location && looksLikeLocationToken(p)) {
      location = p;
    } else if (!degree && !school && !major && parts.length === 1) {
      school = p;
    } else if (!major) {
      major = p;
    } else if (!school) {
      school = p;
    }
  }

  return { school, degree, major, location, gpa };
}

function parseEducationSection(
  lines: string[],
  preferChinese: boolean
): EducationItem[] {
  const items: EducationItem[] = [];
  let current: EducationItem | null = null;

  const pushCurrent = () => {
    if (!current) return;
    if (current.school || current.major || current.degree) {
      items.push(current);
    }
    current = null;
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;

    const bullet = isBulletLine(line);
    const dateInfo = !bullet ? extractDateRange(line, preferChinese) : null;
    const hasSchool = !bullet && SCHOOL_KEYWORDS_RE.test(line);

    if (dateInfo || (hasSchool && (!current || current.school))) {
      // If current exists with a school but no date, and this line has date + degree/major (not a new school), merge!
      if (dateInfo && !hasSchool && current && current.school && !current.startDate) {
        current.startDate = dateInfo.startDate;
        current.endDate = dateInfo.endDate;
        const fields = extractEducationFields(dateInfo.remainder);
        if (!current.degree && fields.degree) current.degree = fields.degree;
        if (!current.major && fields.major) current.major = fields.major;
        if (!current.location && fields.location) current.location = fields.location;
        if (!current.gpa && fields.gpa) current.gpa = fields.gpa;
        continue;
      }

      pushCurrent();
      const targetText = dateInfo ? dateInfo.remainder : line;
      const fields = extractEducationFields(targetText);
      current = {
        id: makeId('edu'),
        school: fields.school,
        degree: fields.degree,
        major: fields.major,
        location: fields.location,
        startDate: dateInfo?.startDate ?? '',
        endDate: dateInfo?.endDate ?? '',
        gpa: fields.gpa || undefined,
        highlights: [],
      };
      continue;
    }

    if (!current) {
      const fields = extractEducationFields(stripBullet(line));
      if (fields.school || fields.degree || fields.major) {
        current = {
          id: makeId('edu'),
          school: fields.school,
          degree: fields.degree,
          major: fields.major,
          location: fields.location,
          startDate: '',
          endDate: '',
          gpa: fields.gpa || undefined,
          highlights: [],
        };
      }
      continue;
    }

    // Check if this line carries GPA / degree / major for current education entry
    const cleaned = stripBullet(line);
    const gpaOnlyMatch = cleaned.match(
      /^(?:GPA|绩点)\s*[:：]?\s*([0-9.]+(?:\s*\/\s*[0-9.]+)?(?:\s*[（(][^）)]+[）)])?)$/i
    );
    if (gpaOnlyMatch) {
      current.gpa = gpaOnlyMatch[1].trim();
      continue;
    }

    if (!bullet && (!current.degree || !current.major) && cleaned.length <= 60) {
      const fields = extractEducationFields(cleaned);
      if (fields.degree || fields.major || fields.gpa) {
        if (!current.degree && fields.degree) current.degree = fields.degree;
        if (!current.major && fields.major) current.major = fields.major;
        if (!current.location && fields.location) current.location = fields.location;
        if (!current.gpa && fields.gpa) current.gpa = fields.gpa;
        if (!current.school && fields.school) current.school = fields.school;
        continue;
      }
    }

    if (cleaned) {
      current.highlights.push(cleaned);
    }
  }

  pushCurrent();
  return items;
}

function parseSkillsSection(
  lines: string[],
  preferChinese: boolean
): SkillGroup[] {
  const groups: SkillGroup[] = [];
  const flatItems: string[] = [];

  const addOrMergeGroup = (category: string, newItems: string[]) => {
    const cleanItems = newItems
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    if (cleanItems.length === 0) return;

    const existing = groups.find(
      (g) => g.category.toLowerCase() === category.toLowerCase()
    );
    if (existing) {
      for (const item of cleanItems) {
        if (!existing.items.includes(item)) {
          existing.items.push(item);
        }
      }
    } else {
      groups.push({
        id: makeId('skill'),
        category,
        items: Array.from(new Set(cleanItems)),
      });
    }
  };

  for (const raw of lines) {
    const line = stripBullet(raw.trim());
    if (!line) continue;

    // Categorized pattern: "核心前端：React, TypeScript, Next.js"
    const catMatch = line.match(/^([^:：]{2,22})[:：]\s*(.+)$/);
    if (catMatch) {
      const category = catMatch[1].trim();
      const rest = catMatch[2].trim();
      const items = splitSkillTokens(rest);
      if (items.length > 0) {
        addOrMergeGroup(category, items);
        continue;
      }
    }

    // Flat comma/delimiter list vs prose sentence
    const tokens = splitSkillTokens(line);
    if (tokens.length >= 2) {
      for (const t of tokens) {
        if (!flatItems.includes(t)) flatItems.push(t);
      }
    } else if (line.length <= 45) {
      if (!flatItems.includes(line)) flatItems.push(line);
    } else {
      // Long Chinese prose skill line like "熟练掌握 React / TypeScript 前端生态，熟悉 Vite 构建优化"
      const clauses = line
        .split(/[；;。]+/)
        .map((c) => c.trim())
        .filter(Boolean);
      for (const c of clauses) {
        if (!flatItems.includes(c)) flatItems.push(c);
      }
    }
  }

  if (flatItems.length > 0) {
    addOrMergeGroup(preferChinese ? '专业技能' : 'Technical Skills', flatItems);
  }

  return groups;
}

function parseCertificationsSection(
  lines: string[],
  preferChinese: boolean
): CertificationItem[] {
  const items: CertificationItem[] = [];

  for (const raw of lines) {
    const line = stripBullet(raw.trim());
    if (!line) continue;

    let working = line;
    let date = '';
    const dateMatch = extractSingleDate(working, preferChinese);
    if (dateMatch) {
      date = dateMatch.date;
      working = dateMatch.remainder;
    }

    let credentialId: string | undefined;
    const credMatch = working.match(/(?:编号|ID|Credential(?:\s*ID)?)\s*[:：]?\s*([A-Za-z0-9-]{4,})/i);
    if (credMatch) {
      credentialId = credMatch[1].trim();
      working = working.replace(credMatch[0], '').trim();
    }

    const parts = splitHeaderSegments(working);
    const name = parts[0] || working;
    const issuer = parts[1] || '';

    if (name) {
      items.push({
        id: makeId('cert'),
        name,
        issuer,
        date,
        credentialId,
      });
    }
  }

  return items;
}

function parseLanguagesSection(lines: string[]): LanguageItem[] {
  const items: LanguageItem[] = [];

  for (const raw of lines) {
    const cleaned = stripBullet(raw.trim());
    if (!cleaned) continue;

    const segments = cleaned
      .split(/[;；]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    for (const seg of segments) {
      const colonMatch = seg.match(/^([^:：\-—–|｜]{1,20})\s*[:：\-—–|｜]\s*(.+)$/);
      if (colonMatch) {
        items.push({
          id: makeId('lang'),
          language: colonMatch[1].trim(),
          proficiency: colonMatch[2].trim(),
        });
        continue;
      }

      const parenMatch = seg.match(/^([^（(]{1,20})\s*[（(]([^）)]+)[）)]$/);
      if (parenMatch) {
        items.push({
          id: makeId('lang'),
          language: parenMatch[1].trim(),
          proficiency: parenMatch[2].trim(),
        });
        continue;
      }

      items.push({
        id: makeId('lang'),
        language: seg,
        proficiency: '',
      });
    }
  }

  return items;
}

function createCleanResumeBase(name: string): ResumeData {
  const base = createEmptyResume(name);
  base.personalInfo = {
    fullName: '',
    jobTitle: '',
    email: '',
    phone: '',
    location: '',
    website: '',
    github: '',
    linkedin: '',
  };
  return base;
}

function computeConfidenceAndWarnings(
  resume: ResumeData,
  rawTextLength: number
): { confidence: number; detectedSections: string[]; warnings: string[] } {
  const warnings: string[] = [];
  const detectedSections: string[] = [];
  let score = 0;

  const p = resume.personalInfo;
  if (p.fullName || p.email || p.phone || p.jobTitle) {
    detectedSections.push('个人信息');
  }

  if (p.fullName) {
    score += 15;
  } else {
    warnings.push('未能自动识别到姓名，请在导入后手动补充。');
  }

  if (p.email) score += 5;
  if (p.phone) score += 5;
  if (!p.email && !p.phone) {
    warnings.push('未能识别到邮箱或手机号，请检查联系方式是否完整。');
  }

  if (p.jobTitle || p.location) score += 5;

  if (resume.summary.trim()) {
    score += 10;
    detectedSections.push(SECTION_LABELS.summary);
  }

  if (resume.experience.length > 0) {
    score += 20;
    if (resume.experience.some((e) => e.highlights.length > 0)) {
      score += 5;
    }
    detectedSections.push(SECTION_LABELS.experience);
  } else {
    warnings.push('未检测到明确的工作/实习经历模块，请核对原文排版或尝试「AI 深度解析」。');
  }

  if (resume.projects.length > 0) {
    score += 10;
    detectedSections.push(SECTION_LABELS.projects);
  }

  if (resume.education.length > 0) {
    score += 15;
    detectedSections.push(SECTION_LABELS.education);
  } else {
    warnings.push('未检测到教育背景信息，请确认是否需要手动补充。');
  }

  if (resume.skills.length > 0) {
    score += 10;
    detectedSections.push(SECTION_LABELS.skills);
  }

  if (resume.certifications.length > 0) {
    score += 3;
    detectedSections.push(SECTION_LABELS.certifications);
  }

  if (resume.languages.length > 0) {
    score += 2;
    detectedSections.push(SECTION_LABELS.languages);
  }

  if (rawTextLength < 30) {
    score = Math.min(score, 15);
    warnings.unshift('提取到的有效文字过少，可能是扫描件或复杂排版，建议使用「AI 深度解析」或手动粘贴文本。');
  }

  return {
    confidence: Math.max(0, Math.min(100, score)),
    detectedSections,
    warnings,
  };
}

export function parseResumeFromText(
  rawText: string,
  fileName?: string
): ParseResumeResult {
  const normalized = normalizeText(rawText);
  const zhCount = (normalized.match(/[\u4e00-\u9fa5]/g) ?? []).length;
  const preferChinese = zhCount >= 10 || zhCount >= normalized.length * 0.08;

  const lines = normalized ? normalized.split('\n') : [];

  const headerLines: string[] = [];
  const sections: Record<BuiltInSectionKey, string[]> = {
    summary: [],
    experience: [],
    projects: [],
    education: [],
    skills: [],
    certifications: [],
    languages: [],
  };

  let activeSection: BuiltInSectionKey | null = null;

  for (const line of lines) {
    const headerMatch = matchSectionHeader(line, activeSection);
    if (headerMatch) {
      activeSection = headerMatch.key;
      if (headerMatch.inlineContent) {
        sections[activeSection].push(headerMatch.inlineContent);
      }
      continue;
    }

    if (activeSection === null) {
      headerLines.push(line);
    } else {
      sections[activeSection].push(line);
    }
  }

  const personalInfo = extractPersonalInfo(headerLines, normalized, fileName);
  const summary = sections.summary
    .map((l) => stripBullet(l.trim()))
    .filter(Boolean)
    .join('\n');
  const experience = parseExperienceSection(sections.experience, preferChinese);
  const projects = parseProjectsSection(sections.projects, preferChinese);
  const education = parseEducationSection(sections.education, preferChinese);
  const skills = parseSkillsSection(sections.skills, preferChinese);
  const certifications = parseCertificationsSection(
    sections.certifications,
    preferChinese
  );
  const languages = parseLanguagesSection(sections.languages);

  if (!personalInfo.jobTitle && experience[0]?.role) {
    personalInfo.jobTitle = experience[0].role;
  }

  const defaultName =
    [personalInfo.fullName, personalInfo.jobTitle].filter(Boolean).join(' - ') ||
    (fileName ? fileName.replace(/\.[^.]+$/, '') : '') ||
    '导入的简历';

  const resume = createCleanResumeBase(defaultName);
  resume.personalInfo = personalInfo;
  resume.summary = summary;
  resume.experience = experience;
  resume.projects = projects;
  resume.education = education;
  resume.skills = skills;
  resume.certifications = certifications;
  resume.languages = languages;

  const { confidence, detectedSections, warnings } =
    computeConfidenceAndWarnings(resume, normalized.replace(/\s+/g, '').length);

  return {
    resume,
    confidence,
    detectedSections,
    warnings,
    usedAi: false,
  };
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((v) => (typeof v === 'string' ? v.trim() : ''))
    .filter(Boolean);
}

function extractJsonObject(text: string): Record<string, unknown> {
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/```\s*$/, '')
    .trim();

  try {
    const parsed = JSON.parse(cleaned) as unknown;
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  } catch {
    // Try extracting outermost {...}
  }

  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    const slice = cleaned.slice(firstBrace, lastBrace + 1);
    const parsed = JSON.parse(slice) as unknown;
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  }

  throw new Error('AI 返回内容不是有效的 JSON 结构');
}

function mergeAiJsonIntoResume(
  json: Record<string, unknown>,
  fileName?: string
): ResumeData {
  const rawPersonal =
    json.personalInfo && typeof json.personalInfo === 'object'
      ? (json.personalInfo as Record<string, unknown>)
      : {};

  const personalInfo: ResumeData['personalInfo'] = {
    fullName: asString(rawPersonal.fullName),
    jobTitle: asString(rawPersonal.jobTitle),
    email: asString(rawPersonal.email),
    phone: asString(rawPersonal.phone),
    location: asString(rawPersonal.location),
    website: asString(rawPersonal.website),
    github: asString(rawPersonal.github),
    linkedin: asString(rawPersonal.linkedin),
  };

  const experience: ExperienceItem[] = Array.isArray(json.experience)
    ? json.experience
        .filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object'))
        .map((x) => {
          const endDate = asString(x.endDate);
          return {
            id: makeId('exp'),
            company: asString(x.company),
            role: asString(x.role),
            location: asString(x.location),
            startDate: asString(x.startDate),
            endDate,
            current:
              typeof x.current === 'boolean'
                ? x.current
                : CURRENT_DATE_RE.test(endDate),
            highlights: asStringArray(x.highlights),
          };
        })
        .filter((e) => e.company || e.role || e.highlights.length > 0)
    : [];

  const projects: ProjectItem[] = Array.isArray(json.projects)
    ? json.projects
        .filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object'))
        .map((x) => ({
          id: makeId('proj'),
          name: asString(x.name),
          role: asString(x.role),
          link: asString(x.link) || undefined,
          startDate: asString(x.startDate),
          endDate: asString(x.endDate),
          techStack: asStringArray(x.techStack),
          highlights: asStringArray(x.highlights),
        }))
        .filter((p) => p.name || p.highlights.length > 0)
    : [];

  const education: EducationItem[] = Array.isArray(json.education)
    ? json.education
        .filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object'))
        .map((x) => ({
          id: makeId('edu'),
          school: asString(x.school),
          degree: asString(x.degree),
          major: asString(x.major),
          location: asString(x.location),
          startDate: asString(x.startDate),
          endDate: asString(x.endDate),
          gpa: asString(x.gpa) || undefined,
          highlights: asStringArray(x.highlights),
        }))
        .filter((ed) => ed.school || ed.major || ed.degree)
    : [];

  const skills: SkillGroup[] = Array.isArray(json.skills)
    ? json.skills
        .filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object'))
        .map((x) => ({
          id: makeId('skill'),
          category: asString(x.category) || '专业技能',
          items: asStringArray(x.items),
        }))
        .filter((s) => s.items.length > 0)
    : [];

  const certifications: CertificationItem[] = Array.isArray(json.certifications)
    ? json.certifications
        .filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object'))
        .map((x) => ({
          id: makeId('cert'),
          name: asString(x.name),
          issuer: asString(x.issuer),
          date: asString(x.date),
          credentialId: asString(x.credentialId) || undefined,
        }))
        .filter((c) => Boolean(c.name))
    : [];

  const languages: LanguageItem[] = Array.isArray(json.languages)
    ? json.languages
        .filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object'))
        .map((x) => ({
          id: makeId('lang'),
          language: asString(x.language),
          proficiency: asString(x.proficiency),
        }))
        .filter((l) => Boolean(l.language))
    : [];

  const resumeName =
    asString(json.name) ||
    [personalInfo.fullName, personalInfo.jobTitle].filter(Boolean).join(' - ') ||
    (fileName ? fileName.replace(/\.[^.]+$/, '') : '') ||
    'AI 解析简历';

  const resume = createCleanResumeBase(resumeName);
  resume.personalInfo = personalInfo;
  resume.summary = asString(json.summary);
  resume.experience = experience;
  resume.projects = projects;
  resume.education = education;
  resume.skills = skills;
  resume.certifications = certifications;
  resume.languages = languages;
  resume.sectionOrder = [...DEFAULT_SECTION_ORDER];
  resume.hiddenSections = [];

  return resume;
}

export async function parseResumeWithAi(
  rawText: string,
  options?: { fileName?: string; imageDataUrl?: string }
): Promise<ParseResumeResult> {
  const cfg = loadAiApiConfig();
  if (!isAiApiConfigured(cfg)) {
    throw new Error(
      '尚未配置 AI 接口密钥（API Key）。请先在「AI 智能润色」设置中填写 OpenAI 兼容的 Endpoint 与 API Key，或使用免费的本地智能解析。'
    );
  }

  const trimmedText = rawText.trim();
  const useVision = Boolean(options?.imageDataUrl && trimmedText.length < 300);

  if (!trimmedText && !options?.imageDataUrl) {
    throw new Error('没有可供 AI 解析的简历文本或图片内容。');
  }

  const systemPrompt =
    'You are an expert bilingual (Chinese & English) resume parser. Extract structured resume data strictly as valid JSON matching the requested schema. Do not include markdown fences or any explanatory text outside the JSON object.';

  const userInstructions = `请将以下简历内容完整解析为结构化 JSON，保留原文语言（中文简历保留中文，英文简历保留英文），不要编造原文中不存在的信息，缺失字段请留空字符串或空数组。

严格按以下 JSON Schema 输出：
{
  "name": "姓名 - 目标职位",
  "personalInfo": {
    "fullName": "",
    "jobTitle": "",
    "email": "",
    "phone": "",
    "location": "",
    "website": "",
    "github": "",
    "linkedin": ""
  },
  "summary": "",
  "experience": [
    {
      "company": "",
      "role": "",
      "location": "",
      "startDate": "",
      "endDate": "",
      "current": false,
      "highlights": [""]
    }
  ],
  "projects": [
    {
      "name": "",
      "role": "",
      "link": "",
      "startDate": "",
      "endDate": "",
      "techStack": [""],
      "highlights": [""]
    }
  ],
  "education": [
    {
      "school": "",
      "degree": "",
      "major": "",
      "location": "",
      "startDate": "",
      "endDate": "",
      "gpa": "",
      "highlights": [""]
    }
  ],
  "skills": [
    {
      "category": "",
      "items": [""]
    }
  ],
  "certifications": [
    {
      "name": "",
      "issuer": "",
      "date": "",
      "credentialId": ""
    }
  ],
  "languages": [
    {
      "language": "",
      "proficiency": ""
    }
  ]
}

简历原文：
${trimmedText || '（请直接从附带的简历图片中识别全部内容）'}`;

  const userContent = useVision && options?.imageDataUrl
    ? [
        { type: 'text', text: userInstructions },
        { type: 'image_url', image_url: { url: options.imageDataUrl } },
      ]
    : userInstructions;

  let response: Response;
  try {
    response = await fetch(cfg.endpoint.trim(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${cfg.apiKey.trim()}`,
      },
      body: JSON.stringify({
        model: cfg.model.trim() || 'gpt-4o-mini',
        temperature: 0.1,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userContent },
        ],
      }),
    });
  } catch (err) {
    const detail = err instanceof Error ? err.message : '网络连接失败';
    throw new Error(`AI 解析请求发送失败：${detail}。请检查网络或接口地址配置。`);
  }

  if (!response.ok) {
    throw new Error(
      `AI 解析接口返回错误（HTTP ${response.status}）。请检查 API Key、模型名称或接口额度。`
    );
  }

  let data: { choices?: Array<{ message?: { content?: string } }> };
  try {
    data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
  } catch {
    throw new Error('AI 接口响应无法解析为 JSON，请检查 Endpoint 是否为 OpenAI 兼容格式。');
  }

  const content = data.choices?.[0]?.message?.content?.trim() ?? '';
  if (!content) {
    throw new Error('AI 接口未返回有效内容，请稍后重试。');
  }

  let parsedJson: Record<string, unknown>;
  try {
    parsedJson = extractJsonObject(content);
  } catch {
    throw new Error('AI 返回的结构化数据格式异常，未能提取合法 JSON，建议重试或使用本地解析。');
  }

  const resume = mergeAiJsonIntoResume(parsedJson, options?.fileName);
  const effectiveLen = Math.max(trimmedText.length, useVision ? 500 : 0);
  const { confidence, detectedSections, warnings } =
    computeConfidenceAndWarnings(resume, effectiveLen);

  return {
    resume,
    confidence: Math.min(100, Math.max(confidence, detectedSections.length >= 3 ? 85 : confidence)),
    detectedSections,
    warnings,
    usedAi: true,
  };
}