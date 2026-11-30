import { CoverLetterData, ResumeData, SectionId, ThemeConfig } from '../types/resume';

export const DEFAULT_SECTION_ORDER: SectionId[] = [
  'summary',
  'experience',
  'projects',
  'education',
  'skills',
  'certifications',
  'languages',
];

export const DEFAULT_THEME: ThemeConfig = {
  templateId: 'modern',
  primaryColor: '#2563eb',
  fontFamily: 'sans',
  fontSize: 13,
  lineHeight: 1.5,
  pagePadding: 14,
  autoFitOnePage: false,
  anonymizeMode: false,
};

export const DEFAULT_COVER_LETTER: CoverLetterData = {
  targetRole: '高级前端工程师',
  companyName: '字节跳动',
  jdText: '',
  content: '',
  tone: 'professional',
};

export const SAMPLE_RESUMES: ResumeData[] = [
  {
    id: 'sample-frontend-arch',
    name: '高级前端工程师 - 林致远',
    updatedAt: '2026-11-30T10:00:00.000Z',
    personalInfo: {
      fullName: '林致远',
      jobTitle: '高级前端工程师 / 前端架构师',
      email: 'linzhiyuan.dev@example.com',
      phone: '138-0013-8000',
      location: '上海 · 浦东新区',
      website: 'https://linzhiyuan.dev',
      github: 'github.com/linzhiyuan-fe',
      linkedin: 'linkedin.com/in/linzhiyuan',
    },
    summary:
      '7年大型互联网前端研发与架构经验，深耕 React / TypeScript / Next.js 技术栈与前端工程化体系建设。主导过日活 400万+ SaaS 协同平台的性能治理与微前端重构，累计将核心页面 LCP 缩短 52%，研发构建效率提升 3.4 倍；具备 12 人前端团队管理与跨部门技术推进经验。',
    experience: [
      {
        id: 'exp-1',
        company: '星云智联科技有限公司',
        role: '资深前端架构师',
        location: '上海',
        startDate: '2022.06',
        endDate: '至今',
        current: true,
        highlights: [
          '主导企业级低代码协同平台前端架构升级，引入基于 Module Federation 的微前端方案，支持 6 条业务线独立开发与灰度发布，上线故障率下降 68%。',
          '构建全链路性能监控与优化体系，通过路由分片、RSC 流式渲染及虚拟列表改造，将首屏 LCP 从 3.8s 降至 1.8s（降幅 52.6%），用户次日留存提升 9.4%。',
          '设计并落地内部 Design System 组件库（React 19 + Tailwind CSS + Radix），覆盖 58 个高复用组件与 100% 单元测试覆盖，减少业务重复开发工时约 40%。',
          '推动 Vite + Turborepo Monorepo 工程化改造，将 CI 全量构建时间由 14 分钟压缩至 3.8 分钟，团队日均部署频次提升 2.5 倍。',
        ],
      },
      {
        id: 'exp-2',
        company: '腾讯科技（上海）有限公司',
        role: '高级前端开发工程师',
        location: '上海',
        startDate: '2019.07',
        endDate: '2022.05',
        current: false,
        highlights: [
          '负责云端文档在线编辑与多人实时协作模块核心研发，基于 CRDT 算法实现毫秒级冲突合并，支持单文档 200 人同时在线编辑且帧率稳定在 58fps 以上。',
          '重构富文本渲染引擎，通过 Canvas 离屏渲染与增量 Diff 策略，降低大文档（10万字+）内存占用 45%，滚动卡顿率下降 82%。',
          '建立前端自动化 E2E 回归体系（Playwright），拦截线上 P0/P1 级兼容性缺陷 30+ 起，核心流程回归成本从 2 人日降至 25 分钟。',
        ],
      },
    ],
    projects: [
      {
        id: 'proj-1',
        name: 'NebulaFlow — 可视化 AI 工作流编排引擎',
        role: '核心架构师 & 开源维护者',
        link: 'github.com/linzhiyuan-fe/nebulaflow',
        startDate: '2024.01',
        endDate: '至今',
        techStack: ['React 19', 'TypeScript', 'WebGL', 'Zustand', 'Tailwind CSS'],
        highlights: [
          '自研基于 QuadTree 空间索引的无限画布引擎，支持 5,000+ 节点流畅缩放与拖拽，GitHub Star 数突破 3,200+。',
          '设计声明式节点 Schema 与流式调试面板，将企业客户搭建 AI Agent 工作流的平均耗时从 3 天缩短至 2 小时。',
        ],
      },
      {
        id: 'proj-2',
        name: 'PulseAPM — 轻量级前端全链路可观测 SDK',
        role: '项目负责人',
        startDate: '2023.03',
        endDate: '2023.11',
        techStack: ['TypeScript', 'Web Vitals', 'ClickHouse', 'Rollup'],
        highlights: [
          '压缩后 SDK 体积仅 6.8KB（gzip），自动采集 Core Web Vitals、JS 异常 SourceMap 还原与长任务卡顿堆栈。',
          '接入公司 18 个核心 Web 应用，日均处理 1.2 亿条上报日志，帮助定位并解决 40+ 个隐蔽性能瓶颈。',
        ],
      },
    ],
    education: [
      {
        id: 'edu-1',
        school: '华东师范大学',
        degree: '硕士',
        major: '软件工程',
        location: '上海',
        startDate: '2016.09',
        endDate: '2019.06',
        gpa: '3.82 / 4.0（专业前 5%）',
        highlights: ['国家奖学金获得者；发表 CCF-B 类软件工程会议论文 1 篇'],
      },
      {
        id: 'edu-2',
        school: '武汉大学',
        degree: '本科',
        major: '计算机科学与技术',
        location: '武汉',
        startDate: '2012.09',
        endDate: '2016.06',
        gpa: '3.75 / 4.0',
        highlights: ['ACM-ICPC 亚洲区域赛银奖'],
      },
    ],
    skills: [
      {
        id: 'skill-1',
        category: '核心前端',
        items: ['React 18/19', 'TypeScript', 'Next.js', 'Vue 3', 'HTML5 / CSS3', 'Tailwind CSS'],
      },
      {
        id: 'skill-2',
        category: '工程化与性能',
        items: ['Vite', 'Webpack', 'Turborepo', 'Module Federation', 'Playwright', 'Web Vitals'],
      },
      {
        id: 'skill-3',
        category: '图形与后端',
        items: ['Canvas / WebGL', 'Node.js', 'GraphQL', 'Docker', 'CI/CD'],
      },
    ],
    certifications: [
      {
        id: 'cert-1',
        name: 'AWS Certified Solutions Architect – Associate',
        issuer: 'Amazon Web Services',
        date: '2024.04',
      },
      {
        id: 'cert-2',
        name: '软件设计师（中级职称）',
        issuer: '全国计算机技术与软件专业技术资格考试',
        date: '2020.11',
      },
    ],
    languages: [
      { id: 'lang-1', language: '中文（普通话）', proficiency: '母语' },
      { id: 'lang-2', language: '英语', proficiency: '流利（CET-6 618分 / 技术文档与跨国会议无障碍）' },
    ],
    customSections: [],
    sectionOrder: [...DEFAULT_SECTION_ORDER],
    hiddenSections: [],
  },
  {
    id: 'sample-ai-pm',
    name: '高级AI产品经理 - 苏清晏',
    updatedAt: '2026-11-29T15:30:00.000Z',
    personalInfo: {
      fullName: '苏清晏',
      jobTitle: '高级 AI 产品经理 / B端增长负责人',
      email: 'suqingyan.pm@example.com',
      phone: '139-1024-5678',
      location: '北京 · 海淀区',
      website: 'https://suqingyan.pm',
      linkedin: 'linkedin.com/in/suqingyan',
    },
    summary:
      '6年 B2B SaaS 与生成式 AI 产品从 0 到 1 商业化经验，主导过年 ARR 破 4,500 万元的智能客服与知识库 Copilot 产品线。擅长通过数据漏斗与用户访谈定位核心痛点，具备大模型 Prompt 工程、RAG 评测指标设计及跨 30+ 产研团队高效协同能力。',
    experience: [
      {
        id: 'pm-exp-1',
        company: '智谱云海信息技术有限公司',
        role: '高级 AI 产品经理（产品线负责人）',
        location: '北京',
        startDate: '2023.03',
        endDate: '至今',
        current: true,
        highlights: [
          '从 0 到 1 打造企业级 RAG 智能知识库助手，通过混合检索与引用溯源交互重构，将回答准确率从 64% 提升至 91%，推动 120+ 中大型客户付费签约，年新增 ARR 2,800 万元。',
          '重构 SaaS 免费试用转化漏斗（PLG），上线“3分钟导入企业文档生成专属助手”引导流，使注册到首次价值体验（Aha Moment）转化率由 18% 跃升至 41%，付费转化率提升 2.3 倍。',
          '制定 AI 输出质量自动化评测体系（覆盖幻觉率、首字延迟 TTFT 与人工采纳率），协同算法团队将单次推理成本降低 38%。',
        ],
      },
      {
        id: 'pm-exp-2',
        company: '字节跳动（飞书事业部）',
        role: '产品经理',
        location: '北京',
        startDate: '2020.07',
        endDate: '2023.02',
        current: false,
        highlights: [
          '负责飞书多维表格自动化工作流模块产品规划，上线跨系统 Webhook 与 AI 字段自动提取能力，月活跃企业数增长 145%，客户 NPS 提升 16 分。',
          '主导 50+ 头部客户深度调研与需求抽象，沉淀标准化行业模板 24 套，使新客户首周留存率提升 19.5%。',
        ],
      },
    ],
    projects: [
      {
        id: 'pm-proj-1',
        name: '企业智能销售 Copilot 商业化落地',
        role: '主责产品经理',
        startDate: '2024.02',
        endDate: '2024.10',
        techStack: ['RAG', 'Agent 工作流', 'CRM 集成', 'AB 测试'],
        highlights: [
          '整合通话实时转写、异议话术推荐与 CRM 自动填单功能，销售人员单日跟进线索效率提升 60%，成单周期平均缩短 5.5 天。',
        ],
      },
    ],
    education: [
      {
        id: 'pm-edu-1',
        school: '中国人民大学',
        degree: '本科',
        major: '信息管理与信息系统',
        location: '北京',
        startDate: '2016.09',
        endDate: '2020.06',
        gpa: '3.78 / 4.0',
        highlights: ['校级优秀毕业生；互联网+大学生创新创业大赛北京市一等奖'],
      },
    ],
    skills: [
      {
        id: 'pm-skill-1',
        category: 'AI 与产品能力',
        items: ['LLM 产品设计', 'RAG 架构评估', 'Prompt Engineering', 'PLG 增长策略', 'B2B 商业化定价'],
      },
      {
        id: 'pm-skill-2',
        category: '工具与数据分析',
        items: ['SQL', 'Python 数据分析', 'Figma', 'Mixpanel', 'Jira / Linear'],
      },
    ],
    certifications: [
      {
        id: 'pm-cert-1',
        name: 'NPDP 产品经理国际资格认证',
        issuer: 'PDMA',
        date: '2022.08',
      },
    ],
    languages: [
      { id: 'pm-lang-1', language: '中文', proficiency: '母语' },
      { id: 'pm-lang-2', language: '英语', proficiency: '流利（IELTS 7.5，可作为工作语言）' },
    ],
    customSections: [],
    sectionOrder: [...DEFAULT_SECTION_ORDER],
    hiddenSections: [],
  },
];

export function createEmptyResume(name = '未命名简历'): ResumeData {
  const now = new Date().toISOString();
  const id = `resume-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  return {
    id,
    name,
    updatedAt: now,
    personalInfo: {
      fullName: '张明远',
      jobTitle: '目标职位',
      email: 'name@example.com',
      phone: '138-0000-0000',
      location: '北京',
      website: '',
      github: '',
      linkedin: '',
    },
    summary: '',
    experience: [],
    education: [],
    projects: [],
    skills: [],
    certifications: [],
    languages: [],
    customSections: [],
    sectionOrder: [...DEFAULT_SECTION_ORDER],
    hiddenSections: [],
  };
}