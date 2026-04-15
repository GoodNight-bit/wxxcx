const BASE_URL = 'http://127.0.0.1:8080/daxueshengdazitong/';

function request(options) {
  const token = wx.getStorageSync('token') || '';
  return new Promise((resolve, reject) => {
    wx.request({
      url: BASE_URL + options.url,
      method: options.method || 'GET',
      data: options.data || {},
      header: Object.assign({
        'Content-Type': 'application/json;charset=UTF-8',
        Token: token
      }, options.header || {}),
      success(res) {
        const body = res.data || {};
        if (res.statusCode !== 200) {
          wx.showToast({ title: '接口异常', icon: 'none' });
          reject(res);
          return;
        }
        if (body.code === 0) {
          resolve(body);
          return;
        }
        if (body.code === 401) {
          wx.navigateTo({ url: '/pages/login/login' });
          reject(body);
          return;
        }
        wx.showToast({ title: body.msg || '请求失败', icon: 'none' });
        reject(body);
      },
      fail(err) {
        wx.showToast({ title: '网络异常', icon: 'none' });
        reject(err);
      }
    });
  });
}

function formatTime(value) {
  if (!value) {
    return '';
  }
  let text = String(value);
  // 检查是否是时间戳格式
  if (!isNaN(text) && text.length >= 10) {
    // 将时间戳转换为日期对象
    const date = new Date(Number(text));
    // 格式化日期为 MM-DD HH:MM
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${month}-${day} ${hours}:${minutes}`;
  }
  // 处理 ISO 8601 格式的时间字符串
  text = text.replace('T', ' ');
  return text.length >= 16 ? text.slice(5, 16) : text;
}

module.exports = {
  BASE_URL,
  request,
  formatTime
};
