export type Lang = 'zh' | 'en';

export interface BiText {
  zh: string;
  en: string;
}

export interface PublicationItem {
  id: string;
  index: string;
  venue: BiText;
  statusTag: BiText;
  accent: 'cyan' | 'emerald' | 'rose';
  title: string;
  authorsHtml: string;
  summary: BiText;
  metrics: { value: string; label: BiText }[];
  tags: string[];
  linkUrl?: string;
  linkLabel?: BiText;
  bibtex: string;
}

export interface ExperienceItem {
  period: string;
  role: BiText;
  org: BiText;
  location: BiText;
  highlight?: BiText;
  summary: BiText;
  tags: string[];
  accent: 'cyan' | 'emerald' | 'rose';
}

export interface AwardItem {
  date: string;
  tier: BiText;
  title: BiText;
  org: BiText;
  accent: 'cyan' | 'emerald' | 'rose';
}

export interface LabPreview {
  id: string;
  label: BiText;
  caption: BiText;
  image: string;
}

export interface SystemProject {
  name: BiText;
  metric: BiText;
  summary: BiText;
  tags: string[];
  url?: string;
}

export const PROFILE = {
  nameZh: '吴亚豪',
  nameEn: 'Yahao Wu',
  handle: 'wu-make',
  email: 'w476667635@163.com',
  githubUrl: 'https://github.com/wu-make',
  webhandUrl: 'https://wu-make.github.io/webhand-teleop/',
  webhandRepoUrl: 'https://github.com/wu-make/webhand-teleop',
  coordinates: '30.31°N · 120.34°E · HANGZHOU',
  affiliation: {
    zh: '杭州电子科技大学 · 自动化学院硕士在读',
    en: 'M.S. Student · School of Automation, Hangzhou Dianzi University',
  },
  advisor: {
    zh: '导师：李顺磊 教授',
    en: 'Advisor: Prof. Shunlei Li',
  },
  education: [
    {
      period: '2025 – Present',
      degree: { zh: '自动化 · 硕士在读', en: 'M.S. in Automation' },
      school: { zh: '杭州电子科技大学 (HDU)', en: 'Hangzhou Dianzi University (HDU)' },
    },
    {
      period: '2021 – 2025',
      degree: { zh: '工学学士', en: 'B.Eng.' },
      school: { zh: '江西理工大学 (JXUST)', en: 'Jiangxi University of Science & Technology' },
    },
  ],
  bio: {
    zh: '专注自主手术机器人、具身智能（VLM/VLA）与双机协同自愈系统研究。致力于将视觉语言决策、高精度 RCM 运动控制与多视角故障恢复落地至真实医疗机械臂与开源交互式仿真平台。',
    en: 'Researching autonomous surgical robotics, Vision-Language-Action (VLA) control, and compositional multi-arm self-healing. Focused on bridging vision-language reasoning, constrained RCM kinematics, and multi-view failure recovery on real surgical manipulators and open-source 3D labs.',
  },
  researchPillars: [
    { zh: '自主手术机器人 · IBVS-RCM', en: 'Surgical Robotics · IBVS-RCM' },
    { zh: '具身智能 · VLM / VLA 控制', en: 'Embodied AI · VLM / VLA Control' },
    { zh: '双臂多视角故障诊断与自愈', en: 'Dual-Arm Fault Self-Healing' },
    { zh: 'WebGL 3D 遥操作与数据采集', en: 'WebGL 3D Teleop & VLA Data' },
  ],
  quickHighlights: [
    {
      value: "IROS '25",
      label: { zh: 'Workshop 最佳海报', en: 'Workshop Best Poster' },
    },
    {
      value: "YAC '26",
      label: { zh: '一作 · 腹腔镜导航', en: '1st Author · Laparoscopy' },
    },
    {
      value: "MARSS '26",
      label: { zh: 'CAIR×TUM 卓越奖', en: 'CAIR×TUM Outstanding' },
    },
    {
      value: "GEDC '26",
      label: { zh: '研电赛全国三等奖', en: 'National Finals 3rd' },
    },
  ],
};

export const LAB_PREVIEWS: LabPreview[] = [
  {
    id: 'kitchen',
    label: { zh: '厨房 VLA 采集', en: 'Kitchen VLA' },
    caption: {
      zh: '7-DOF 机械臂斜角抓取 + 腕部双目视角 + LeRobot v2.1 格式实时录制',
      en: '7-DOF tilted grasp + GPU Wrist Cam PiP + LeRobot v2.1 dual-cam export',
    },
    image: './previews/preview.png',
  },
  {
    id: 'bimanual',
    label: { zh: '双臂协同', en: 'Bimanual' },
    caption: {
      zh: 'MediaPipe 左右手同步独立映射至双 6-DOF 机械臂协作台',
      en: 'Independent left/right hand tracking mapped to dual 6-DOF arms',
    },
    image: './previews/bimanual.png',
  },
  {
    id: 'dexterous',
    label: { zh: '16-DOF 灵巧手', en: '16-DOF Hand' },
    caption: {
      zh: '五指关节级运动学重定向与实时力闭合抓取',
      en: 'Per-finger joint kinematic retargeting for 16-DOF dexterous grasping',
    },
    image: './previews/dexterous.png',
  },
  {
    id: 'factory',
    label: { zh: '工业产线分拣', en: 'Factory VLA' },
    caption: {
      zh: '面向真实产线分拣任务的多自由度遥操作与 WebSocket MuJoCo/ROS2 桥接',
      en: 'Industrial pick-and-sort teleoperation with WebSocket MuJoCo/ROS2 bridge',
    },
    image: './previews/factory.png',
  },
  {
    id: 'piano',
    label: { zh: '3D 空中钢琴', en: '3D Air-Piano' },
    caption: {
      zh: '基于 Web Audio API 的实时 3D 手势交互与音频合成体验',
      en: 'Real-time 3D spatial hand-gesture piano synthesis via Web Audio API',
    },
    image: './previews/piano.png',
  },
];

export const PUBLICATIONS: PublicationItem[] = [
  {
    id: 'yac2026',
    index: '01',
    venue: { zh: 'YAC 2026 · 第一作者', en: 'YAC 2026 · First Author' },
    statusTag: { zh: '会议论文', en: 'Conference' },
    accent: 'cyan',
    title: 'VLM-Based Autonomous Laparoscopic Navigation',
    authorsHtml: '<strong>Yahao Wu</strong>, Keyu Zhou, Shunlei Li*',
    summary: {
      zh: '提出面向腹腔镜自主视野导航的策略引导分层控制框架：离线通过属性事件图与加权对称 NMF 挖掘 12 类手术操作策略基元，在线由 VLM 条件生成 6-DoF 离散导航指令并结合 IBVS-RCM 约束在 7-DOF 珞石 ER7Pro 机械臂上闭环执行。',
      en: 'A strategy-grounded hierarchical laparoscopic camera control framework coupling offline attributed event-graph strategy mining (GAAE + weighted symmetric NMF) with online VLM 6-DoF discrete navigation and IBVS-RCM execution on a 7-DoF ROKAE ER7Pro manipulator.',
    },
    metrics: [
      { value: '-35.26%', label: { zh: '视野中心误差降低', en: 'FoV Centering Error' } },
      { value: '-62.33%', label: { zh: '画面抖动降低', en: 'Image Shaking' } },
      { value: '0.86', label: { zh: '事件图解析 F1', en: 'Event Parsing F1' } },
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
    index: '02',
    venue: { zh: '在投论文 · 双盲审稿中', en: 'Under Review · Double-Blind' },
    statusTag: { zh: '双机自愈框架', en: 'Self-Healing' },
    accent: 'emerald',
    title: 'CoHeal: Compositional Self-Healing for Dual-Arm Surgical Assistance Robots',
    authorsHtml: '<strong>Yahao Wu</strong> et al. <em>(Double-Blind Manuscript Under Review)</em>',
    summary: {
      zh: '针对手术护士臂（Unitree Z1）与内窥镜臂（ROKAE ER7 Pro）双机协同场景，融合多视角视觉诊断、离线归纳统一自愈策略、可验证恢复记忆库与执行前安全校核机制，在离体模型与活体猪胆囊切除实验中实现跨未见组合故障的自主恢复。',
      en: 'A multi-view, multimodal compositional self-healing framework for dual-arm surgical assistance (Unitree Z1 + ROKAE ER7 Pro), combining an offline-induced self-healing policy, verified recovery memory, and pre-execution skill verification validated across ex-vivo and in-vivo porcine cholecystectomy.',
    },
    metrics: [
      { value: '81.6%', label: { zh: '离体故障恢复成功率', en: 'Ex-Vivo Recovery (RSR)' } },
      { value: '71.4%', label: { zh: '未见组合故障恢复', en: 'Unseen Fault Compositions' } },
      { value: '78.9%', label: { zh: '活体动物迁移成功率', en: 'In-Vivo Transfer RSR' } },
      { value: '100%', label: { zh: '执行前技能安全校验', en: 'Pre-Exec Skill Gate' } },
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
    index: '03',
    venue: { zh: 'IEEE T-RO (在投) · arXiv 2026', en: 'IEEE T-RO (Submitted) · arXiv 2026' },
    statusTag: { zh: '合作作者', en: 'Co-Author' },
    accent: 'rose',
    title: 'Strategy-Supervised Autonomous Laparoscopic Camera Control via Event-Driven Graph Mining',
    authorsHtml: 'Keyu Zhou, Peng Xu, <strong>Yahao Wu</strong>, J. Chen, G. Li, Shunlei Li',
    summary: {
      zh: '基于事件驱动图挖掘的策略监督自主腹腔镜相机控制方法，系统化建模术中多器械交互时空关系以提升长时程手术自主视野跟随稳定性。',
      en: 'Strategy-supervised autonomous laparoscopic camera control leveraging event-driven graph mining to model multi-instrument spatial-temporal interactions for robust surgical field tracking.',
    },
    metrics: [
      { value: 'arXiv', label: { zh: '2602.20500 预印本', en: '2602.20500 Preprint' } },
    ],
    tags: ['Event Graph Mining', 'Autonomous Endoscopy', 'Surgical Vision'],
    linkUrl: 'https://arxiv.org/abs/2602.20500',
    linkLabel: { zh: '查看 arXiv 预印本', en: 'View arXiv' },
    bibtex: `@article{zhou2026strategy,
  title   = {Strategy-Supervised Autonomous Laparoscopic Camera Control via Event-Driven Graph Mining},
  author  = {Zhou, Keyu and Xu, Peng and Wu, Yahao and Chen, J. and Li, G. and Li, Shunlei},
  journal = {arXiv preprint arXiv:2602.20500},
  year    = {2026}
}`,
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    period: '2026.04',
    role: {
      zh: 'MARSS 2026 医疗 AI、机器人与 XR 国际暑期学校 & 黑客松',
      en: 'MARSS 2026 Summer School & Hackathon on AI, Robotics & XR in Medicine',
    },
    org: {
      zh: '中国科学院香港创新研究院 CAIR × 慕尼黑工业大学 (TUM)',
      en: 'CAIR (Chinese Academy of Sciences, HK) × Technical University of Munich (TUM)',
    },
    location: { zh: '深圳 & 香港', en: 'Shenzhen & Hong Kong' },
    highlight: { zh: 'OUTSTANDING ACHIEVEMENT', en: 'OUTSTANDING ACHIEVEMENT' },
    summary: {
      zh: '参与设计 Intelligent Conversational Agent for Medical User Interfaces，搭建 STT–LLM–TTS 语音交互管线，使用 Unity 构建医疗人机界面并与 Python 后端实时跨机通信，实现双机 VLM 超声图像智能分析与多轮对话。',
      en: 'Co-designed an Intelligent Conversational Agent for Medical User Interfaces: built an end-to-end STT–LLM–TTS pipeline bridging a Unity medical UI with a Python backend for dual-machine VLM ultrasound image analysis and dialogue.',
    },
    tags: ['Unity ↔ Python IPC', 'STT–LLM–TTS', 'VLM Ultrasound', 'Medical XR'],
    accent: 'emerald',
  },
  {
    period: '2025 – 2026',
    role: {
      zh: '校企合作研发：机器人辅助肝切除手术关键技术开发',
      en: 'Industry R&D: Autonomous Visual Perception & Planning for Robot-Assisted Hepatectomy',
    },
    org: {
      zh: '上海微创医疗机器人（集团）股份有限公司（联合课题 · 周期一年）',
      en: 'Shanghai MicroPort MedBot (Group) Co., Ltd. (1-Year Joint Project)',
    },
    location: { zh: '杭州 / 上海', en: 'Hangzhou / Shanghai' },
    summary: {
      zh: '参与《基于自主视觉感知与规划的机器人辅助肝切除手术关键技术开发》，围绕微创肝切除手术场景开展术中视觉感知与自主运动规划算法研发与系统联调。',
      en: 'Developing autonomous surgical scene perception and trajectory planning algorithms for laparoscopic robot-assisted liver resection in a one-year collaboration with MicroPort MedBot.',
    },
    tags: ['MicroPort MedBot', 'Surgical Perception', 'Autonomous Planning'],
    accent: 'cyan',
  },
  {
    period: '2026',
    role: {
      zh: '浙江省研究生科研创新基金项目（省级立项）',
      en: 'Provincial Graduate Scientific Research Innovation Fund (Funded Project)',
    },
    org: {
      zh: '面向双机协同手术辅助机器人多视角故障检测与自愈决策研究',
      en: 'Multi-View Fault Detection & Self-Healing Decision-Making for Dual-Arm Surgical Robots',
    },
    location: { zh: '杭州电子科技大学', en: 'Hangzhou Dianzi University' },
    highlight: { zh: '省级立项', en: 'Provincial Grant' },
    summary: {
      zh: '聚焦手术室多视角遮挡与复合异常工况，设计跨视角视觉故障诊断、大模型组合自愈策略与安全技能校验闭环架构。',
      en: 'Designing multi-view occlusion-resilient fault detection, compositional LLM recovery planning, and pre-execution safety validation for dual-arm surgical assistance.',
    },
    tags: ['Multi-View Fault Diagnosis', 'Self-Healing Policy', 'Safety Verification'],
    accent: 'rose',
  },
  {
    period: '2025 – 2026',
    role: {
      zh: '跨校科研协作：手术护士与内窥镜多智能体协同机器人平台',
      en: 'Joint Lab Platform: Multi-Agent Surgical Scrub-Nurse & Endoscope Control',
    },
    org: {
      zh: '与浙江大学机器人团队合作课题',
      en: 'In Collaboration with Zhejiang University Robotics Team',
    },
    location: { zh: '杭州', en: 'Hangzhou' },
    summary: {
      zh: '负责手术护士机器人的上位机控制架构设计与内窥镜机器人的术中目标识别与视觉跟踪模块，打通双机异步协同与实时状态同步。',
      en: 'Led the host-computer control architecture for the surgical scrub-nurse arm and real-time surgical instrument detection & tracking for the autonomous endoscope manipulator.',
    },
    tags: ['Multi-Agent Robotics', 'Host Control Software', 'Endoscope Tracking'],
    accent: 'cyan',
  },
];

export const SYSTEM_PROJECTS: SystemProject[] = [
  {
    name: { zh: '低空飞行小目标检测与追踪系统', en: 'Low-Altitude Small-Target Detection & Tracking' },
    metric: { zh: '检测 88% · 追踪 90%', en: '88% Det · 90% Track' },
    summary: {
      zh: '独立设计的复杂背景低空微弱目标检测与跨帧持续追踪管线，兼顾小目标特征增强与实时推理。',
      en: 'Independently built small-object detection and multi-frame tracking pipeline for cluttered low-altitude scenes.',
    },
    tags: ['Small-Target CV', 'Real-Time Tracking'],
  },
  {
    name: { zh: 'surgical-teleop · 手术遥操作套件', en: 'surgical-teleop · Surgical Toolkit' },
    metric: { zh: 'Open Source', en: 'Open Source' },
    summary: {
      zh: '面向医疗机械臂遥操作与视觉反馈联调的开源工程代码库。',
      en: 'Open-source surgical manipulator teleoperation and visual feedback integration codebase.',
    },
    tags: ['Teleoperation', 'Surgical Robotics'],
    url: 'https://github.com/wu-make/surgical-teleop',
  },
  {
    name: { zh: 'episode-diff · 轨迹数据对比工具', en: 'episode-diff · Robot Episode Inspector' },
    metric: { zh: 'Open Source', en: 'Open Source' },
    summary: {
      zh: '用于具身智能遥操作轨迹与策略回放差异诊断的轻量工程工具。',
      en: 'Lightweight trajectory diffing and diagnostics utility for embodied-AI demonstration episodes.',
    },
    tags: ['VLA Tooling', 'Trajectory Diff'],
    url: 'https://github.com/wu-make/episode-diff',
  },
  {
    name: { zh: '七类人脸微表情实时识别系统', en: '7-Class Facial Expression Recognition' },
    metric: { zh: '准确率 ~85%', en: '~85% Accuracy' },
    summary: {
      zh: '独立完成高兴、悲伤、惊讶、恐惧、愤怒、厌恶与自然七类表情的端到端训练与实时部署。',
      en: 'End-to-end 7-class facial affect recognition model and real-time inference app.',
    },
    tags: ['Deep Learning', 'Computer Vision'],
    url: 'https://github.com/wu-make/face_recognition',
  },
];

export const AWARDS: AwardItem[] = [
  {
    date: '2026.08',
    tier: { zh: '全国三等奖', en: 'National 3rd' },
    title: {
      zh: '第二十一届中国研究生电子设计竞赛 · 全国总决赛团队三等奖',
      en: '21st China Graduate Electronics Design Competition — National Finals 3rd Prize',
    },
    org: {
      zh: '作品：双机手术辅助机器人多视角故障检测与自愈系统',
      en: 'Project: Multi-View Fault Detection & Self-Healing System for Dual-Arm Surgical Robots',
    },
    accent: 'cyan',
  },
  {
    date: '2026.04',
    tier: { zh: 'Outstanding', en: 'Outstanding' },
    title: {
      zh: 'MARSS 2026 医疗 AI、机器人与 XR 国际暑校黑客松 · Outstanding Achievement',
      en: 'MARSS 2026 Hackathon — Outstanding Achievement (AI, Robotics & XR in Medicine)',
    },
    org: {
      zh: '中科院香港创新院 CAIR × 慕尼黑工业大学 TUM（深圳 / 香港）',
      en: 'CAIR (Chinese Academy of Sciences, HK) × Technical University of Munich (TUM)',
    },
    accent: 'emerald',
  },
  {
    date: '2025.10',
    tier: { zh: 'Best Poster', en: 'Best Poster' },
    title: {
      zh: 'IROS 2025 Workshop · Best Poster Award',
      en: 'IROS 2025 Workshop — Best Poster Award',
    },
    org: {
      zh: 'Embodied AI and Robotics for Future Scientific Discovery（杭州）',
      en: 'Embodied AI and Robotics for Future Scientific Discovery (Hangzhou)',
    },
    accent: 'rose',
  },
  {
    date: '2024.08',
    tier: { zh: '赛区一等奖', en: '1st Prize' },
    title: {
      zh: '第十八届 CIMC “西门子杯”中国智能制造挑战赛 · 华东四赛区一等奖',
      en: '18th CIMC "Siemens Cup" China Intelligent Manufacturing Challenge — East China 1st Prize',
    },
    org: {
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
      en: 'Jiangxi Provincial College Student Sci-Tech Innovation Competition — 1st Prize (Math Modeling)',
    },
    org: {
      zh: '江西省教育厅主办',
      en: 'Jiangxi Provincial Department of Education',
    },
    accent: 'emerald',
  },
  {
    date: '2023',
    tier: { zh: '赛区一等奖', en: '1st Prize' },
    title: {
      zh: '第十四届全国大学生数学竞赛（非数学类）· 江西赛区一等奖',
      en: '14th Chinese Mathematics Competitions (CMC, Non-Math) — 1st Prize (Jiangxi)',
    },
    org: {
      zh: '中国数学会主办',
      en: 'Chinese Mathematical Society',
    },
    accent: 'cyan',
  },
];

export const UI_COPY = {
  nav: {
    lab: { zh: '3D 实验室', en: 'Live Lab' },
    research: { zh: '科研论文', en: 'Research' },
    experience: { zh: '项目经历', en: 'Experience' },
    awards: { zh: '竞赛荣誉', en: 'Awards' },
  },
  hero: {
    status: { zh: '在线 · 杭州电子科技大学', en: 'ONLINE · HANGZHOU DIANZI UNIV.' },
    launchLab: { zh: '启动 WebHand-Teleop 3D 实验室', en: 'Launch WebHand-Teleop 3D Lab' },
    copyEmail: { zh: '复制邮箱', en: 'Copy Email' },
    copiedEmail: { zh: '已复制邮箱', en: 'Email Copied' },
    stageTitle: { zh: '实时双臂手术运动学仿真', en: 'LIVE DUAL-ARM KINEMATICS' },
    dragHint: { zh: '拖拽旋转视角', en: 'Drag to orbit' },
    modes: {
      rcm: { zh: 'RCM 视野跟踪', en: 'RCM Track' },
      dual: { zh: '双臂协同传递', en: 'Dual Handover' },
      heal: { zh: '故障自愈接管', en: 'Self-Healing' },
    },
  },
  sections: {
    labKicker: { zh: 'INTERACTIVE OPEN-SOURCE LAB', en: 'INTERACTIVE OPEN-SOURCE LAB' },
    labTitle: { zh: '开源 3D 交互实验室与工程作品', en: 'Interactive 3D Robotics Lab & Systems' },
    labSub: {
      zh: '无需安装，打开浏览器即可使用摄像头手势实时遥操作 3D 机械臂并采集双目 VLA 训练数据。',
      en: 'Zero-install browser studio for real-time hand-gesture 3D robot teleoperation and dual-camera VLA dataset capture.',
    },
    launchNow: { zh: '立即在线体验', en: 'Open Live Demo' },
    sourceCode: { zh: 'GitHub 源码', en: 'Source Code' },
    otherSystems: { zh: '其他代表性工程与开源仓库', en: 'Selected Engineering Systems & Repositories' },

    researchKicker: { zh: 'SELECTED PUBLICATIONS & PREPRINTS', en: 'SELECTED PUBLICATIONS & PREPRINTS' },
    researchTitle: { zh: '科研成果与论文', en: 'Research & Publications' },
    researchSub: {
      zh: '聚焦腹腔镜自主视野导航与双臂手术机器人故障自愈，所有关键指标均经真实机械臂离体/活体实验验证。',
      en: 'Focused on autonomous laparoscopic navigation and dual-arm surgical self-healing, validated on real robotic manipulators.',
    },
    copyBibtex: { zh: '复制 BibTeX', en: 'Copy BibTeX' },
    copiedBibtex: { zh: '已复制 BibTeX', en: 'BibTeX Copied' },

    expKicker: { zh: 'RESEARCH & INDUSTRY TIMELINE', en: 'RESEARCH & INDUSTRY TIMELINE' },
    expTitle: { zh: '科研课题与实践经历', en: 'Research & Industry Experience' },

    awardsKicker: { zh: 'SELECTED HONORS', en: 'SELECTED HONORS' },
    awardsTitle: { zh: '代表性奖项与荣誉', en: 'Selected Honors & Awards' },
  },
  footer: {
    builtNote: {
      zh: '纯前端静态部署于 GitHub Pages · Three.js 实时渲染',
      en: 'Static deployment on GitHub Pages · Real-time Three.js kinematics',
    },
    hangzhouTime: { zh: '杭州时间', en: 'HANGZHOU' },
  },
};
