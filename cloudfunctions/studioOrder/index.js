const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event) => {
  const { OPENID } = cloud.getWXContext();
  const { action, payload = {} } = event;

  if (action === 'create') {
    const name = String(payload.name || '').trim();
    const phone = String(payload.phone || '').trim();
    if (!name || !phone) {
      return { ok: false, message: '称呼和联系方式不能为空' };
    }

    const doc = {
      name,
      phone,
      category: String(payload.category || '拍摄全案').slice(0, 40),
      refWorkTitle: String(payload.refWorkTitle || '').slice(0, 80),
      schedule: String(payload.schedule || '').slice(0, 80),
      remark: String(payload.remark || '').slice(0, 400),
      status: 'pending',
      createdAt: payload.createdAt || new Date().toISOString().slice(0, 16).replace('T', ' '),
      clientOpenId: OPENID,
      serverTime: db.serverDate()
    };

    const res = await db.collection('orders').add({ data: doc });
    return { ok: true, id: res._id };
  }

  return { ok: false, message: '未知操作' };
};
