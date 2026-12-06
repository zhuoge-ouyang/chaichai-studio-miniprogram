/**
 * 默认演示数据（开箱即用，无外部链接依赖，零裂图）
 */

const DEFAULT_SITE_CONFIG = {
  brandTitle: 'PHOTOGRAPHY',
  brandSubMark: 'A',
  brandName: 'CHAICHAI STUDIO',
  copyrightText: '© CHAICHAI STUDIO All Rights Reserved',
  poweredByText: 'powered by CHAICHAISTUDIO',
  phone: '13800138000',
  wechatId: 'Chaichai_Studio',
  weiboName: '@CHAICHAI_STUDIO',
  xiaohongshuName: 'CHAICHAI 视觉工作室',
  douyinName: 'CHAICHAI_STUDIO',
  // both: 预约表单 + 直连客服并存 | contact: 仅直连客服 | form: 仅预约表单
  orderMode: 'both',
  // 电脑端微信查看高清大图时开启防盗图弹窗拦截
  desktopGuardEnabled: true,
  // 仅用于开发/演示：开启后在手机端或模拟器也弹出“请使用手机端查看大图”便于甲方验收该功能
  simulateDesktopGuard: false
};

const DEFAULT_CATEGORIES = [
  { id: 'all', name: 'All', hasChildren: false, children: [] },
  { id: 'full-case', name: '拍摄全案', hasChildren: false, children: [] },
  { id: 'photographer', name: '摄影师', hasChildren: true, children: ['主理人 Lin', '签约摄影师 K', '外景视觉组'] },
  { id: 'minimal', name: '极简', hasChildren: true, children: ['棚拍极简', '建筑光影'] },
  { id: 'designer', name: '设计师品牌', hasChildren: true, children: ['26 SS 春夏', '27 SS 预览', 'Lookbook 全案'] },
  { id: 'unisex', name: '中性', hasChildren: true, children: ['廓形西装', '无性别叙事'] },
  { id: 'girlish', name: '少女', hasChildren: true, children: ['自然外景', '胶片清新'] },
  { id: 'korean', name: '韩调', hasChildren: true, children: ['海岸松弛感', '轻法式氛围'] },
  { id: 'menswear', name: '男装', hasChildren: true, children: ['先锋剪裁', '都市通勤'] },
  { id: 'still-life', name: '静物摄影', hasChildren: true, children: ['皮具箱包', '香氛美妆'] },
  { id: 'polaroid', name: '宝丽来摄影', hasChildren: false, children: [] },
  { id: 'new-media', name: '新媒体创意内容', hasChildren: true, children: ['小红书视觉种草', '品牌战役海报'] },
  { id: 'video', name: '视频拍摄/剪辑', hasChildren: true, children: ['品牌形象片', '秀场与幕后花絮'] }
];

const DEFAULT_WORKS = [
  {
    id: 'work_001',
    title: 'PUKI | 26 SS',
    category: '拍摄全案',
    subCategory: '26 SS 春夏',
    tags: ['#A', '#拍摄全案', '#设计师品牌'],
    cover: '/assets/demo/demo_minimal_1.jpg',
    images: [
      '/assets/demo/demo_minimal_1.jpg',
      '/assets/demo/demo_studio_3.jpg',
      '/assets/demo/demo_unisex_6.jpg'
    ],
    videoUrl: '',
    photographer: '主理人 Lin',
    location: '上海 · 安福路自然光影棚',
    description: '以克制的灰白建筑光影呈现 26 SS 羊毛与针织廓形，弱化多余布景，让面料肌理与肢体线条成为视觉中心。',
    featuredOnHome: true,
    homeSpan: 'portrait',
    likes: 128,
    createdAt: '2026-11-28'
  },
  {
    id: 'work_002',
    title: 'STARROOM | 27 SS',
    category: '拍摄全案',
    subCategory: '自然外景',
    tags: ['#A', '#拍摄全案', '#少女'],
    cover: '/assets/demo/demo_meadow_2.jpg',
    images: [
      '/assets/demo/demo_meadow_2.jpg',
      '/assets/demo/demo_korean_4.jpg',
      '/assets/demo/demo_minimal_1.jpg'
    ],
    videoUrl: '',
    photographer: '外景视觉组',
    location: '杭州 · 林间草坡自然光',
    description: '35mm 胶片质感户外大片，捕捉午后穿过松林的斑驳日光，传递松弛自在的春夏生命力。',
    featuredOnHome: true,
    homeSpan: 'landscape',
    likes: 164,
    createdAt: '2026-11-25'
  },
  {
    id: 'work_003',
    title: 'SORA ARCHIVE | 26 AW',
    category: '极简',
    subCategory: '棚拍极简',
    tags: ['#A', '#极简', '#设计师品牌'],
    cover: '/assets/demo/demo_studio_3.jpg',
    images: [
      '/assets/demo/demo_studio_3.jpg',
      '/assets/demo/demo_minimal_1.jpg',
      '/assets/demo/demo_still_5.jpg'
    ],
    videoUrl: '',
    photographer: '主理人 Lin',
    location: '上海 · 西岸艺术空间',
    description: '高对比度的黑白灰静谧空间，雕塑感黑色皮质沙发与象牙白肌理长裙构成强烈视觉张力。',
    featuredOnHome: true,
    homeSpan: 'landscape',
    likes: 96,
    createdAt: '2026-11-20'
  },
  {
    id: 'work_004',
    title: 'MUSE COAST | 26 SS',
    category: '韩调',
    subCategory: '海岸松弛感',
    tags: ['#A', '#韩调', '#拍摄全案'],
    cover: '/assets/demo/demo_korean_4.jpg',
    images: [
      '/assets/demo/demo_korean_4.jpg',
      '/assets/demo/demo_meadow_2.jpg',
      '/assets/demo/demo_studio_3.jpg'
    ],
    videoUrl: '',
    photographer: '签约摄影师 K',
    location: '青岛 · 礁石海岸线',
    description: '阴天散射光下的清透雾蓝与奶油白碰撞，精准拿捏韩国独立设计师品牌特有的空气感与叙事节奏。',
    featuredOnHome: true,
    homeSpan: 'portrait',
    likes: 142,
    createdAt: '2026-11-16'
  },
  {
    id: 'work_005',
    title: 'ATELIER OBJECTS | 静物策展',
    category: '静物摄影',
    subCategory: '皮具箱包',
    tags: ['#A', '#静物摄影', '#新媒体创意内容'],
    cover: '/assets/demo/demo_still_5.jpg',
    images: [
      '/assets/demo/demo_still_5.jpg',
      '/assets/demo/demo_studio_3.jpg',
      '/assets/demo/demo_minimal_1.jpg'
    ],
    videoUrl: '',
    photographer: '签约摄影师 K',
    location: '上海 · 静物光影实验室',
    description: '洞石体块、雾面琥珀香氛与哑光小牛皮手袋在晨光投影中对话，兼顾电商主图清晰度与杂志级审美。',
    featuredOnHome: true,
    homeSpan: 'portrait',
    likes: 87,
    createdAt: '2026-11-11'
  },
  {
    id: 'work_006',
    title: 'NOIR FORM | 26 AW',
    category: '中性',
    subCategory: '廓形西装',
    tags: ['#A', '#中性', '#男装'],
    cover: '/assets/demo/demo_unisex_6.jpg',
    images: [
      '/assets/demo/demo_unisex_6.jpg',
      '/assets/demo/demo_minimal_1.jpg',
      '/assets/demo/demo_still_5.jpg'
    ],
    videoUrl: '',
    photographer: '主理人 Lin',
    location: '北京 · 清水混凝土美术馆',
    description: '利落的炭灰羊毛西装遇上流动丝绸衬衫，以极简建筑几何阴影勾勒克制而有力量的无性别风格。',
    featuredOnHome: true,
    homeSpan: 'portrait',
    likes: 113,
    createdAt: '2026-11-05'
  },
  {
    id: 'work_007',
    title: 'LINEN POETRY | 26 SS',
    category: '设计师品牌',
    subCategory: 'Lookbook 全案',
    tags: ['#A', '#设计师品牌', '#极简'],
    cover: '/assets/demo/demo_minimal_1.jpg',
    images: [
      '/assets/demo/demo_minimal_1.jpg',
      '/assets/demo/demo_korean_4.jpg',
      '/assets/demo/demo_meadow_2.jpg'
    ],
    videoUrl: '',
    photographer: '主理人 Lin',
    location: '上海 · 极简白棚',
    description: '为独立设计师女装定制的整季画册视觉，覆盖画册大图、小红书竖版宣发与电商详情首屏。',
    featuredOnHome: true,
    homeSpan: 'portrait',
    likes: 75,
    createdAt: '2026-10-29'
  },
  {
    id: 'work_008',
    title: 'POLAROID DIARY | 幕后记',
    category: '宝丽来摄影',
    subCategory: '',
    tags: ['#A', '#宝丽来摄影', '#视频拍摄/剪辑'],
    cover: '/assets/demo/demo_still_5.jpg',
    images: [
      '/assets/demo/demo_still_5.jpg',
      '/assets/demo/demo_unisex_6.jpg',
      '/assets/demo/demo_meadow_2.jpg'
    ],
    videoUrl: '',
    photographer: '外景视觉组',
    location: '杭州 · 拍摄现场',
    description: '一次成像相纸独有的温润颗粒与边缘显影，记录品牌大秀与商业拍摄之外最真实的情绪切面。',
    featuredOnHome: true,
    homeSpan: 'portrait',
    likes: 64,
    createdAt: '2026-10-22'
  }
];

const DEFAULT_ORDERS = [
  {
    id: 'order_demo_001',
    name: '林小姐（示例客户）',
    phone: '13912345678',
    category: '拍摄全案',
    refWorkTitle: 'PUKI | 26 SS',
    schedule: '下月中旬',
    remark: '26秋冬设计师女装约 18 套 Look，需要棚拍+静物搭配。',
    status: 'pending',
    createdAt: '2026-12-06 18:30'
  }
];

module.exports = {
  DEFAULT_SITE_CONFIG,
  DEFAULT_CATEGORIES,
  DEFAULT_WORKS,
  DEFAULT_ORDERS
};
