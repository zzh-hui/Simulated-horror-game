// ============================================================
//  Vercel Serverless Function：/api/chat
//  部署：仓库导入 Vercel → Settings → Environment Variables
//        添加 ZHIPU_KEY → Redeploy
// ============================================================

const TARGET = 'https://open.bigmodel.cn/api/paas/v4/chat/completions';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'content-type, authorization',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

module.exports = async (req, res) => {
  Object.entries(CORS).forEach(([k, v]) => res.setHeader(k, v));

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method Not Allowed' });
    return;
  }

  const key = process.env.ZHIPU_KEY;
  if (!key) {
    res.status(500).json({ error: 'ZHIPU_KEY 未配置' });
    return;
  }

  try {
    const upstream = await fetch(TARGET, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': key },
      body: JSON.stringify(req.body),
    });
    const text = await upstream.text();
    res.status(upstream.status);
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.send(text);
  } catch (e) {
    res.status(502).json({ error: String(e).slice(0, 200) });
  }
};
