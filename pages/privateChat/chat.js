const chat = require('../../utils/private-chat.js');

Page({
  data: {
    targetUserId: '',
    targetUserName: '用户私聊',
    list: [],
    content: '',
    scrollIntoView: '',
    userInfo: {}
  },
  onLoad(options) {
    const targetUserId = options.targetUserId || '';
    const targetUserName = options.targetUserName ? decodeURIComponent(options.targetUserName) : '私聊';
    this.setData({ targetUserId, targetUserName });
    wx.setNavigationBarTitle({ title: targetUserName });
    this.getUserInfo();
    this.loadMessages();
    this.startTimer();
  },
  getUserInfo() {
    // 从本地存储中获取用户信息
    let userInfo = wx.getStorageSync('userInfo') || {};
    // 处理头像字段，确保userInfo.photo存在
    if (userInfo.userPhoto) {
      userInfo.photo = userInfo.userPhoto;
    }
    // 如果userInfo中没有photo，则从本地存储中单独获取photo
    if (!userInfo.photo) {
      userInfo.photo = wx.getStorageSync('photo') || '';
    }
    // 尝试从服务器获取最新的用户信息
    this.fetchUserInfo();
    this.setData({ userInfo });
  },
  fetchUserInfo() {
    const tableName = wx.getStorageSync('nowTable') || '';
    if (tableName) {
      chat.request({
        url: tableName + '/session',
        method: 'GET'
      }).then((res) => {
        let userInfo = res.data || {};
        // 处理头像字段，确保userInfo.photo存在
        if (userInfo.userPhoto) {
          userInfo.photo = userInfo.userPhoto;
        }
        // 保存用户信息到本地存储
        wx.setStorageSync('userInfo', userInfo);
        // 单独保存photo字段
        if (userInfo.photo) {
          wx.setStorageSync('photo', userInfo.photo);
        }
        // 更新页面数据
        this.setData({ userInfo });
      });
    }
  },
  onShow() {
    if (this.data.targetUserId) {
      this.loadMessages();
      this.startTimer();
    }
  },
  onUnload() {
    this.clearTimer();
    // 重置导航栏标题
    wx.setNavigationBarTitle({ title: '私聊' });
  },
  onHide() {
    this.clearTimer();
  },
  onInput(e) {
    this.setData({ content: e.detail.value });
  },
  loadMessages() {
    if (!this.data.targetUserId) {
      return;
    }
    const selfId = Number(wx.getStorageSync('userId'));
    chat.request({
      url: 'privatechat/messages',
      method: 'GET',
      data: { targetUserId: this.data.targetUserId }
    }).then((res) => {
      const payload = res.data || {};
      const list = (payload.list || []).map((item) => ({
        id: item.id,
        isSelf: Number(item.sendUserId) === selfId,
        messageContent: item.messageContent,
        sendUserPhoto: item.sendUserPhoto,
        displayTime: chat.formatTime(item.createTime)
      }));
      const scrollIntoView = list.length ? 'msg-' + list[list.length - 1].id : '';
      if (payload.targetUserName) {
        wx.setNavigationBarTitle({ title: payload.targetUserName });
      }
      this.setData({
        list,
        scrollIntoView
      });
    });
  },
  sendMessage() {
    const content = (this.data.content || '').trim();
    if (!content) {
      return;
    }
    chat.request({
      url: 'privatechat/send',
      method: 'POST',
      data: {
        targetUserId: this.data.targetUserId,
        content
      }
    }).then(() => {
      this.setData({ content: '' });
      this.loadMessages();
    });
  },
  startTimer() {
    this.clearTimer();
    this.timer = setInterval(() => {
      this.loadMessages();
    }, 3000);
  },
  clearTimer() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
});
