export type Lang = 'zh' | 'en';

export interface BiText {
  zh: string;
  en: string;
}

export interface ResearchThread {
  step: string;
  title: BiText;
  subtitle: BiText;
  detail: BiText;
  proof: BiText;
  accent: 'cyan' | 'violet' | 'pink';
}

export interface PublicationItem {
  id: string;
  venue: BiText;
  roleBadge: BiText;
  accent: 'cyan' | 'violet' | 'pink';
  title: string;
  authorsHtml: string;
  summary: BiText;
  metrics: { value: string; label: BiText }[];
  tags: string[];
  linkUrl?: string;
  linkLabel?: BiText;
  bibtex: string;
}

export interface TimelineItem {
  period: string;
  category: BiText;
  title: BiText;
  org: BiText;
  badge?: BiText;
  summary: BiText;
  tags: string[];
  accent: 'cyan' | 'violet' | 'pink' | 'emerald';
}

export interface FlagshipLab {
  id: string;
  badge: BiText;
  accent: 'cyan' | 'violet' | 'pink';
  name: BiText;
  subtitle: BiText;
  summary: BiText;
  image: string;
  demoUrl: string;
  repoUrl: string;
  tags: string[];
}

export interface ProjectCard {
  name: BiText;
  highlight: BiText;
  summary: BiText;
  tags: string[];
  demoUrl?: string;
  repoUrl?: string;
  extraRepoUrl?: string;
  extraRepoLabel?: string;
}

export interface AwardItem {
  date: string;
  tier: BiText;
  title: BiText;
  detail: BiText;
  accent: 'gold' | 'cyan' | 'violet';
}

export const PROFILE = {
  nameZh: '吴亚豪',
  nameEn: 'Yahao Wu',
  email: 'yahao_wu@outlook.com',
  githubUrl: 'https://github.com/wu-make',
  webhandUrl: 'https://wu-make.github.io/webhand-teleop/',
  webhandRepoUrl: 'https://github.com/wu-make/webhand-teleop',
  school: {
    zh: '杭州电子科技大学 · 自动化学院硕士在读',
    en: 'M.S. Student · School of Automation, Hangzhou Dianzi University',
  },
  advisor: {
    zh: '导师：李顺磊 教授',
    en: 'Advisor: Prof. Shunlei Li',
  },
  locationMeta: {
    zh: '中国 · 杭州 · 自主手术机器人与具身智能',
    en: 'Hangzhou, China · Surgical Robotics & Embodied AI',
  },
  roles: {
    zh: [
      '自主手术机器人研究者',
      '具身智能 VLM / VLA 探索者',
      '双臂多视角自愈系统开发者',
      '开源 3D 交互遥操作作者',
    ],
    en: [
      'Autonomous Surgical Robotics Researcher',
      'Embodied AI (VLM / VLA) Builder',
      'Dual-Arm Self-Healing Systems Engineer',
      'Open-Source 3D Teleop Creator',
    ],
  },
  intro: {
    zh: '我致力于让手术机器人与通用机械臂真正具备“看得懂场景、控得稳精度、出故障能自愈”的自主能力。从一作论文、活体动物手术验证、医疗巨头校企联合研发，到零安装开源 3D 机械臂实验室，我喜欢把前沿算法真正做成跑得通、用得上的系统。',
    en: 'I build autonomous surgical robots and embodied manipulation systems that see clearly, move precisely under RCM constraints, and recover gracefully from failures — spanning first-author publications, in-vivo validation, industry R&D with MicroPort MedBot, and open-source 3D teleoperation tools.',
  },
  stats: [
    { val: "IROS '25", desc: { zh: 'Workshop 最佳海报奖', en: 'Workshop Best Poster' } },
    { val: "YAC '26", desc: { zh: '第一作者 · 腹腔镜导航', en: '1st Author · Laparoscopy' } },
    { val: "MARSS '26", desc: { zh: 'CAIR×TUM 黑客松卓越奖', en: 'CAIR×TUM Outstanding' } },
    { val: "GEDC '26", desc: { zh: '研电赛全国总决赛三等奖', en: 'National Finals 3rd' } },
  ],
};

/**
 * Narrative core: connects every paper, grant, industry project & open-source tool
 * into ONE crystal-clear 3-stage research story.
 */
export const RESEARCH_THREADS: ResearchThread[] = [
  {
    step: '01',
    title: { zh: '看得准 · 自主手术视野导航', en: 'Perceive · Autonomous Surgical Navigation' },
    subtitle: { zh: '从事件图策略挖掘到 VLM 闭环视觉伺服', en: 'Event-Graph Strategy Mining → VLM + IBVS-RCM' },
    detail: {
      zh: '针对微创手术中视野遮挡与人工扶镜抖动痛点，先离线挖掘专家操作策略基元，再由视觉语言模型在线输出 6-DoF 导航指令并叠加 IBVS-RCM 运动学约束。',
      en: 'Combines offline surgical strategy mining from attributed event graphs with online VLM 6-DoF camera guidance and constrained IBVS-RCM execution.',
    },
    proof: { zh: 'YAC 2026 一作 · 微创医疗机器人合作 · T-RO 在投', en: 'YAC 2026 1st Author · MicroPort MedBot · T-RO Sub.' },
    accent: 'cyan',
  },
  {
    step: '02',
    title: { zh: '控得稳 · 双臂协同与故障自愈', en: 'Recover · Dual-Arm Compositional Self-Healing' },
    subtitle: { zh: '多视角异常感知 + 可验证恢复记忆库', en: 'Multi-View Fault Diagnosis + Verified Recovery' },
    detail: {
      zh: '在手术护士臂与内窥镜臂协同场景下，打通多视角故障诊断、大模型组合自愈策略与执行前安全校核（CHECKSKILL），让系统在面对未见组合故障时也能可靠脱困。',
      en: 'Unifies multi-view vision diagnosis, compositional LLM recovery planning, and pre-execution safety validation across dual surgical manipulators.',
    },
    proof: { zh: 'CoHeal 在投 · 2026 省级创新基金 · 研电赛国三 · 浙大合作', en: 'CoHeal Under Review · Provincial Grant · GEDC National 3rd' },
    accent: 'violet',
  },
  {
    step: '03',
    title: { zh: '用得上 · 具身交互与开源生态', en: 'Ship · Medical AI Interfaces & Open-Source 3D' },
    subtitle: { zh: '从医疗语音超声对话代理到浏览器 3D VLA 工作台', en: 'Medical VLM Agents & Zero-Install 3D VLA Studio' },
    detail: {
      zh: '把研究向外延伸为真实可交互系统：在 MARSS 黑客松落地 Unity+Python 双机超声 VLM 对话界面，并开源手势控机械臂、宇树 G1 双臂手术仿真与 3D 智能算法演示等一系列零安装在线实验室。',
      en: 'Translates research into interactive tools: a Unity + Python VLM ultrasound agent at MARSS plus zero-install browser 3D labs for hand-gesture teleop, Unitree G1 surgical simulation, and optimization visualization.',
    },
    proof: { zh: 'MARSS 2026 Outstanding · WebHand · MIRA G1 · OptiViz-Lab', en: 'MARSS 2026 Outstanding · WebHand · MIRA G1 · OptiViz-Lab' },
    accent: 'pink',
  },
];

export const PUBLICATIONS: PublicationItem[] = [
  {
    id: 'yac2026',
    venue: { zh: 'YAC 2026', en: 'YAC 2026' },
    roleBadge: { zh: '第一作者', en: 'First Author' },
    accent: 'cyan',
    title: 'VLM-Based Autonomous Laparoscopic Navigation',
    authorsHtml: '<strong>Yahao Wu (吴亚豪)</strong>, Keyu Zhou, Shunlei Li*',
    summary: {
      zh: '提出策略引导的分层腹腔镜自主导航框架：离线基于属性事件图与加权对称 NMF 挖掘 12 类手术视野策略，在线由 VLM 条件生成 6-DoF 控制动作并经 IBVS-RCM 约束在 7-DOF 珞石 ER7Pro 机械臂上实机闭环验证。',
      en: 'Strategy-grounded hierarchical laparoscopic camera control pairing offline event-graph strategy mining (GAAE + weighted symmetric NMF) with online VLM 6-DoF control and IBVS-RCM execution on a 7-DoF ROKAE ER7Pro manipulator.',
    },
    metrics: [
      { value: '-35.26%', label: { zh: '视野中心误差降低', en: 'FoV Centering Error' } },
      { value: '-62.33%', label: { zh: '画面抖动降低', en: 'Image Shaking' } },
      { value: '0.86', label: { zh: '事件解析 F1', en: 'Event F1' } },
    ],
    tags: ['Laparoscopic Navigation', 'VLM Control', 'IBVS-RCM', 'ROKAE ER7Pro'],
    bibtex: `@inproceedings{wu2026vlm_laparoscopic,
  title     = {VLM-Based Autonomous Laparoscopic Navigation},
  author    = {Wu, Yahao and Zhou, Keyu and Li, Shunlei},
  booktitle = {Youth Academic Annual Conference of Chinese Association of Automation (YAC)},
  year      = {2026}
}`,
  },
  {
    id: 'coheal',
    venue: { zh: '在投论文 · 2026', en: 'Under Review · 2026' },
    roleBadge: { zh: '双盲审稿中', en: 'Double-Blind' },
    accent: 'violet',
    title: 'CoHeal: Compositional Self-Healing for Dual-Arm Surgical Assistance Robots',
    authorsHtml: '<strong>Yahao Wu (吴亚豪)</strong> et al. <em>(Manuscript Under Double-Blind Review)</em>',
    summary: {
      zh: '面向双臂协同手术辅助平台（Unitree Z1 护士臂 + ROKAE ER7 Pro 内窥镜臂），结合多视角异常诊断、离线归纳统一自愈策略、可验证恢复记忆与执行前技能安全校验，在离体与活体猪胆囊切除实验中实现高鲁棒自愈。',
      en: 'Multi-view, multimodal compositional self-healing framework for dual-arm surgical assistance (Unitree Z1 + ROKAE ER7 Pro), combining offline-induced policy, verified recovery memory, and pre-execution skill checks validated ex-vivo and in-vivo.',
    },
    metrics: [
      { value: '81.6%', label: { zh: '离体故障恢复率', en: 'Ex-Vivo RSR' } },
      { value: '71.4%', label: { zh: '未见组合故障恢复', en: 'Unseen Faults' } },
      { value: '78.9%', label: { zh: '活体动物迁移恢复', en: 'In-Vivo Transfer' } },
      { value: '100%', label: { zh: '技能安全首检通过', en: 'Pre-Exec Safety' } },
    ],
    tags: ['Dual-Arm Surgery', 'LLM Self-Healing', 'Multi-View Diagnosis', 'In-Vivo Validation'],
    bibtex: `@misc{wu2026coheal,
  title  = {CoHeal: An LLM-Based Compositional Self-Healing Framework for Dual-Arm Surgical Assistance Robots},
  author = {Wu, Yahao and collaborators},
  note   = {Manuscript under review},
  year   = {2026}
}`,
  },
  {
    id: 'tro2026',
    venue: { zh: 'IEEE T-RO (在投)', en: 'IEEE T-RO (Submitted)' },
    roleBadge: { zh: '合作作者', en: 'Co-Author' },
    accent: 'pink',
    title: 'Strategy-Supervised Autonomous Laparoscopic Camera Control via Event-Driven Graph Mining',
    authorsHtml: 'Keyu Zhou, Peng Xu, <strong>Yahao Wu</strong>, J. Chen, G. Li, Shunlei Li',
    summary: {
      zh: '基于事件驱动图挖掘的策略监督自主腹腔镜相机控制，系统化建模术中多器械时空交互以提升长时程手术视野跟随的稳定性与泛化性。',
      en: 'Strategy-supervised autonomous laparoscopic camera control via event-driven graph mining for stable long-horizon surgical field tracking.',
    },
    metrics: [
      { value: 'arXiv:2602.20500', label: { zh: '已公开预印本', en: 'Public Preprint' } },
    ],
    tags: ['Event Graph Mining', 'Surgical Vision', 'Autonomous Endoscopy'],
    linkUrl: 'https://arxiv.org/abs/2602.20500',
    linkLabel: { zh: '阅读 arXiv 原文', en: 'Read on arXiv' },
    bibtex: `@article{zhou2026strategy,
  title   = {Strategy-Supervised Autonomous Laparoscopic Camera Control via Event-Driven Graph Mining},
  author  = {Zhou, Keyu and Xu, Peng and Wu, Yahao and Chen, J. and Li, G. and Li, Shunlei},
  journal = {arXiv preprint arXiv:2602.20500},
  year    = {2026}
}`,
  },
];

export const TIMELINE: TimelineItem[] = [
  {
    period: '2026.04',
    category: { zh: '国际暑校 & 黑客松', en: 'International Summer School' },
    title: {
      zh: 'MARSS 2026 医疗 AI、机器人与 XR 国际暑校（深圳 & 香港）',
      en: 'MARSS 2026 Summer School on AI, Robotics & XR in Medicine',
    },
    org: {
      zh: '中国科学院香港创新研究院 CAIR × 慕尼黑工业大学 (TUM)',
      en: 'CAIR (Chinese Academy of Sciences, HK) × Technical University of Munich (TUM)',
    },
    badge: { zh: 'OUTSTANDING ACHIEVEMENT', en: 'OUTSTANDING ACHIEVEMENT' },
    summary: {
      zh: '在黑客松中参与设计 Intelligent Conversational Agent for Medical User Interfaces：构建 STT–LLM–TTS 语音交互管线，用 Unity 搭建医疗交互界面并打通 Unity 与 Python 跨机通信，实现双机 VLM 超声图像实时对话与智能分析。',
      en: 'Co-built an Intelligent Conversational Agent for Medical User Interfaces: end-to-end STT–LLM–TTS pipeline bridging a Unity medical UI with a Python backend for real-time dual-machine VLM ultrasound analysis and dialogue.',
    },
    tags: ['Unity ↔ Python', 'STT-LLM-TTS', 'VLM Ultrasound', 'Medical XR'],
    accent: 'emerald',
  },
  {
    period: '2026',
    category: { zh: '省级科研立项', en: 'Provincial Research Grant' },
    title: {
      zh: '浙江省研究生科研创新基金项目',
      en: 'Provincial Graduate Scientific Research Innovation Fund',
    },
    org: {
      zh: '面向双机协同手术辅助机器人多视角故障检测与自愈决策研究',
      en: 'Multi-View Fault Detection & Self-Healing Decision-Making for Dual-Arm Surgical Robots',
    },
    badge: { zh: '省级立项', en: 'Funded Project' },
    summary: {
      zh: '围绕手术室内多视角遮挡与复合异常工况，设计跨视角视觉故障诊断、大模型组合自愈策略与执行前安全验证闭环。',
      en: 'Developing occlusion-resilient multi-view failure detection, compositional LLM recovery planning, and pre-execution safety validation.',
    },
    tags: ['Multi-View Diagnosis', 'Self-Healing Policy', 'Safety Gate'],
    accent: 'pink',
  },
  {
    period: '2025 – 2026',
    category: { zh: '头部企业联合研发', en: 'Industry Collaboration' },
    title: {
      zh: '机器人辅助肝切除手术自主视觉感知与规划关键技术开发',
      en: 'Autonomous Visual Perception & Planning for Robot-Assisted Hepatectomy',
    },
    org: {
      zh: '与上海微创医疗机器人（集团）股份有限公司联合研发（周期一年）',
      en: 'Joint 1-Year R&D with Shanghai MicroPort MedBot (Group) Co., Ltd.',
    },
    summary: {
      zh: '深入真实临床微创肝切除场景，推进术中视觉感知、关键解剖/器械理解与机器人自主运动规划算法研发及系统集成验证。',
      en: 'Developing surgical visual perception and autonomous trajectory planning modules tailored for clinical robot-assisted liver resection.',
    },
    tags: ['MicroPort MedBot', 'Surgical Perception', 'Motion Planning'],
    accent: 'cyan',
  },
  {
    period: '2025 – 2026',
    category: { zh: '跨校科研协作', en: 'Inter-University Joint Lab' },
    title: {
      zh: '面向手术护士与内窥镜控制的多智能体机器人协同平台',
      en: 'Multi-Agent Robotic Platform for Surgical Scrub Nurse & Endoscope Control',
    },
    org: {
      zh: '与浙江大学机器人团队联合课题',
      en: 'Joint Project with Zhejiang University Robotics Team',
    },
    summary: {
      zh: '核心负责手术护士机器人的上位机软件与控制架构，以及内窥镜机器人的术中目标识别与视觉跟踪子系统，打通双机高效协同。',
      en: 'Led host-computer control architecture for the surgical scrub-nurse arm and real-time instrument detection & visual tracking for the endoscope arm.',
    },
    tags: ['Multi-Agent Robotics', 'Host Control Software', 'Endoscope Tracking'],
    accent: 'violet',
  },
];

export const FLAGSHIP_LABS: FlagshipLab[] = [
  {
    id: 'webhand-teleop',
    badge: { zh: '手势遥操作 · VLA', en: 'Hand Teleop · VLA' },
    accent: 'cyan',
    name: { zh: 'WebHand-Teleop · 手势控 3D 机械臂', en: 'WebHand-Teleop · 3D Hand Teleop' },
    subtitle: { zh: '5/6/7-DOF 机械臂 · 16-DOF 灵巧手 · 双臂协同', en: '5/6/7-DOF Arms · 16-DOF Hand · Bimanual' },
    summary: {
      zh: '零安装浏览器摄像头隔空手势遥操作与双目 VLA 数据采集平台。内置厨房/办公/产线/3D 空中钢琴等 9 大场景，支持 LeRobot v2.1 / NPZ / RLDS 导出及 MuJoCo / ROS 2 实时桥接。',
      en: 'Zero-install browser hand-gesture teleoperation and dual-camera VLA studio with 9 scenes (Kitchen, Office, Factory, 3D Air-Piano), LeRobot v2.1 / NPZ / RLDS export, and MuJoCo/ROS 2 WebSocket bridge.',
    },
    image: './previews/preview.png',
    demoUrl: 'https://wu-make.github.io/webhand-teleop/',
    repoUrl: 'https://github.com/wu-make/webhand-teleop',
    tags: ['Three.js', 'MediaPipe', 'LeRobot v2.1', 'WebSocket'],
  },
  {
    id: 'surgical-teleop',
    badge: { zh: '手术机器人仿真', en: 'Surgical Robotics Sim' },
    accent: 'violet',
    name: { zh: 'MIRA · 宇树 G1 双臂手术仿真', en: 'MIRA · Unitree G1 Surgical Simulator' },
    subtitle: { zh: '左钳提拉组织 · 右剪切离标本 · 逐帧 VLA 采集', en: 'Dual-Arm Retraction & Resection · VLA Capture' },
    summary: {
      zh: '在浏览器中直接体验宇树 G1 双臂协同手术仿真：左钳牵拉暴露组织、右剪精准离断标本，可写入任务指令并将手术视频与逐帧对齐的双臂位姿、器械开度保存至本地用于 VLA 微调。',
      en: 'Browser-based Unitree G1 dual-arm surgical simulation featuring tissue retraction and resection, exporting frame-synchronized surgical video, dual-arm poses, and instrument openings for VLA fine-tuning.',
    },
    image: './previews/surgical.png',
    demoUrl: 'https://wu-make.github.io/surgical-teleop/',
    repoUrl: 'https://github.com/wu-make/surgical-teleop',
    tags: ['Unitree G1', 'Dual-Arm Surgery', 'WebGL', 'VLA Dataset'],
  },
  {
    id: 'optiviz-lab',
    badge: { zh: '3D 算法可视化', en: '3D Algorithm Lab' },
    accent: 'pink',
    name: { zh: 'OptiViz-Lab · 智能优化算法仿真台', en: 'OptiViz-Lab · 3D Optimization Workbench' },
    subtitle: { zh: '13 类群智与寻路算法 · 一键导出 Python / MATLAB', en: '13 Swarm & Pathfinding Families · Python / MATLAB' },
    summary: {
      zh: '把枯燥的优化算法做成 60 FPS 仿生 3D 世界：PSO 飞鸟群、ACO 信息素蚁群、GA 染色体交叉变异、SA 退火熔炉、WOA 鲸鱼、GWO 狼群与 LiDAR 自动避障小车，并可一键导出可运行源码。',
      en: 'Interactive 60 FPS WebGL lab bringing 13 metaheuristic & pathfinding families (PSO, ACO, GA DNA crossover, SA, WOA, GWO, LiDAR rovers) to life with 1-click runnable Python (NumPy) & MATLAB export.',
    },
    image: './previews/optiviz.png',
    demoUrl: 'https://wu-make.github.io/optiviz-lab/',
    repoUrl: 'https://github.com/wu-make/optiviz-lab',
    tags: ['PSO / ACO / GA', 'LiDAR Pathfinding', 'Python / MATLAB'],
  },
];

export const PROJECTS: ProjectCard[] = [
  {
    name: { zh: 'RoboRun Diff · 机器人轨迹与视频对照诊断', en: 'RoboRun Diff · Robot Episode & Video Inspector' },
    highlight: { zh: '在线工具 · 支持 LeRobot v3 / MIRA', en: 'Live Web App · LeRobot v3 / MIRA' },
    summary: {
      zh: '本地浏览器对齐两次机器人操作记录，直观对比末端路径、夹爪开度、关节角与画面 RGB 差异，支持导出 Word / HTML / CSV 诊断报告。',
      en: 'Client-side comparison of two robot rollouts across end-effector trajectory, gripper aperture, joint angles, and frame RGB diffs with Word/HTML/CSV report export.',
    },
    tags: ['LeRobot v3', 'Trajectory Diff', 'Diagnostics'],
    demoUrl: 'https://wu-make.github.io/episode-diff/',
    repoUrl: 'https://github.com/wu-make/episode-diff',
  },
  {
    name: { zh: 'FolioCrate 稿件匣 · 科研交稿本地工具箱', en: 'FolioCrate · Local Academic Submission Toolbox' },
    highlight: { zh: '在线工具 · 16 合 1 纯本地零广告', en: 'Live Web App · 16 Local Tools' },
    summary: {
      zh: '专为科研投稿打造的浏览器本地工具套件：批量预检插图有效 PPI、拼 TIFF 图版、合并 PDF 附件、清洗 BibTeX 与数据表转换。',
      en: '16 zero-upload browser utilities for researchers: figure effective-PPI preflight, TIFF panel builder, PDF merging, BibTeX cleanup, and table conversion.',
    },
    tags: ['Academic Tooling', 'BibTeX', 'TIFF / PPI'],
    demoUrl: 'https://wu-make.github.io/folio-crate/',
    repoUrl: 'https://github.com/wu-make/folio-crate',
  },
  {
    name: { zh: '低空飞行小目标检测与追踪系统', en: 'Low-Altitude Small-Target Detection & Tracking' },
    highlight: { zh: '检测精度 88% · 追踪准确率 90%', en: '88% Detection · 90% Tracking' },
    summary: {
      zh: '独立设计面向复杂低空背景的微弱小目标检测与跨帧持续追踪管线，兼顾小目标特征增强与实时推理性能。',
      en: 'Independently engineered small-object detection and continuous multi-frame tracking pipeline for cluttered low-altitude scenes.',
    },
    tags: ['Small-Target CV', 'Real-Time Tracking'],
  },
  {
    name: { zh: '人脸微表情识别 & 实时手部视觉跟随', en: '7-Class Expression Recognition & Hand Following' },
    highlight: { zh: '表情识别 ~85% · 视觉工程开源', en: '~85% FER Accuracy · Open Source' },
    summary: {
      zh: '独立完成 7 类人脸表情实时识别系统（face_recognition）与开源视觉手部追踪控制模块（hand-following）。',
      en: 'End-to-end 7-class facial expression classifier (face_recognition) and open-source visual hand-following controller (hand-following).',
    },
    tags: ['Computer Vision', 'Deep Learning'],
    repoUrl: 'https://github.com/wu-make/face_recognition',
    extraRepoUrl: 'https://github.com/wu-make/hand-following',
    extraRepoLabel: 'hand-following ↗',
  },
];

export const AWARDS: AwardItem[] = [
  {
    date: '2025.10',
    tier: { zh: 'Best Poster Award', en: 'Best Poster Award' },
    title: {
      zh: 'IROS 2025 Workshop · 最佳海报奖',
      en: 'IROS 2025 Workshop — Best Poster Award',
    },
    detail: {
      zh: 'Embodied AI and Robotics for Future Scientific Discovery（杭州国际博览中心）',
      en: 'Embodied AI and Robotics for Future Scientific Discovery (Hangzhou)',
    },
    accent: 'gold',
  },
  {
    date: '2026.04',
    tier: { zh: 'Outstanding', en: 'Outstanding' },
    title: {
      zh: 'MARSS 2026 医疗 AI、机器人与 XR 国际暑校黑客松 · Outstanding Achievement',
      en: 'MARSS 2026 Hackathon — Outstanding Achievement',
    },
    detail: {
      zh: '中科院香港创新院 CAIR × 慕尼黑工业大学 TUM（深圳 / 香港）',
      en: 'CAIR (Chinese Academy of Sciences, HK) × Technical University of Munich (TUM)',
    },
    accent: 'gold',
  },
  {
    date: '2026.08',
    tier: { zh: '全国三等奖', en: 'National 3rd' },
    title: {
      zh: '第二十一届中国研究生电子设计竞赛 · 全国总决赛团队三等奖',
      en: '21st China Graduate Electronics Design Competition — National Finals 3rd Prize',
    },
    detail: {
      zh: '作品：双机手术辅助机器人多视角故障检测与自愈系统',
      en: 'Dual-Arm Surgical Assistance Robot Multi-View Fault Detection & Self-Healing',
    },
    accent: 'cyan',
  },
  {
    date: '2024.08',
    tier: { zh: '赛区一等奖', en: '1st Prize' },
    title: {
      zh: '第十八届 CIMC “西门子杯”中国智能制造挑战赛 · 华东四赛区一等奖',
      en: '18th CIMC "Siemens Cup" China Intelligent Manufacturing Challenge — East China 1st Prize',
    },
    detail: {
      zh: '智能制造工程设计与应用类：离散行业运动控制方向',
      en: 'Discrete Industry Motion Control Track',
    },
    accent: 'cyan',
  },
  {
    date: '2023.12',
    tier: { zh: '省级一等奖', en: 'Provincial 1st' },
    title: {
      zh: '江西省大学生科技创新竞赛 · 数学建模赛项本科组一等奖',
      en: 'Jiangxi College Student Sci-Tech Innovation Competition — 1st Prize (Math Modeling)',
    },
    detail: {
      zh: '江西省教育厅主办',
      en: 'Jiangxi Provincial Department of Education',
    },
    accent: 'violet',
  },
  {
    date: '2023',
    tier: { zh: '赛区一等奖', en: '1st Prize' },
    title: {
      zh: '第十四届全国大学生数学竞赛（非数学类）· 江西赛区一等奖',
      en: '14th Chinese Mathematics Competitions (CMC) — 1st Prize (Jiangxi)',
    },
    detail: {
      zh: '中国数学会主办',
      en: 'Chinese Mathematical Society',
    },
    accent: 'violet',
  },
];

export const COPY = {
  nav: {
    vision: { zh: '研究脉络', en: 'Vision' },
    publications: { zh: '科研论文', en: 'Papers' },
    timeline: { zh: '项目经历', en: 'Journey' },
    lab: { zh: '3D 实验室', en: '3D Lab' },
    awards: { zh: '荣誉奖项', en: 'Awards' },
  },
  fx: {
    on: { zh: '✦ 动态特效 开', en: '✦ Live FX ON' },
    off: { zh: '✦ 动态特效 关', en: '✦ Live FX OFF' },
  },
  hero: {
    ctaExplore: { zh: '浏览研究与成果', en: 'Explore Research' },
    ctaLab: { zh: '打开 3D 机械臂实验室', en: 'Launch 3D Robot Lab' },
    ctaEmail: { zh: '复制邮箱', en: 'Copy Email' },
    copiedEmail: { zh: '已复制邮箱', en: 'Email Copied' },
    clickTip: { zh: '✨ 点击页面任意处触发赛博星尘特效 · 拖拽右侧 3D 机械臂可旋转', en: '✨ Click anywhere for starlight burst · Drag the 3D hologram to orbit' },
    modes: {
      rcm: { zh: 'RCM 视野跟踪', en: 'RCM Track' },
      dual: { zh: '双臂协同', en: 'Dual-Arm' },
      heal: { zh: '故障自愈', en: 'Self-Healing' },
    },
  },
  sections: {
    visionTitle: { zh: '研究主线：从“看得准”到“控得稳、用得上”', en: 'Research Logic: Perceive → Recover → Ship' },
    visionSub: {
      zh: '我的工作不是零散堆砌，而是围绕“自主手术与具身操作机器人”构建的完整闭环。',
      en: 'Every paper, industry project, and open-source tool connects into one coherent autonomous robotics loop.',
    },
    pubTitle: { zh: '科研论文与核心成果', en: 'Selected Publications & Research' },
    pubSub: {
      zh: '所有核心算法均在真实机械臂离体/活体实验中完成量化验证。',
      en: 'Algorithms validated quantitatively on real surgical manipulators across ex-vivo and in-vivo settings.',
    },
    timelineTitle: { zh: '科研课题与实践历程', en: 'Research & Engineering Journey' },
    timelineSub: {
      zh: '横跨国际顶尖暑校、医疗机器人上市企业、省级基金与跨校联合实验室。',
      en: 'Spanning international summer schools, leading surgical robotics industry R&D, provincial grants, and joint labs.',
    },
    labTitle: { zh: '开源 3D 交互实验室与科技作品', en: 'Interactive 3D Labs & Open-Source Tech' },
    labSub: {
      zh: '全部零安装纯前端开源，点击即可在浏览器直接体验手势控机械臂、宇树 G1 手术仿真与 3D 智能优化算法。',
      en: 'Zero-install browser labs & open-source tools — try hand-gesture robot teleop, Unitree G1 surgical simulation, and 3D optimization live.',
    },
    labDemoBtn: { zh: '在线体验', en: 'Live Demo' },
    labCodeBtn: { zh: 'GitHub 源码', en: 'GitHub' },
    otherProjects: { zh: '更多科研效率工具与开源视觉项目', en: 'More Research Tools & Open-Source Projects' },
    awardsTitle: { zh: '代表性荣誉与竞赛奖项', en: 'Selected Honors & Awards' },
    awardsSub: {
      zh: '仅列出最具代表性的国际学术奖项、国家级与省级核心荣誉。',
      en: 'Curated international academic honors, national finals, and provincial first prizes.',
    },
    copyBibtex: { zh: '复制 BibTeX', en: 'Copy BibTeX' },
    copiedBibtex: { zh: '已复制 BibTeX', en: 'BibTeX Copied' },
    contactTitle: { zh: '期待交流与合作', en: 'Open to Research & Collaboration' },
    contactSub: {
      zh: '欢迎就自主手术机器人、具身智能 VLA、科研合作或开源项目随时联系。',
      en: 'Happy to connect on surgical robotics, embodied VLA systems, research collaborations, or open-source work.',
    },
  },
};
