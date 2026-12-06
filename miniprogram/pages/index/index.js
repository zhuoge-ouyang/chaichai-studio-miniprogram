const dataService = require('../../utils/dataService');
const appConfig = require('../../config');

Page({
  data: {
    navMetrics: {
      statusBarHeight: 20,
      navBarHeight: 44,
      totalNavHeight: 64
    },
    siteConfig: {},
    categories: [],
    magazineRows: [],
    drawerOpen: false,
    expandedCategoryId: '',
    isAdmin: false,
    desktopGuardVisible: false,
    socialModal: {
      visible: false,
      title: '',
      value: '',
      tip: ''
    }
  },

  guardTimer: null,
  secretTapCount: 0,
  secretTapTimer: null,

  onLoad() {
    const app = getApp();
    if (app && app.globalData && app.globalData.navMetrics) {
      this.setData({ navMetrics: app.globalData.navMetrics });
    }
  },

  onShow() {
    this.loadPageData();
  },

  onUnload() {
    if (this.guardTimer) clearTimeout(this.guardTimer);
    if (this.secretTapTimer) clearTimeout(this.secretTapTimer);
  },

  async loadPageData() {
    const [siteConfig, categories, works, isAdmin] = await Promise.all([
      dataService.getSiteConfig(),
      dataService.getCategories(),
      dataService.getWorks(),
      dataService.checkIsAdmin()
    ]);

    const magazineRows = dataService.buildHomeMagazineRows(works);

    this.setData({
      siteConfig,
      categories,
      magazineRows,
      isAdmin
    });
  },

  noop() {},

  toggleDrawer() {
    this.setData({ drawerOpen: !this.data.drawerOpen });
  },

  closeDrawer() {
    this.setData({ drawerOpen: false });
  },

  onDrawerCategoryTap(e) {
    const { id, category, hasChildren } = e.currentTarget.dataset;
    if (hasChildren) {
      this.setData({
        expandedCategoryId: this.data.expandedCategoryId === id ? '' : id
      });
      return;
    }
    this.setData({ drawerOpen: false });
    wx.navigateTo({
      url: `/pages/gallery/gallery?category=${encodeURIComponent(category)}`
    });
  },

  navigateToCategory(e) {
    const { category, sub } = e.currentTarget.dataset;
    this.setData({ drawerOpen: false });
    let url = `/pages/gallery/gallery?category=${encodeURIComponent(category || 'All')}`;
    if (sub) {
      url += `&sub=${encodeURIComponent(sub)}`;
    }
    wx.navigateTo({ url });
  },

  goAllGallery() {
    wx.navigateTo({
      url: '/pages/gallery/gallery?category=All'
    });
  },

  onTapMagazineCell(e) {
    const workId = e.currentTarget.dataset.workId;
    const app = getApp();
    const { siteConfig } = this.data;

    // 电脑端微信防盗图拦截（或在后台开启了防盗图演示开关）
    const shouldBlock =
      siteConfig.simulateDesktopGuard ||
      (siteConfig.desktopGuardEnabled && app && app.globalData && app.globalData.isDesktopClient);

    if (shouldBlock) {
      this.showDesktopGuardToast();
      return;
    }

    wx.navigateTo({
      url: `/pages/detail/detail?id=${encodeURIComponent(workId)}`
    });
  },

  showDesktopGuardToast() {
    if (this.guardTimer) clearTimeout(this.guardTimer);
    this.setData({ desktopGuardVisible: true });
    this.guardTimer = setTimeout(() => {
      this.setData({ desktopGuardVisible: false });
    }, 2200);
  },

  onSocialTap(e) {
    const type = e.currentTarget.dataset.type;
    const cfg = this.data.siteConfig;

    if (type === 'phone') {
      if (!cfg.phone) {
        wx.showToast({ title: '暂未设置联系电话', icon: 'none' });
        return;
      }
      wx.makePhoneCall({ phoneNumber: String(cfg.phone) });
      return;
    }

    const modalMap = {
      weibo: {
        title: '官方微博',
        value: cfg.weiboName || '@BRAND_STUDIO',
        tip: '复制后打开微博 App 搜索即可关注最新大片'
      },
      wechat: {
        title: '制片客服微信',
        value: cfg.wechatId || 'Studio_Booking',
        tip: '复制微信号添加好友，一对一沟通档期与报价'
      },
      xiaohongshu: {
        title: '官方小红书',
        value: cfg.xiaohongshuName || '视觉工作室',
        tip: '复制后打开小红书搜索，查看更多幕后花絮与样片'
      },
      douyin: {
        title: '官方抖音',
        value: cfg.douyinName || 'BRAND_STUDIO',
        tip: '复制后打开抖音搜索，观看品牌形象片与动态花絮'
      }
    };

    const info = modalMap[type];
    if (info) {
      this.setData({
        socialModal: Object.assign({ visible: true }, info)
      });
    }
  },

  closeSocialModal() {
    this.setData({ 'socialModal.visible': false });
  },

  copySocialValue() {
    const val = this.data.socialModal.value;
    wx.setClipboardData({
      data: val,
      success: () => {
        wx.showToast({ title: '已复制到剪贴板', icon: 'success' });
        this.closeSocialModal();
      }
    });
  },

  onCopyrightTap() {
    this.secretTapCount += 1;
    if (this.secretTapTimer) clearTimeout(this.secretTapTimer);
    if (this.secretTapCount >= 3) {
      this.secretTapCount = 0;
      this.onSecretAdminTrigger();
      return;
    }
    this.secretTapTimer = setTimeout(() => {
      this.secretTapCount = 0;
    }, 800);
  },

  onSecretAdminTrigger() {
    if (this.data.isAdmin) {
      this.goAdminPage();
      return;
    }
    if (!appConfig.adminPasscode) {
      wx.showToast({ title: '仅限管理员账号访问', icon: 'none' });
      return;
    }
    wx.showModal({
      title: '管理员验证',
      editable: true,
      placeholderText: '请输入管理口令',
      success: (res) => {
        if (res.confirm && res.content === appConfig.adminPasscode) {
          this.goAdminPage();
        } else if (res.confirm) {
          wx.showToast({ title: '口令不正确', icon: 'none' });
        }
      }
    });
  },

  goAdminPage() {
    this.setData({ drawerOpen: false });
    wx.navigateTo({
      url: '/pages/admin/admin'
    });
  },

  onShareAppMessage() {
    const cfg = this.data.siteConfig;
    return {
      title: `${cfg.brandName || '品牌视觉'} · 作品集画册`,
      path: '/pages/index/index'
    };
  },

  onShareTimeline() {
    const cfg = this.data.siteConfig;
    return {
      title: `${cfg.brandName || '品牌视觉'} · 作品集画册`
    };
  }
});
