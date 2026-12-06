const dataService = require('../../utils/dataService');

Page({
  data: {
    navMetrics: {
      statusBarHeight: 20,
      navBarHeight: 44,
      totalNavHeight: 64
    },
    headerPlaceholderPx: 108,
    pageTitle: '摄影摄像',
    categories: [],
    activeCategory: 'All',
    activeSubCategory: '',
    scrollIntoId: '',
    dropdownOpen: false,
    searchOpen: false,
    keyword: '',
    layoutMode: 'grid', // 'grid' 双列 | 'single' 单列大片
    works: []
  },

  onLoad(options) {
    const app = getApp();
    const navMetrics = (app && app.globalData && app.globalData.navMetrics) || this.data.navMetrics;
    const activeCategory = options.category ? decodeURIComponent(options.category) : 'All';
    const activeSubCategory = options.sub ? decodeURIComponent(options.sub) : '';

    this.setData(
      {
        navMetrics,
        activeCategory,
        activeSubCategory
      },
      () => {
        this.recalcHeaderHeight();
        this.loadData();
      }
    );
  },

  onShow() {
    if (this.data.categories.length) {
      this.loadData();
    }
  },

  noop() {},

  recalcHeaderHeight() {
    let extra = 44; // Tab 栏 88rpx ≈ 44px
    if (this.data.searchOpen) extra += 50;
    if (this.data.activeSubCategory) extra += 34;
    this.setData({
      headerPlaceholderPx: this.data.navMetrics.totalNavHeight + extra
    });
  },

  async loadData() {
    const [categories, works] = await Promise.all([
      dataService.getCategories(),
      dataService.getWorks({
        category: this.data.activeCategory,
        subCategory: this.data.activeSubCategory,
        keyword: this.data.keyword
      })
    ]);

    const matchedCat = categories.find((c) => c.name === this.data.activeCategory);
    this.setData({
      categories,
      works,
      scrollIntoId: matchedCat ? `tab_${matchedCat.id}` : ''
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

  selectCategory(e) {
    const category = e.currentTarget.dataset.category;
    this.setData(
      {
        activeCategory: category,
        activeSubCategory: '',
        dropdownOpen: false
      },
      () => {
        this.recalcHeaderHeight();
        this.loadData();
      }
    );
  },

  selectCategoryFromDropdown(e) {
    this.selectCategory(e);
  },

  toggleDropdown() {
    this.setData({ dropdownOpen: !this.data.dropdownOpen });
  },

  toggleSearch() {
    const next = !this.data.searchOpen;
    this.setData(
      {
        searchOpen: next,
        dropdownOpen: false
      },
      () => {
        this.recalcHeaderHeight();
      }
    );
  },

  closeSearch() {
    this.setData(
      {
        searchOpen: false,
        keyword: ''
      },
      () => {
        this.recalcHeaderHeight();
        this.loadData();
      }
    );
  },

  onSearchInput(e) {
    this.setData({ keyword: e.detail.value }, () => {
      this.loadData();
    });
  },

  clearSearch() {
    this.setData({ keyword: '' }, () => {
      this.loadData();
    });
  },

  doFilter() {
    this.loadData();
  },

  clearSubCategory() {
    this.setData({ activeSubCategory: '' }, () => {
      this.recalcHeaderHeight();
      this.loadData();
    });
  },

  resetAllFilters() {
    this.setData(
      {
        activeCategory: 'All',
        activeSubCategory: '',
        keyword: '',
        searchOpen: false,
        dropdownOpen: false
      },
      () => {
        this.recalcHeaderHeight();
        this.loadData();
      }
    );
  },

  toggleLayoutMode() {
    this.setData({
      layoutMode: this.data.layoutMode === 'grid' ? 'single' : 'grid'
    });
  },

  onToggleLike(e) {
    const id = e.currentTarget.dataset.id;
    const liked = dataService.toggleLike(id);
    const works = this.data.works.map((w) => {
      if (w.id === id) {
        return Object.assign({}, w, { liked });
      }
      return w;
    });
    this.setData({ works });
    wx.showToast({
      title: liked ? '已加入心仪收藏' : '已取消收藏',
      icon: 'none',
      duration: 1000
    });
  },

  goDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/detail/detail?id=${encodeURIComponent(id)}`
    });
  },

  onShareAppMessage() {
    return {
      title: `品牌摄影作品集 · ${this.data.activeCategory}`,
      path: `/pages/gallery/gallery?category=${encodeURIComponent(this.data.activeCategory)}`
    };
  }
});
