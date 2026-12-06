const appConfig = require('../config');
const demoData = require('./demoData');

const STORAGE_KEYS = {
  SITE_CONFIG: 'chaichai_site_config_v1',
  CATEGORIES: 'chaichai_categories_v1',
  WORKS: 'chaichai_works_v1',
  ORDERS: 'chaichai_orders_v1',
  LIKES: 'chaichai_likes_v1'
};

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function formatNow() {
  const d = new Date();
  const pad = (n) => (n < 10 ? '0' + n : '' + n);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatDate() {
  const d = new Date();
  const pad = (n) => (n < 10 ? '0' + n : '' + n);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function isCloudEnabled() {
  const app = getApp();
  return !!(appConfig.useCloud && app && app.globalData && app.globalData.cloudReady && wx.cloud);
}

function getLocal(key, fallback) {
  try {
    const val = wx.getStorageSync(key);
    if (val !== '' && val !== null && val !== undefined) {
      return val;
    }
  } catch (e) {
    console.warn('读取本地缓存失败:', key, e);
  }
  return deepClone(fallback);
}

function setLocal(key, value) {
  try {
    wx.setStorageSync(key, value);
  } catch (e) {
    console.warn('写入本地缓存失败:', key, e);
  }
}

/**
 * 获取站点全局配置（品牌名称、联系方式、Order 模式、防盗图开关）
 */
async function getSiteConfig() {
  if (isCloudEnabled()) {
    const db = wx.cloud.database();
    const res = await db.collection('site_config').doc('global').get().catch(() => null);
    if (res && res.data) {
      return Object.assign({}, demoData.DEFAULT_SITE_CONFIG, res.data);
    }
  }
  const local = getLocal(STORAGE_KEYS.SITE_CONFIG, demoData.DEFAULT_SITE_CONFIG);
  return Object.assign({}, demoData.DEFAULT_SITE_CONFIG, local);
}

/**
 * 保存站点全局配置
 */
async function saveSiteConfig(nextConfig) {
  const merged = Object.assign({}, demoData.DEFAULT_SITE_CONFIG, nextConfig);
  if (isCloudEnabled()) {
    await wx.cloud.callFunction({
      name: 'studioAdmin',
      data: { action: 'saveSiteConfig', payload: merged }
    });
  }
  setLocal(STORAGE_KEYS.SITE_CONFIG, merged);
  return merged;
}

/**
 * 获取分类菜单
 */
async function getCategories() {
  if (isCloudEnabled()) {
    const db = wx.cloud.database();
    const res = await db.collection('site_config').doc('categories').get().catch(() => null);
    if (res && res.data && Array.isArray(res.data.list) && res.data.list.length) {
      return res.data.list;
    }
  }
  return getLocal(STORAGE_KEYS.CATEGORIES, demoData.DEFAULT_CATEGORIES);
}

/**
 * 保存分类菜单
 */
async function saveCategories(categories) {
  if (isCloudEnabled()) {
    await wx.cloud.callFunction({
      name: 'studioAdmin',
      data: { action: 'saveCategories', payload: categories }
    });
  }
  setLocal(STORAGE_KEYS.CATEGORIES, categories);
  return categories;
}

/**
 * 获取作品列表（支持按分类、关键词筛选）
 */
async function getWorks(options = {}) {
  let list = [];
  if (isCloudEnabled()) {
    const db = wx.cloud.database();
    const res = await db.collection('works').orderBy('createdAt', 'desc').limit(100).get().catch(() => null);
    if (res && Array.isArray(res.data) && res.data.length) {
      list = res.data.map((item) => Object.assign({}, item, { id: item._id || item.id }));
    }
  }
  if (!list.length) {
    list = getLocal(STORAGE_KEYS.WORKS, demoData.DEFAULT_WORKS);
  }

  const likedSet = new Set(getLikedIds());
  list = list.map((item) => Object.assign({}, item, { liked: likedSet.has(item.id) }));

  const { category, subCategory, keyword, onlyFeatured } = options;

  if (onlyFeatured) {
    list = list.filter((w) => w.featuredOnHome !== false);
  }

  if (category && category !== 'All' && category !== '全部') {
    list = list.filter((w) => {
      const matchMain = w.category === category;
      const matchTag = Array.isArray(w.tags) && w.tags.some((t) => t.replace(/^#/, '') === category);
      return matchMain || matchTag;
    });
  }

  if (subCategory) {
    list = list.filter((w) => {
      const matchSub = w.subCategory === subCategory || w.photographer === subCategory;
      const matchTag = Array.isArray(w.tags) && w.tags.some((t) => t.includes(subCategory));
      return matchSub || matchTag;
    });
  }

  if (keyword && keyword.trim()) {
    const kw = keyword.trim().toLowerCase();
    list = list.filter((w) => {
      const text = [
        w.title || '',
        w.category || '',
        w.subCategory || '',
        w.photographer || '',
        w.description || '',
        ...(w.tags || [])
      ]
        .join(' ')
        .toLowerCase();
      return text.includes(kw);
    });
  }

  return list;
}

/**
 * 获取单条作品详情
 */
async function getWorkById(id) {
  const list = await getWorks();
  return list.find((w) => w.id === id) || list[0] || null;
}

/**
 * 保存或更新作品（供手机端管理后台调用）
 */
async function saveWork(workInput) {
  const isNew = !workInput.id;
  const work = Object.assign(
    {
      id: isNew ? `work_${Date.now()}` : workInput.id,
      title: '未命名作品',
      category: '拍摄全案',
      subCategory: '',
      tags: ['#A', '#拍摄全案'],
      cover: '',
      images: [],
      videoUrl: '',
      photographer: '',
      location: '',
      description: '',
      featuredOnHome: true,
      homeSpan: 'portrait',
      likes: 0,
      createdAt: formatDate()
    },
    workInput
  );

  if (!work.cover && work.images.length) {
    work.cover = work.images[0];
  }

  if (isCloudEnabled()) {
    const res = await wx.cloud.callFunction({
      name: 'studioAdmin',
      data: { action: 'saveWork', payload: work }
    });
    if (res && res.result && res.result.id) {
      work.id = res.result.id;
    }
  }

  const list = getLocal(STORAGE_KEYS.WORKS, demoData.DEFAULT_WORKS);
  const idx = list.findIndex((item) => item.id === work.id);
  if (idx >= 0) {
    list[idx] = work;
  } else {
    list.unshift(work);
  }
  setLocal(STORAGE_KEYS.WORKS, list);
  return work;
}

/**
 * 删除作品
 */
async function deleteWork(workId) {
  if (isCloudEnabled()) {
    await wx.cloud.callFunction({
      name: 'studioAdmin',
      data: { action: 'deleteWork', payload: { id: workId } }
    });
  }
  const list = getLocal(STORAGE_KEYS.WORKS, demoData.DEFAULT_WORKS).filter((item) => item.id !== workId);
  setLocal(STORAGE_KEYS.WORKS, list);
  return list;
}

/**
 * 点赞 / 收藏状态管理
 */
function getLikedIds() {
  return getLocal(STORAGE_KEYS.LIKES, []);
}

function toggleLike(workId) {
  const liked = getLikedIds();
  const idx = liked.indexOf(workId);
  let isLiked = false;
  if (idx >= 0) {
    liked.splice(idx, 1);
    isLiked = false;
  } else {
    liked.push(workId);
    isLiked = true;
  }
  setLocal(STORAGE_KEYS.LIKES, liked);
  return isLiked;
}

/**
 * 提交客户预约留资单（Order 表单）
 */
async function submitOrder(orderInput) {
  const order = {
    id: `order_${Date.now()}`,
    name: (orderInput.name || '').trim(),
    phone: (orderInput.phone || '').trim(),
    category: orderInput.category || '拍摄全案',
    refWorkTitle: orderInput.refWorkTitle || '',
    schedule: (orderInput.schedule || '').trim(),
    remark: (orderInput.remark || '').trim(),
    status: 'pending',
    createdAt: formatNow()
  };

  if (isCloudEnabled()) {
    await wx.cloud.callFunction({
      name: 'studioOrder',
      data: { action: 'create', payload: order }
    });
  }

  const list = getLocal(STORAGE_KEYS.ORDERS, demoData.DEFAULT_ORDERS);
  list.unshift(order);
  setLocal(STORAGE_KEYS.ORDERS, list);
  return order;
}

/**
 * 获取预约单列表（管理后台使用）
 */
async function getOrders() {
  if (isCloudEnabled()) {
    const res = await wx.cloud.callFunction({
      name: 'studioAdmin',
      data: { action: 'listOrders' }
    }).catch(() => null);
    if (res && res.result && Array.isArray(res.result.data)) {
      return res.result.data;
    }
  }
  return getLocal(STORAGE_KEYS.ORDERS, demoData.DEFAULT_ORDERS);
}

/**
 * 更新预约单跟进状态
 */
async function updateOrderStatus(orderId, status) {
  if (isCloudEnabled()) {
    await wx.cloud.callFunction({
      name: 'studioAdmin',
      data: { action: 'updateOrderStatus', payload: { id: orderId, status } }
    });
  }
  const list = getLocal(STORAGE_KEYS.ORDERS, demoData.DEFAULT_ORDERS).map((item) => {
    if (item.id === orderId) {
      return Object.assign({}, item, { status });
    }
    return item;
  });
  setLocal(STORAGE_KEYS.ORDERS, list);
  return list;
}

/**
 * 上传媒体文件（云模式自动上传至微信云存储；演示模式持久化到本地路径）
 */
async function uploadMediaFiles(tempFilePaths) {
  if (!Array.isArray(tempFilePaths) || !tempFilePaths.length) return [];

  if (isCloudEnabled()) {
    const tasks = tempFilePaths.map((filePath, idx) => {
      const extMatch = filePath.match(/\.([a-zA-Z0-9]+)$/);
      const ext = extMatch ? extMatch[1] : 'jpg';
      const cloudPath = `studio_works/${Date.now()}_${idx}.${ext}`;
      return wx.cloud.uploadFile({ cloudPath, filePath }).then((res) => res.fileID);
    });
    return Promise.all(tasks);
  }

  // 本地演示模式：尽量保存到小程序本地用户目录，确保重新进入后依然可见
  const fs = wx.getFileSystemManager ? wx.getFileSystemManager() : null;
  const saved = [];
  for (let i = 0; i < tempFilePaths.length; i++) {
    const src = tempFilePaths[i];
    if (src.startsWith('/assets/') || src.startsWith('cloud://') || src.startsWith('http')) {
      saved.push(src);
      continue;
    }
    if (fs && wx.env && wx.env.USER_DATA_PATH) {
      try {
        const extMatch = src.match(/\.([a-zA-Z0-9]+)$/);
        const ext = extMatch ? extMatch[1] : 'jpg';
        const dest = `${wx.env.USER_DATA_PATH}/work_${Date.now()}_${i}.${ext}`;
        fs.copyFileSync(src, dest);
        saved.push(dest);
        continue;
      } catch (e) {
        // 复制失败则回退使用原临时路径
      }
    }
    saved.push(src);
  }
  return saved;
}

/**
 * 校验当前微信号是否为管理员
 */
async function checkIsAdmin() {
  if (isCloudEnabled()) {
    try {
      const res = await wx.cloud.callFunction({
        name: 'studioAdmin',
        data: { action: 'checkAdmin' }
      });
      return !!(res && res.result && res.result.isAdmin);
    } catch (e) {
      return false;
    }
  }
  return !!appConfig.allowDemoAdmin;
}

/**
 * 重置为默认演示数据
 */
function resetDemoData() {
  Object.values(STORAGE_KEYS).forEach((k) => {
    try {
      wx.removeStorageSync(k);
    } catch (e) {
      // ignore
    }
  });
}

/**
 * 构造首页错落感杂志网格（复刻参考图 3 行 × 4 格的节奏排布）
 */
function buildHomeMagazineRows(works) {
  const featured = works.filter((w) => w.featuredOnHome !== false);
  const source = featured.length ? featured : works;
  if (!source.length) return [];

  // 参考图经典的 3 行 4 格视觉权重模板（每行总 flex 约为 5.3，高低错落、左右对齐）
  const rowTemplates = [
    [1.05, 0.95, 2.05, 1.15],
    [0.95, 1.95, 1.1, 1.2],
    [1.1, 0.95, 1.05, 2.0]
  ];

  // 从作品的封面及组图中收集不重复的视觉卡片，确保 12 格画廊饱满不空洞
  const pool = [];
  source.forEach((w) => {
    pool.push({
      workId: w.id,
      title: w.title,
      image: w.cover || (w.images && w.images[0]) || '',
      isLandscape: w.homeSpan === 'landscape'
    });
  });
  // 如果作品数量不足 12 个，从作品的组图里补充次图让 3 行杂志墙排满
  if (pool.length < 12) {
    source.forEach((w) => {
      if (Array.isArray(w.images)) {
        w.images.slice(1).forEach((img) => {
          if (pool.length < 12) {
            pool.push({
              workId: w.id,
              title: w.title,
              image: img,
              isLandscape: false
            });
          }
        });
      }
    });
  }

  // 仍不足 12 格时按已有项循环补齐展示墙
  let cursor = 0;
  while (pool.length < 12 && source.length > 0) {
    const w = source[cursor % source.length];
    pool.push({
      workId: w.id,
      title: w.title,
      image: w.cover,
      isLandscape: w.homeSpan === 'landscape'
    });
    cursor++;
  }

  // 尽量将横版图匹配到每行最宽的格子里，视觉比例最协调
  const landscapes = pool.filter((item) => item.isLandscape);
  const portraits = pool.filter((item) => !item.isLandscape);

  const pickItem = (needWide) => {
    if (needWide && landscapes.length) return landscapes.shift();
    if (!needWide && portraits.length) return portraits.shift();
    if (portraits.length) return portraits.shift();
    if (landscapes.length) return landscapes.shift();
    return pool[0];
  };

  return rowTemplates.map((weights, rowIndex) => ({
    rowId: `row_${rowIndex}`,
    cells: weights.map((flex, colIndex) => {
      const picked = pickItem(flex >= 1.8);
      return {
        cellId: `cell_${rowIndex}_${colIndex}`,
        flex,
        workId: picked.workId,
        title: picked.title,
        image: picked.image
      };
    })
  }));
}

module.exports = {
  getSiteConfig,
  saveSiteConfig,
  getCategories,
  saveCategories,
  getWorks,
  getWorkById,
  saveWork,
  deleteWork,
  getLikedIds,
  toggleLike,
  submitOrder,
  getOrders,
  updateOrderStatus,
  uploadMediaFiles,
  checkIsAdmin,
  resetDemoData,
  buildHomeMagazineRows
};
