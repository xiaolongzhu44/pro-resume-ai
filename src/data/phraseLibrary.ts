export type PhraseRoleId =
  | 'frontend'
  | 'backend'
  | 'product'
  | 'data'
  | 'operations';

export interface PhraseTemplate {
  id: string;
  role: PhraseRoleId;
  category: string;
  text: string;
  tags: string[];
}

export interface PhraseRoleMeta {
  id: PhraseRoleId;
  label: string;
}

export const PHRASE_ROLES: PhraseRoleMeta[] = [
  { id: 'frontend', label: '前端开发' },
  { id: 'backend', label: '后端开发' },
  { id: 'product', label: '产品经理' },
  { id: 'data', label: '数据分析' },
  { id: 'operations', label: '运营 / 增长' },
];

export const PHRASE_LIBRARY: PhraseTemplate[] = [
  // Frontend
  {
    id: 'fe-1',
    role: 'frontend',
    category: '性能治理',
    text: '构建全链路性能监控与优化体系，通过路由分片、资源预加载及虚拟列表改造，将核心页面 LCP 从 [3.8s] 降至 [1.6s]（降幅 [58%]），用户次日留存提升 [X%]。',
    tags: ['LCP', '性能优化', '虚拟列表'],
  },
  {
    id: 'fe-2',
    role: 'frontend',
    category: '架构升级',
    text: '主导前端微前端架构升级（Module Federation），拆分 [N] 个核心业务模块实现独立研发与灰度发布，上线故障率下降 [X%]，发布效率提升 [X倍]。',
    tags: ['微前端', '架构', '灰度发布'],
  },
  {
    id: 'fe-3',
    role: 'frontend',
    category: '组件库 / 工程化',
    text: '设计并落地企业级 Design System 组件库（React + TypeScript + Tailwind），覆盖 [N+] 高复用组件与 [95%+] 单测覆盖率，减少业务重复开发工时约 [40%]。',
    tags: ['Design System', 'TypeScript', '组件库'],
  },
  {
    id: 'fe-4',
    role: 'frontend',
    category: '构建提效',
    text: '推动 Vite + Turborepo Monorepo 工程化改造，优化 CI 缓存与增量构建策略，将全量构建耗时由 [15 分钟] 压缩至 [3.5 分钟]。',
    tags: ['Vite', 'Monorepo', 'CI/CD'],
  },

  // Backend
  {
    id: 'be-1',
    role: 'backend',
    category: '高并发与可用性',
    text: '主导核心交易链路微服务重构，引入多级缓存（Redis）与异步削峰（Kafka），支撑峰值 [X万] QPS 流量冲击，系统可用性稳定在 [99.99%]。',
    tags: ['高并发', 'Redis', 'Kafka'],
  },
  {
    id: 'be-2',
    role: 'backend',
    category: '数据库优化',
    text: '治理核心业务慢查询与分库分表瓶颈，重构索引策略并落地读写分离，将 P99 接口响应耗时从 [420ms] 降低至 [65ms]（降幅 [84%]）。',
    tags: ['MySQL', '分库分表', 'P99'],
  },
  {
    id: 'be-3',
    role: 'backend',
    category: '云原生 / DevOps',
    text: '搭建基于 Kubernetes + Docker 的自动化弹性扩缩容与可观测性体系（Prometheus / Grafana），资源利用率提升 [35%]，MTTR 故障恢复缩短至 [5 分钟] 内。',
    tags: ['Kubernetes', '可观测性', 'DevOps'],
  },
  {
    id: 'be-4',
    role: 'backend',
    category: 'AI / 服务集成',
    text: '设计并实现企业级 LLM + RAG 知识检索服务，优化向量召回与流式响应管道，问答准确率提升 [X%]，单次推理成本降低 [X%]。',
    tags: ['LLM', 'RAG', 'Go/Python'],
  },

  // Product Manager
  {
    id: 'pm-1',
    role: 'product',
    category: '商业化与转化',
    text: '统筹 SaaS 核心付费转化漏斗重构，通过用户分层引导与 [N] 轮 A/B 测试迭代，将试用转付费率从 [X%] 提升至 [Y%]，带来月度 ARR 增长 [X万元]。',
    tags: ['商业化', 'A/B测试', 'ARR'],
  },
  {
    id: 'pm-2',
    role: 'product',
    category: 'AI 产品落地',
    text: '从 0 到 1 规划并落地 AI Copilot 智能助手，完成 [N+] 场深度用户访谈与 PRD 设计，上线 [3个月] 内渗透率达 [X%]，用户周留存提升 [X%]。',
    tags: ['AI产品', 'PRD', '用户研究'],
  },
  {
    id: 'pm-3',
    role: 'product',
    category: '跨团队推进',
    text: '制定年度产品路线图（Roadmap）并协调研发、算法、设计 [20+] 人团队按期交付，核心版本准时上线率达 [100%]，客户满意度 NPS 提升 [X分]。',
    tags: ['Roadmap', '跨部门协作', 'NPS'],
  },

  // Data Analyst
  {
    id: 'da-1',
    role: 'data',
    category: '指标体系',
    text: '搭建公司级北极星指标与全链路用户行为分析体系，整合 [N] 个业务数据源，输出自动化看板使业务决策分析耗时缩短 [70%]。',
    tags: ['北极星指标', 'SQL', 'BI看板'],
  },
  {
    id: 'da-2',
    role: 'data',
    category: '归因与预测',
    text: '构建用户流失预警与归因模型（Python + SQL），精准识别高风险客户群并联动运营触达，使高价值用户月度流失率下降 [X%]，挽回营收 [X万元]。',
    tags: ['流失预警', 'Python', '归因分析'],
  },
  {
    id: 'da-3',
    role: 'data',
    category: '实验评估',
    text: '主导 [20+] 项核心推荐与定价策略 A/B 实验设计与显著性评估，识别关键增长杠杆，推动整体转化 ROI 提升 [X%]。',
    tags: ['A/B实验', 'ROI', '统计学'],
  },

  // Operations / Growth
  {
    id: 'op-1',
    role: 'operations',
    category: '用户增长',
    text: '策划并落地裂变拉新与私域精细化运营矩阵，通过分层触达与激励机制优化，实现单月新增注册用户 [X万+]，获客成本（CAC）降低 [X%]。',
    tags: ['裂变增长', 'CAC', '私域运营'],
  },
  {
    id: 'op-2',
    role: 'operations',
    category: '活动与GMV',
    text: '统筹双十一/年度大促整合营销活动，联动内容、渠道与供应链团队精细化排期，带动活动周期 GMV 突破 [X万元]，同比增长 [X%]。',
    tags: ['整合营销', 'GMV', '活动运营'],
  },
  {
    id: 'op-3',
    role: 'operations',
    category: '留存与生命周期',
    text: '重构新用户 7 日成长路径与自动化召回机制，优化关键节点触达文案，使新用户次周留存率提升 [X%]，复购率提升 [X%]。',
    tags: ['用户留存', '生命周期', '复购率'],
  },
];