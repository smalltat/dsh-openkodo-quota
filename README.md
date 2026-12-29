# dsh-openkodo-quota

[![Test](https://github.com/smalltat/dsh-openkodo-quota/actions/workflows/test.yml/badge.svg)](https://github.com/smalltat/dsh-openkodo-quota/actions/workflows/test.yml)
[English](README.en.md) · 简体中文

> 非官方项目，与 OpenKodo 或 DeepSeek 没有关联。

一个给 DeepSeek Harness（DSH）用的 OpenKodo 额度插件。它在侧边栏显示剩余套餐额度与 5 小时 / 周 / 月窗口；点开卡片，可以看到每个 API Key 的额度卡、按模型的请求额度，以及可选的按 API Key 已用金额和 Team 用量。

## 功能

- **侧边栏卡片**：套餐、剩余金额、5 小时 / 周 / 月剩余额度和迷你进度条；侧边栏收起时变成图标与状态点。
- **额度面板**：每个已配置的 Key 一张卡，显示套餐、剩余金额、三个窗口的剩余比例、金额与重置时间；有 `model_windows` 时列出每个模型的 5 小时请求额度。
- **管理 API Key**：主 Key 读取 `OPENKODO_API_KEY`，也可以在面板里添加更多 Key；Key 只保存在本机 DSH 凭据库，不会回传页面。
- **控制台用量（可选）**：
  - **个人 API Key 已用**：读取 OpenKodo 控制台的用量 CSV，按 `api_key` 汇总 7 / 30 / 90 天的花费、请求数、占比和最后使用时间。
  - **Team 用量**：显示 Team 共享额度池、本月预算与花费，以及 Team usage 里的按 Key 花费、请求数和占比。
- **模型列表刷新**：每次打开 DSH 页面都会刷新 OpenKodo 聊天模型目录；面板底部还有手动「同步模型列表」按钮。
- **只读**：不会创建 Key、改套餐、购买或消费额度。

## 额度与已用：先说清楚

OpenKodo 的额度属于账号或 Team，不属于单把 API Key。

- 官方 `/api/plugin/usage` 只返回账号级额度，没有 `by_key`。同一账号下的多把 Key 看到的是同一份 5 小时 / 周 / 月数字。
- 「个人 API Key 已用」来自控制台用量导出，只是**已用**，不是每把 Key 的「剩余额度」。
- Team 的共享池、月度预算同样是 Team 级的一份数字；按 Key 的行只显示消耗。
- 所以插件不编造「每把 Key 的剩余额度」或独立的 5 小时 / 周 / 月窗口。无法得到的数字，插件不会假装算给你。

## 安装

1. 打开 [最新 Release](https://github.com/smalltat/dsh-openkodo-quota/releases/latest)，下载 `dsh-openkodo-quota-1.2.0.tgz`。
2. 在 DSH 的 **Plugins** 页面安装该 tarball 并启用（也可以使用你手头的 DSH 插件管理器从本地 tarball 安装）。
3. DSH 凭据库里如果有 `OPENKODO_API_KEY`，侧边栏卡会直接出现；没有的话，点开卡片后使用 **管理密钥** 添加。

在 DSH 0.4.0-alpha.1（Windows）上验证过。测试需要 Node.js 20 或以上；插件运行时没有额外依赖。

## 使用

- **刷新**：重新获取所有 Key 的额度和控制台用量。
- **同步模型列表**：立即调用 OpenKodo 的模型接口并更新 pi-ai 的模型配置。
- **管理密钥**：添加备注和 API Key，或移除额外的 Key。默认 Key 来自 DSH 凭据库的 `OPENKODO_API_KEY`。
- 面板每 60 秒读取一次 `/api/openkodo-quota/state`；额度接口本身带缓存，不需要手动频繁刷新。

## 控制台用量（可选）

仅靠公共 API 拿不到按 Key 的用量。OpenKodo 控制台里有这些数据，所以插件提供了一个可选的只读连接：

1. 在浏览器打开并登录 `https://openkodo.ai/dashboard/teams`。
2. 打开开发者工具 → **Network**，选中任意一个 `/api/user/teams` 请求，复制它的 **Cookie** 请求头。
3. 回到 DSH 的额度面板，展开 **控制台用量（API Key / Team）** → **连接控制台**，粘贴 Cookie 请求头并确认。
4. 连接后，个人 Key 用量默认显示 30 天，可切换 7 / 30 / 90 天；Team 部分可以选择 Team 与周期。

安全与边界：

- 这是**控制台会话 Cookie，不是 API Key**。它拥有控制台的全部权限，请像密码一样对待，不要贴到 issue、截图或公开仓库里。
- Cookie 只保存在本机 DSH 凭据记录 `dsh-openkodo-quota/console`，不会返回给浏览器。点击 **断开** 可以删除这条本地记录；这不会退出 OpenKodo 控制台的登录。
- Host 对 `https://openkodo.ai` 只发送 GET：`/api/auth/me`、`/api/user/teams`、`/api/user/teams/{id}/usage` 和 `/api/user/usage/export`。它会拒绝重定向，不记录 Cookie，也不会调用任何写入接口。
- 这些控制台接口不是公开插件 API，随时可能改动或让会话过期；过期时面板会提示重新连接。
- 同名 Key 的 CSV 行会合并；想让每把 Key 分开显示，请给它们不同的名字。
- Team 按 Key 列表只有在 Team 有 Key 用量时才有行。共享额度池未启用时，Team Key 使用 owner 的套餐额度。
- CSV 是控制台在某个时刻生成的导出，总数可能与实时额度快照略有差异。

## 模型列表刷新

每次打开 DSH Web UI（包括每次启动）时，浏览器端会请 Host 刷新 OpenKodo 模型：

1. 用当前 Key 请求 `GET /v1/models`；
2. 合并 `GET /api/public/models`，只保留 active 的 chat 模型；
3. 写入 `@deepseek-ai/dsh-llm-pi-ai` 这一行配置的 `providers.openkodo.models`。

写入内容包含 `id`、`name`、`contextWindow`、`maxTokens`、`input` 和 `reasoningEfforts`。只有结果变化时才会写配置；写入会覆盖这一数组的人工修改，但保留其他 provider 字段。拉取失败时不会改动已有列表；手动按钮在面板底部。

## 隐私

- 插件没有遥测、统计上报或自建服务器。
- API Key 只用于 `api.openkodo.ai` 的额度与模型请求；控制台 Cookie 只用于上面的 `openkodo.ai` GET 请求。
- 两种凭据都只存放在本机 DSH 凭据库；不会发送给页面脚本。

## 开发

```sh
npm test
```

测试使用 Node.js 自带的测试运行器和全局 `fetch`，无第三方依赖。想手动检查实时模型目录，可设置一个 Key：

```sh
OK_KEY=ok_live_... npm run check:models
```

仓库直接使用 DSH 的模块加载格式，没有构建步骤。修改后可以通过 DSH 插件管理器把本地目录重新加载。

## 已知限制

- 只能显示按 Key 的**已用**，不能计算每把 Key 的独立剩余额度。
- 控制台接口不是官方公开 API；页面或会话变化后可能失效。
- 每月 / 5 小时 / 7 天的具体扣减与模型混用规则由 OpenKodo 决定，插件显示接口返回的数字，不重新解释计费。
- 模型同步会替换 `providers.openkodo.models` 整个数组。

## License

[MIT](LICENSE)
