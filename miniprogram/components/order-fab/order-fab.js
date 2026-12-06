const dataService = require('../../utils/dataService');

Component({
  properties: {
    showFab: {
      type: Boolean,
      value: true
    },
    refWorkTitle: {
      type: String,
      value: ''
    }
  },

  data: {
    visible: false,
    activeTab: 'form',
    submitting: false,
    siteConfig: {},
    categoryOptions: ['拍摄全案', '设计师品牌', '极简棚拍', '静物摄影', '视频拍摄/剪辑'],
    categoryIndex: 0,
    form: {
      name: '',
      phone: '',
      category: '拍摄全案',
      refWorkTitle: '',
      schedule: '',
      remark: ''
    }
  },

  lifetimes: {
    attached() {
      this.refreshMeta();
    }
  },

  methods: {
    noop() {},

    async refreshMeta() {
      const [siteConfig, categories] = await Promise.all([
        dataService.getSiteConfig(),
        dataService.getCategories()
      ]);
      const options = categories
        .map((c) => c.name)
        .filter((name) => name && name !== 'All' && name !== '全部');

      let defaultTab = 'form';
      if (siteConfig.orderMode === 'contact') {
        defaultTab = 'contact';
      }

      this.setData({
        siteConfig,
        activeTab: defaultTab,
        categoryOptions: options.length ? options : this.data.categoryOptions,
        'form.category': options.length ? options[0] : '拍摄全案'
      });
    },

    async openSheet(customRefTitle) {
      await this.refreshMeta();
      const refTitle = typeof customRefTitle === 'string' && customRefTitle
        ? customRefTitle
        : this.properties.refWorkTitle || '';
      this.setData({
        visible: true,
        'form.refWorkTitle': refTitle
      });
    },

    closeSheet() {
      this.setData({ visible: false });
    },

    switchTab(e) {
      this.setData({ activeTab: e.currentTarget.dataset.tab });
    },

    onInput(e) {
      const field = e.currentTarget.dataset.field;
      this.setData({
        [`form.${field}`]: e.detail.value
      });
    },

    onCategoryChange(e) {
      const index = Number(e.detail.value) || 0;
      this.setData({
        categoryIndex: index,
        'form.category': this.data.categoryOptions[index] || '拍摄全案'
      });
    },

    async submitForm() {
      const { form, submitting } = this.data;
      if (submitting) return;
      if (!form.name.trim()) {
        wx.showToast({ title: '请填写您的称呼', icon: 'none' });
        return;
      }
      if (!form.phone.trim()) {
        wx.showToast({ title: '请留下电话或微信号', icon: 'none' });
        return;
      }

      this.setData({ submitting: true });
      try {
        await dataService.submitOrder(form);
        wx.showToast({ title: '预约已提交', icon: 'success' });
        this.setData({
          visible: false,
          submitting: false,
          form: {
            name: '',
            phone: '',
            category: this.data.categoryOptions[0] || '拍摄全案',
            refWorkTitle: '',
            schedule: '',
            remark: ''
          }
        });
      } catch (err) {
        console.error('提交预约失败:', err);
        wx.showToast({ title: '提交失败，请重试', icon: 'none' });
        this.setData({ submitting: false });
      }
    },

    copyWechat() {
      const wechatId = this.data.siteConfig.wechatId;
      if (!wechatId) {
        wx.showToast({ title: '暂未设置微信号', icon: 'none' });
        return;
      }
      wx.setClipboardData({
        data: wechatId,
        success: () => {
          wx.showToast({ title: '已复制客服微信号', icon: 'success' });
        }
      });
    },

    makeCall() {
      const phone = this.data.siteConfig.phone;
      if (!phone) {
        wx.showToast({ title: '暂未设置联系电话', icon: 'none' });
        return;
      }
      wx.makePhoneCall({ phoneNumber: String(phone) });
    }
  }
});
