const chat = require('../../utils/private-chat.js');

Page({
  data: {
    list: []
  },
  onShow() {
    this.loadList();
  },
  openChat(e) {
    const id = e.currentTarget.dataset.id;
    const name = e.currentTarget.dataset.name || '';
    if (!id) {
      return;
    }
    wx.navigateTo({
      url: '/pages/privateChat/chat?targetUserId=' + id + '&targetUserName=' + encodeURIComponent(name)
    });
  },
  loadList() {
    chat.request({
      url: 'privatechat/contactList',
      method: 'GET'
    }).then((res) => {
      const list = (res.data || []).map((item) => Object.assign({}, item, {
        lastTimeText: chat.formatTime(item.lastTime)
      }));
      this.setData({ list });
    });
  }
});
