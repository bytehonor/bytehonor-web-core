# bytehonor-web-core

`@bytehonor/web-core`：Bytehonor 前端共享基础能力库（纯 TypeScript，无 Vue 依赖）。

当前版本 `0.1.0`，包含 Cookie、时间格式化、签名工具和请求客户端工厂，由 gauss / planck 原有的 `util` 层抽离而成。

## 环境要求

- Node.js 20.19+ / 22.12+
- 浏览器环境（`cookies` 依赖 `document.cookie`，在无 document 环境下自动降级为空操作）

## 本地开发

```bash
npm install
npm run typecheck
npm test
npm run build
```

## 模块

### cookies

替代 `vue-cookies`，支持 `'3D'`、`'4h'`、`'30m'` 这类相对时间写法，也支持秒数、`Date`、不传（session cookie）。

```ts
import { cookies } from '@bytehonor/web-core'

cookies.set('Api-Uuid', uuid, '7D')
const uuid = cookies.get('Api-Uuid')
cookies.remove('Api-Uuid')
```

### format

从原 `util/index.js` 中抽离的纯格式化函数：

- `parseTime(time, format?)`
- `formatTime(time, option?)`
- `touchTime(time)`、`touchAtShort(time)`、`tradeTime(time)`

注意：`markTime` 在两个应用中格式不一致（gauss 为 `{y}-{m}-{d}`，planck 为 `{m}-{d} {h}:{i}`），因此未放入 core，由各应用保留自己的包装函数。

### secret

将原 `secret.js` 中写死的 `terminal` 参数化：

```ts
import { createSecret } from '@bytehonor/web-core'

const secret = createSecret({ terminal: 'gauss' })
secret.terminal()
secret.sign('/sms/asset/list?x=1', Date.now(), token)
secret.temp(Date.now())
secret.get(Date.now())
```

可选项：`separator`（默认 `&`）、`tokenCookieName`（默认 `Api-Token`）、`tokenProvider`（自定义 token 获取）。

### request

将原 `request.js` 封装为工厂函数，不再依赖具体应用的 router：

```ts
import { createSecret, createRequest } from '@bytehonor/web-core'

const secret = createSecret({ terminal: 'gauss' })

export default createRequest({
  baseURL: 'https://api.bytehonor.com',
  secret,
  timeout: 10000,
  onUnauthorized: (body) => {
    // 原 expired() 中的应用逻辑，例如跳转 error 页
    router.push({ name: 'error', query: { code: 'expired' } })
  },
})
```

- 请求自动附带 `X-Api-Terminal`、`X-Api-Time`、`X-Api-Token`、`X-Api-Sign`
- 响应中 `code === successCode`（默认 `0`）时直接返回 `data`
- `code === unauthorizedCode`（默认 `1001`）时触发 `onUnauthorized` 并 reject `message`
- 返回值类型已按解包后的数据类型声明，例如 `request.get<User[]>('/user/list')`

## 发布到 Nexus 私服

> 私服 Nexus 地址：`https://maven.huajietaojin.cn/repository/npm-hosted/`，scope 为 `@bytehonor`（匿名可读，发布需要 npm-publisher 凭据）。

```bash
cp .npmrc.example .npmrc   # 替换为真实 Nexus 地址
npm run build
npm publish
```

发布顺序：`@bytehonor/web-core` 先于 `@bytehonor/web-ui`（`web-ui` 可能依赖 core 的格式化函数）。
