const dataService = require('../../utils/dataService');
const appConfig = require('../../config');

function createEmptyWorkForm(defaultCategory) {
  return {
    id: '',
    title: '',
    category: defaultCategory || '拍摄全案',
    tagsText: 'A ' + (defaultCategory || '拍摄全案'),
    photographer: '',
    location: '',
    description: '',
    images: [],
    featuredOnHome: true,
    homeSpan: 'portrait'
  };
}

Page({
  data: {
    navMetrics: {
      statusBarHeight: 20,
      navBarHeight: 44,
      totalNavHeight: 64
    },
    isCloud: false,
    activeTab: 'works',
    works: [],
    orders: [],
    pendingOrderCount: 0,
    categories: [],
    categoryNames: ['拍摄全案'],
    siteForm: {},
    editingWork: false,
    workForm: createEmptyWorkForm('拍摄全案'),
    workCategoryIndex: 0,
    newCatName: '',
    newCatChildren: '',
    saving: false
  },

  onLoad() {
    const app = getApp();
    if (app && app.globalData && app.globalData.navMetrics) {
      this.setData({ navMetrics: app.globalData.navMetrics });
    }
    this.setData({
      isCloud: !!(appConfig.useCloud && app && app.globalData && app.globalData.cloudReady)
    });
    this.loadAll();
  },

  async loadAll() {
    const [works, orders, categories, siteForm] = await Promise.all([
      dataService.getWorks(),
      dataService.getOrders(),
      dataService.getCategories(),
      dataService.getSiteConfig()
    ]);

    const categoryNames = categories
      .map((c) => c.name)
      .filter((name) => name && name !== 'All' && name !== '全部');

    const pendingOrderCount = orders.filter((o) => o.status !== 'done').length;

    const formattedCategories = categories.map((c) =>
      Object.assign({}, c, {
        childrenText: Array.isArray(c.children) && c.children.length ? c.children.join(' / ') : ''
      })
    );

    this.setData({
      works,
      orders,
      pendingOrderCount,
      categories: formattedCategories,
      categoryNames: categoryNames.length ? categoryNames : ['拍摄全案'],
      siteForm
    });
  },

  goBack() {
    const pages = getCurrentPages();
    if (pages.length > 1) {
      wx.navigateBack();
    } else {
      wx.reLaunch({ url: '/pages/index/index' });
    }
  },

  switchTab(e) {
    this.setData({
      activeTab: e.currentTarget.dataset.tab,
      editingWork: false
    });
  },

  /* ==================== 作品发布与管理 ==================== */
  startNewWork() {
    const defaultCat = this.data.categoryNames[0] || '拍摄全案';
    this.setData({
      editingWork: true,
      workCategoryIndex: 0,
      workForm: createEmptyWorkForm(defaultCat)
    });
  },

  editExistingWork(e) {
    const id = e.currentTarget.dataset.id;
    const target = this.data.works.find((w) => w.id === id);
    if (!target) return;

    const idx = Math.max(0, this.data.categoryNames.indexOf(target.category));
    const tagsText = Array.isArray(target.tags)
      ? target.tags.map((t) => t.replace(/^#/, '')).join(' ')
      : '';

    this.setData({
      editingWork: true,
      workCategoryIndex: idx,
      workForm: {
        id: target.id,
        title: target.title || '',
        category: target.category || this.data.categoryNames[0],
        tagsText,
        photographer: target.photographer || '',
        location: target.location || '',
        description: target.description || '',
        images: Array.isArray(target.images) ? [...target.images] : (target.cover ? [target.cover] : []),
        featuredOnHome: target.featuredOnHome !== false,
        homeSpan: target.homeSpan || 'portrait'
      }
    });
  },

  cancelEditWork() {
    this.setData({ editingWork: false });
  },

  onWorkInput(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({ [`workForm.${field}`]: e.detail.value });
  },

  onWorkCategoryChange(e) {
    const index = Number(e.detail.value) || 0;
    const category = this.data.categoryNames[index] || '拍摄全案';
    this.setData({
      workCategoryIndex: index,
      'workForm.category': category
    });
  },

  onToggleFeatured(e) {
    this.setData({ 'workForm.featuredOnHome': !!e.detail.value });
  },

  onToggleLandscape(e) {
    this.setData({ 'workForm.homeSpan': e.detail.value ? 'landscape' : 'portrait' });
  },

  chooseWorkImages() {
    const remain = Math.max(1, 9 - this.data.workForm.images.length);
    wx.chooseMedia({
      count: remain,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      sizeType: ['compressed', 'original'],
      success: (res) => {
        const picked = (res.tempFiles || []).map((f) => f.tempFilePath);
        this.setData({
          'workForm.images': this.data.workForm.images.concat(picked)
        });
      }
    });
  },

  previewFormImage(e) {
    const src = e.currentTarget.dataset.src;
    wx.previewImage({
      current: src,
      urls: this.data.workForm.images
    });
  },

  removeFormImage(e) {
    const idx = Number(e.currentTarget.dataset.index);
    const next = this.data.workForm.images.filter((_, i) => i !== idx);
    this.setData({ 'workForm.images': next });
  },

  async submitWorkForm() {
    const { workForm, saving } = this.data;
    if (saving) return;

    if (!workForm.images.length) {
      wx.showToast({ title: '请至少选择 1 张样片', icon: 'none' });
      return;
    }
    if (!workForm.title.trim()) {
      wx.showToast({ title: '请填写作品标题', icon: 'none' });
      return;
    }

    this.setData({ saving: true });
    wx.showLoading({ title: '保存作品中...' });
    try {
      const uploadedImages = await dataService.uploadMediaFiles(workForm.images);
      const rawTags = (workForm.tagsText || '')
        .split(/[\s,，、]+/)
        .map((t) => t.trim())
        .filter(Boolean);
      const tags = rawTags.length
        ? rawTags.map((t) => (t.startsWith('#') ? t : `#${t}`))
        : [`#${workForm.category}`];

      await dataService.saveWork({
        id: workForm.id || undefined,
        title: workForm.title.trim(),
        category: workForm.category,
        tags,
        cover: uploadedImages[0],
        images: uploadedImages,
        photographer: workForm.photographer.trim(),
        location: workForm.location.trim(),
        description: workForm.description.trim(),
        featuredOnHome: workForm.featuredOnHome,
        homeSpan: workForm.homeSpan
      });

      wx.hideLoading();
      wx.showToast({ title: '发布成功', icon: 'success' });
      this.setData({ editingWork: false, saving: false });
      this.loadAll();
    } catch (err) {
      console.error('保存作品失败:', err);
      wx.hideLoading();
      wx.showToast({ title: '保存失败，请重试', icon: 'none' });
      this.setData({ saving: false });
    }
  },

  async toggleWorkHome(e) {
    const id = e.currentTarget.dataset.id;
    const target = this.data.works.find((w) => w.id === id);
    if (!target) return;
    await dataService.saveWork(
      Object.assign({}, target, { featuredOnHome: target.featuredOnHome === false })
    );
    wx.showToast({ title: '已更新首页展示状态', icon: 'none' });
    this.loadAll();
  },

  removeWork(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认删除',
      content: '删除后该作品将从首页和分类页移除，确定继续？',
      confirmColor: '#D9534F',
      success: async (res) => {
        if (res.confirm) {
          await dataService.deleteWork(id);
          wx.showToast({ title: '已删除', icon: 'success' });
          this.loadAll();
        }
      }
    });
  },

  /* ==================== 预约客户管理 ==================== */
  callClient(e) {
    const phone = String(e.currentTarget.dataset.phone || '').trim();
    if (!phone) return;
    if (/^[\d-+]{7,}$/.test(phone)) {
      wx.makePhoneCall({ phoneNumber: phone });
    } else {
      wx.setClipboardData({
        data: phone,
        success: () => wx.showToast({ title: '已复制联系方式', icon: 'success' })
      });
    }
  },

  async toggleOrderStatus(e) {
    const { id, status } = e.currentTarget.dataset;
    await dataService.updateOrderStatus(id, status);
    wx.showToast({ title: status === 'done' ? '已标记为已跟进' : '已恢复待联系', icon: 'none' });
    this.loadAll();
  },

  /* ==================== 分类菜单管理 ==================== */
  onNewCatNameInput(e) {
    this.setData({ newCatName: e.detail.value });
  },

  onNewCatChildrenInput(e) {
    this.setData({ newCatChildren: e.detail.value });
  },

  async addCategory() {
    const name = this.data.newCatName.trim();
    if (!name) {
      wx.showToast({ title: '请输入分类名称', icon: 'none' });
      return;
    }
    if (this.data.categories.some((c) => c.name === name)) {
      wx.showToast({ title: '该分类已存在', icon: 'none' });
      return;
    }

    const children = this.data.newCatChildren
      .split(/[,，、]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const next = this.data.categories.concat([
      {
        id: `cat_${Date.now()}`,
        name,
        hasChildren: children.length > 0,
        children
      }
    ]);

    await dataService.saveCategories(next);
    this.setData({ newCatName: '', newCatChildren: '' });
    wx.showToast({ title: '已新增分类', icon: 'success' });
    this.loadAll();
  },

  deleteCategory(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '删除分类',
      content: '仅从菜单中移除该分类，不会删除已有作品，确定吗？',
      success: async (res) => {
        if (res.confirm) {
          const next = this.data.categories.filter((c) => c.id !== id);
          await dataService.saveCategories(next);
          wx.showToast({ title: '已移除', icon: 'none' });
          this.loadAll();
        }
      }
    });
  },

  /* ==================== 品牌与开关设置 ==================== */
  onSiteInput(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({ [`siteForm.${field}`]: e.detail.value });
  },

  onSiteSwitch(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({ [`siteForm.${field}`]: !!e.detail.value });
  },

  setOrderMode(e) {
    this.setData({ 'siteForm.orderMode': e.currentTarget.dataset.mode });
  },

  async saveSiteSettings() {
    this.setData({ saving: true });
    try {
      await dataService.saveSiteConfig(this.data.siteForm);
      wx.showToast({ title: '品牌设置已生效', icon: 'success' });
    } catch (err) {
      console.error('保存配置失败:', err);
      wx.showToast({ title: '保存失败', icon: 'none' });
    } finally {
      this.setData({ saving: false });
    }
  },

  confirmResetDemo() {
    wx.showModal({
      title: '恢复初始演示数据',
      content: '将清空你在本地演示中修改的作品、预约单和设置并恢复默认样片，是否继续？',
      confirmColor: '#D9534F',
      success: (res) => {
        if (res.confirm) {
          dataService.resetDemoData();
          wx.showToast({ title: '已恢复默认演示数据', icon: 'success' });
          this.loadAll();
        }
      }
    });
  }
});
