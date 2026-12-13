# 未读 · 一个会回你的故事

一个 AI 驱动的模拟恐怖互动故事。凌晨 3:47，你收到一条不该存在的消息，而它会听你说话。

## 它和别的「文字游戏」有什么不同

别人做的是**选项驱动**：给你 A/B/C，你选，结局固定。

这个是**对话驱动**：你随便打字，AI 用角色的口吻回你，剧情按你的话走。

但结局仍然是写死的 3 个——AI 只当演员，不当导演。

## 怎么保证 AI 不会聊崩

游戏被切成 6 个阶段，全部硬编码在 `index.html` 的 `PHASES` 里：

| 阶段 | 发生什么 | 推进条件 |
|---|---|---|
| greet | 陌生号码发来「睡了吗」 | 玩家回 2 条 |
| probe | 开始说出你不该被知道的事 | 玩家回 2 条 |
| crack | 越来越近，提到门和窗 | 玩家回 2 条 |
| split | 你自己的账号突然发来「别回他」 | 玩家回 2 条 |
| contest | 两个声音争夺你 | 玩家回 2 条 |
| choice | 三选一 | 玩家点选项 |

AI 每次只被要求生成**这一条消息**，它无法决定进入哪个阶段，也无法决定结局。

## 三个结局（写死，不走 AI）

- **已读**：你回复了他
- **拉黑**：你拉黑了他
- **关机**：你长按电源键

结局记录存在 `localStorage`，会显示「已解锁 N/3」。

## 部署

### 1. 静态页面

直接把这个仓库开 GitHub Pages 就行，`index.html` 是单文件，不依赖任何构建。

### 2. AI 代理（必须）

浏览器**不能**直接调智谱 API——智谱的 `OPTIONS` 预检不返回 `Access-Control-Allow-Origin`，浏览器会直接拦掉。

所以需要一个代理。用 Cloudflare Worker，免费，每天 10 万次请求。

**本项目已配好，代理地址是：**

```
https://ai.geekhub.dpdns.org
```

游戏里已经把它设为默认值，打开就是 AI 在线，不用手动填。key 内联在 Worker 代码里，前端不暴露。

> 为什么不用 `workers.dev`？因为它在国内被 DNS 污染（解析到假 IP，连不上），
> 所以给 Worker 绑定了自有域名的子域 `ai.geekhub.dpdns.org`，走 Cloudflare 边缘网络，稳定可达。

**如果想自己重新搭一遍：**

1. 注册 https://dash.cloudflare.com ，控制台建一个 Worker，贴入 `worker.js`（把里面的 key 换成你自己的）
2. 在 `geekhub.dpdns.org` 的 zone 下，用 **Workers → Custom Domains** 给 Worker 绑定一个子域（如 `ai.xxx.com`）
3. 不要用默认的 `*.workers.dev`——国内会被 DNS 污染
4. 把子域填进游戏的设置面板，或改 `index.html` 里的 `DEFAULT_PROXY`

### 备选：Vercel（GitHub 直接登录，最快）

1. 打开 https://vercel.com ，用 GitHub 登录
2. **Add New → Project**，选 `Simulated-horror-game`
3. 直接 Deploy
4. 进 **Settings → Environment Variables**，添加 `ZHIPU_KEY`
5. **Deployments → Redeploy**
6. 你的代理地址就是 `https://xxx.vercel.app/api/chat`

两种方式二选一即可，Worker 在国内通常更稳。

### 配置代理地址

打开游戏，点锁屏右下角那个很淡的齿轮，粘贴代理地址，刷新即可。
也可以用 URL 参数：`?proxy=https://xxx.yyy.workers.dev`


打开游戏，在 URL 后面加参数（只需一次，会存到 localStorage）：

```
https://你的站点/?proxy=https://xxx.yyy.workers.dev
```

之后正常访问即可。

## 本地调试

```bash
python3 -m http.server 8137
# 另开一个终端跑本地代理
python3 proxy.py
# 然后访问
# http://127.0.0.1:8137/?proxy=http://127.0.0.1:8138
```

`proxy.py` 是一个最小的 Flask 转发器，仅用于本地。

## 改剧情

全部在 `index.html` 里：

- `PHASES`：阶段、台词指令、开场消息、推进条件
- `ENDINGS`：三个结局的正文
- `FALLBACK`：AI 不可用时的兜底台词

改 `PHASES[n].system` 就能换这一段的语气，改 `needTurns` 就能调这一段要聊几轮。
