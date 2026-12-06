const dataService = require('../../utils/dataService');

Page({
  data: {
    navMetrics: {
      statusBarHeight: 20,
      navBarHeight: 44,
      totalNavHeight: 64
    },
    work: null,
    siteConfig: {},
    desktopGuardVisible: false
  },

  guardTimer: null,

  onLoad(options) {
    const app = getApp();
    if (app && app.globalData && app.globalData.navMetrics) {
      this.setData({ navMetrics: app.globalData.navMetrics });
    }
    this.workId = options.id ? decodeURIComponent(options.id) : '';
    this.loadDetail();
  },

  onUnload() {
    if (this.guardTimer) clearTimeout(this.guardTimer);
  },

  async loadDetail() {
    const [work, siteConfig] = await Promise.all([
      dataService.getWorkById(this.workId),
      dataService.getSiteConfig()
    ]);
    this.setData({ work, siteConfig });
  },

  goBack() {
    const pages = getCurrentPages();
    if (pages.length > 1) {
      wx.navigateBack();
    } else {
      wx.reLaunch({ url: '/pages/index/index' });
    }
  },

  onTapImage(e) {
    const index = Number(e.currentTarget.dataset.index) || 0;
    const { work, siteConfig } = this.data;
    if (!work || !Array.isArray(work.images) || !work.images.length) return;

    const app = getApp();
    const shouldBlock =
      siteConfig.simulateDesktopGuard ||
      (siteConfig.desktopGuardEnabled && app && app.globalData && app.globalData.isDesktopClient);

    if (shouldBlock) {
      if (this.guardTimer) clearTimeout(this.guardTimer);
      this.setData({ desktopGuardVisible: true });
      this.guardTimer = setTimeout(() => {
        this.setData({ desktopGuardVisible: false });
      }, 2200);
      return;
    }

    wx.previewImage({
      current: work.images[index],
      urls: work.images
    });
  },

  onToggleLike() {
    const { work } = this.data;
    if (!work) return;
    const liked = dataService.toggleLike(work.id);
    this.setData({ 'work.liked': liked });
    wx.showToast({
      title: liked ? '已加入心仪收藏' : '已取消收藏',
      icon: 'none',
      duration: 1000
    });
  },

  openOrderForThisWork() {
    const orderFab = this.selectComponent('#orderFab');
    if (orderFab) {
      orderFab.openSheet(this.data.work ? this.data.work.title : '');
    }
  },

  onShareAppMessage() {
    const { work } = this.data;
    return {
      title: work ? `${work.title} · 品牌摄影作品` : '品牌摄影作品集',
      path: `/pages/detail/detail?id=${encodeURIComponent(work ? work.id : '')}`,
      imageUrl: work ? work.cover : ''
    };
  },

  onShareTimeline() {
    const { work } = this.data;
    return {
      title: work ? `${work.title} · 品牌摄影作品` : '品牌摄影作品集',
      imageUrl: work ? work.cover : ''
    };
  }
});
