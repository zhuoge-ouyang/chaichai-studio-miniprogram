const appConfig = require('./config');

App({
  globalData: {
    navMetrics: {
      statusBarHeight: 20,
      navBarHeight: 44,
      totalNavHeight: 64,
      capsuleRightGap: 94,
      windowWidth: 375
    },
    isDesktopClient: false,
    platform: 'unknown',
    cloudReady: false,
    isAdmin: false
  },

  onLaunch() {
    this.initLayoutMetrics();
    this.initCloud();
  },

  /**
   * 计算顶部状态栏与微信胶囊按钮的精确安全区，兼容所有全面屏及电脑端微信
   */
  initLayoutMetrics() {
    try {
      const windowInfo = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync();
      const deviceInfo = wx.getDeviceInfo ? wx.getDeviceInfo() : wx.getSystemInfoSync();
      const statusBarHeight = windowInfo.statusBarHeight || 20;
      const windowWidth = windowInfo.windowWidth || 375;

      let navBarHeight = 44;
      let capsuleRightGap = 96;

      if (wx.getMenuButtonBoundingClientRect) {
        const menuRect = wx.getMenuButtonBoundingClientRect();
        if (menuRect && menuRect.height) {
          navBarHeight = (menuRect.top - statusBarHeight) * 2 + menuRect.height;
          capsuleRightGap = windowWidth - menuRect.left + 8;
        }
      }

      const platform = (deviceInfo.platform || 'unknown').toLowerCase();
      const isDesktopClient = platform === 'windows' || platform === 'mac';

      this.globalData.navMetrics = {
        statusBarHeight,
        navBarHeight: Math.max(44, navBarHeight),
        totalNavHeight: statusBarHeight + Math.max(44, navBarHeight),
        capsuleRightGap,
        windowWidth
      };
      this.globalData.platform = platform;
      this.globalData.isDesktopClient = isDesktopClient;
    } catch (err) {
      console.warn('初始化布局参数失败，使用默认安全区:', err);
    }
  },

  /**
   * 仅在开启 useCloud 且填写 cloudEnvId 时初始化微信云开发
   */
  initCloud() {
    if (!appConfig.useCloud) {
      this.globalData.cloudReady = false;
      this.globalData.isAdmin = !!appConfig.allowDemoAdmin;
      return;
    }

    if (!wx.cloud) {
      console.error('当前基础库不支持微信云开发，请升级基础库版本');
      return;
    }

    if (!appConfig.cloudEnvId) {
      console.warn('已开启 useCloud 但未填写 cloudEnvId，请在 config.js 中配置');
      return;
    }

    wx.cloud.init({
      env: appConfig.cloudEnvId,
      traceUser: true
    });
    this.globalData.cloudReady = true;
  }
});
