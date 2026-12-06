const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

// 正式上线时，可将甲方老板和运营人员的微信 OpenID 填入云数据库 site_config/admins 文档的 openids 数组，
// 或直接填在下方备用白名单中（两者取并集，方便灵活管理）
const FALLBACK_ADMIN_OPENIDS = [];

async function verifyAdmin(openId) {
  if (FALLBACK_ADMIN_OPENIDS.includes(openId)) {
    return true;
  }
  try {
    const res = await db.collection('site_config').doc('admins').get();
    const list = (res && res.data && res.data.openids) || [];
    return list.includes(openId);
  } catch (err) {
    return false;
  }
}

exports.main = async (event) => {
  const { OPENID } = cloud.getWXContext();
  const { action, payload = {} } = event;

  const isAdmin = await verifyAdmin(OPENID);

  if (action === 'checkAdmin') {
    return { ok: true, isAdmin, openid: OPENID };
  }

  if (!isAdmin) {
    return { ok: false, message: '无管理员权限', openid: OPENID };
  }

  switch (action) {
    case 'saveSiteConfig': {
      const data = Object.assign({}, payload, { updatedAt: db.serverDate() });
      delete data._id;
      await db.collection('site_config').doc('global').set({ data });
      return { ok: true };
    }

    case 'saveCategories': {
      await db.collection('site_config').doc('categories').set({
        data: { list: Array.isArray(payload) ? payload : [], updatedAt: db.serverDate() }
      });
      return { ok: true };
    }

    case 'saveWork': {
      const workData = Object.assign({}, payload, { updatedAt: db.serverDate() });
      const workId = workData.id || workData._id;
      delete workData._id;
      delete workData.id;

      if (workId && !String(workId).startsWith('work_')) {
        await db.collection('works').doc(workId).set({ data: workData });
        return { ok: true, id: workId };
      }
      const addRes = await db.collection('works').add({ data: workData });
      return { ok: true, id: addRes._id };
    }

    case 'deleteWork': {
      if (payload.id) {
        await db.collection('works').doc(payload.id).remove();
      }
      return { ok: true };
    }

    case 'listOrders': {
      const res = await db.collection('orders').orderBy('serverTime', 'desc').limit(100).get();
      const data = (res.data || []).map((item) => Object.assign({}, item, { id: item._id }));
      return { ok: true, data };
    }

    case 'updateOrderStatus': {
      if (payload.id) {
        await db.collection('orders').doc(payload.id).update({
          data: { status: payload.status || 'done', updatedAt: db.serverDate() }
        });
      }
      return { ok: true };
    }

    default:
      return { ok: false, message: '不支持的操作类型' };
  }
};
