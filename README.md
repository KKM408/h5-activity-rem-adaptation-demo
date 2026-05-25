# H5 活动页 Demo — rem 适配方案说明

Vue 3 + TypeScript + Vite + amfe-flexible + postcss-pxtorem

---

## 目录

- [适配方案选型](#适配方案选型)
- [rem vs vw 方案对比](#rem-vs-vw-方案对比)
- [实现原理](#实现原理)
- [配置说明](#配置说明)
- [开发流程](#开发流程)
- [常见问题](#常见问题)
- [面试要点](#面试要点)

---

## 适配方案选型

本项目采用 **rem 单位 + amfe-flexible（动态根字体）+ postcss-pxtorem（自动转换）** 方案。

- `amfe-flexible`：运行时动态设置 `html font-size = 视口宽度 / 10`
- `postcss-pxtorem`：构建时将 CSS 中的 px 自动转换为 rem
- 开发者只需按设计稿写 px，工具链自动完成适配

---

## rem vs vw 方案对比

| 对比项 | rem 方案（本项目） | vw 方案 |
|--------|------------------|---------|
| **原理** | JS 动态设置根字体，元素用 rem 相对根字体缩放 | 直接相对视口宽度，无需 JS |
| **JS 依赖** | 依赖 amfe-flexible，需 JS 执行后才生效 | 浏览器原生计算，无需 JS |
| **兼容性** | 兼容性更好，支持老机型 | iOS 8+ / Android 4.4+ |
| **边界控制** | 可通过 JS 限制最大/最小根字体，精确控制 | 需配合 max-width |
| **屏幕旋转** | amfe-flexible 监听 orientationchange 自动重算 | 浏览器原生处理 |
| **1px 问题** | 同样存在高DPI细线问题 | 同样存在 |
| **维护状态** | amfe-flexible 已停止维护（仍可用） | 活跃维护 |
| **推荐场景** | 老项目维护、需要兼容低版本安卓 | 新项目首选 |

**结论：新项目优先选 vw，维护老项目或有兼容性要求时用 rem。**

---

## 实现原理

### 第一步：amfe-flexible 动态设置根字体

```js
// amfe-flexible 核心逻辑（简化版）
function setRem() {
  const width = document.documentElement.clientWidth
  // 将视口分为 10 等份，每份即为 1rem 的基准值
  document.documentElement.style.fontSize = width / 10 + 'px'
}

setRem()
window.addEventListener('resize', setRem)
window.addEventListener('orientationchange', setRem)
```

| 视口宽度 | html font-size | 1rem 等于 |
|---------|---------------|---------|
| 375px（iPhone标准） | 37.5px | 37.5px |
| 750px（大屏/横屏） | 75px | 75px |
| 360px（Android主流） | 36px | 36px |

### 第二步：postcss-pxtorem 自动转换

```
rem = px / rootValue
```

rootValue 必须与 amfe-flexible 的基准一致（设计稿宽 / 10）：

```
设计稿 375px → rootValue = 375/10 = 37.5
设计稿 750px → rootValue = 750/10 = 75
```

转换示例（设计稿 375px，rootValue 37.5）：

```css
/* 源码（按设计稿写 px） */
.banner-title {
  font-size: 28px;
  padding: 40px 20px;
}

/* 构建后（自动转为 rem） */
.banner-title {
  font-size: 0.74667rem;   /* 28 / 37.5 */
  padding: 1.06667rem 0.53333rem;  /* 40/37.5, 20/37.5 */
}
```

运行时在 375px 屏：`0.74667rem × 37.5px = 28px` ✓ 完全还原设计稿

---

## 配置说明

### 安装依赖

```bash
npm install amfe-flexible --save
npm install postcss-pxtorem --save-dev
```

### main.ts — 引入 amfe-flexible

```ts
import { createApp } from 'vue'
import './style.css'
// 必须在样式之后、应用挂载之前引入
// amfe-flexible 立即执行，动态设置 html font-size
import 'amfe-flexible'
import App from './App.vue'

createApp(App).mount('#app')
```

### vite.config.ts

```ts
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import pxToRem from 'postcss-pxtorem'

export default defineConfig({
  plugins: [vue()],
  css: {
    postcss: {
      plugins: [
        pxToRem({
          // 根字体基准值，必须与 amfe-flexible 一致
          // 设计稿 375px → 375/10 = 37.5
          // 设计稿 750px → 750/10 = 75
          rootValue: 37.5,

          // 转换精度，保留小数位数
          unitPrecision: 5,

          // 需要转换的 CSS 属性，* 表示全部
          // 也可以指定：['font-size', 'padding', 'margin']
          propList: ['*'],

          // 黑名单：匹配到的选择器内 px 不转换
          selectorBlackList: ['.no-rem'],

          // true = 直接替换为 rem；false = px 和 rem 同时保留
          replace: true,

          // 媒体查询中的 px 不转换，保持断点精确
          mediaQuery: false,

          // 小于等于 1px 不转换，防止细线变成小数 rem
          minPixelValue: 1,
        }),
      ],
    },
  },
})
```

### 各配置项说明

| 参数 | 值 | 说明 |
|------|-----|------|
| `rootValue` | `37.5` | **最关键参数**，必须 = 设计稿宽度 / 10，与 amfe-flexible 一致 |
| `unitPrecision` | `5` | rem 小数精度 |
| `propList` | `['*']` | 全属性转换；如只转字体可写 `['font-size']` |
| `selectorBlackList` | `['.no-rem']` | 第三方组件库选择器加入黑名单 |
| `replace` | `true` | 直接替换，不保留 px 备份 |
| `mediaQuery` | `false` | 媒体查询断点保持 px |
| `minPixelValue` | `1` | 1px 细线不转换 |

---

## 开发流程

### 第一步：确认设计稿宽度 → 设置 rootValue

```
设计稿宽度 375px → rootValue: 37.5
设计稿宽度 750px → rootValue: 75
```

**rootValue 和设计稿宽度必须对应，否则所有元素比例错误。**

### 第二步：按设计稿直接写 px

```vue
<style scoped>
/* 设计稿标注 28px，直接写 28px */
.title {
  font-size: 28px;   /* → 0.74667rem */
  padding: 40px 20px; /* → 1.06667rem 0.53333rem */
}
</style>
```

postcss-pxtorem 构建时自动转换，无需手动计算。

### 第三步：特殊情况处理

**1. 内联 style 不会被转换（手动计算）**

```ts
// 工具函数：px → rem，rootValue 与配置保持一致
const px2rem = (px: number, rootValue = 37.5) =>
  `${(px / rootValue).toFixed(5)}rem`

// 使用
<div :style="{ width: px2rem(100) }">...</div>
```

**2. 第三方组件库不转换**

```ts
selectorBlackList: ['.no-rem', 'el-', 'van-'],
```

**3. 限制最大宽度（PC打开不过宽）**

```css
#app {
  max-width: 540px; /* 这个 px 不会被转换（540 > minPixelValue，但应加 .no-rem 保护） */
  margin: 0 auto;
}
```

更安全的写法：

```css
#app {
  max-width: 14.4rem; /* 手动换算：540 / 37.5 = 14.4，彻底走 rem 体系 */
  margin: 0 auto;
}
```

### 第四步：用 Chrome DevTools 验证

1. 打开 `http://localhost:5173`
2. F12 → Toggle Device Toolbar（Ctrl+Shift+M）
3. 选 iPhone 12 Pro（390px）→ 观察 html font-size 变为 39px
4. 切换 Galaxy S20（360px）→ 观察 html font-size 变为 36px
5. 检查元素等比缩放是否正确

---

## 常见问题

### Q1：rootValue 和设计稿宽度不一致会怎样？

所有元素比例错误。设计稿 750px 但填了 37.5，元素会变成设计稿的 2 倍大。

### Q2：amfe-flexible 已停止维护，还能用吗？

可以用，功能稳定，只是不再迭代新特性。新项目更推荐 vw 方案。替代选择：
- 自己写 5 行 JS 实现相同逻辑
- 用 vw 方案完全替代

### Q3：内联 style 为什么不转换？

postcss 只处理 `.css` 文件和 `<style>` 标签，内联 style 是运行时字符串，构建阶段无法处理。需手动用 `px2rem()` 函数换算。

### Q4：页面加载时有闪烁（FOUC）吗？

理论上有。amfe-flexible 需要 JS 执行后才能设置根字体，在 JS 加载前页面元素按浏览器默认 font-size（16px）渲染。解决方案：

```html
<!-- index.html：内联脚本提前设置，避免闪烁 -->
<script>
  document.documentElement.style.fontSize =
    document.documentElement.clientWidth / 10 + 'px'
</script>
```

---

## 面试要点

### 问：rem 方案原理？

> amfe-flexible 将视口宽度等分为 10 份设为根字体大小，postcss-pxtorem 按 rootValue 将 px 转为 rem，运行时 rem × 根字体 = 设计稿 px，实现等比适配。

### 问：rootValue 怎么确定？

> rootValue = 设计稿宽度 / 10，必须和 amfe-flexible 的分割逻辑一致。375px 设计稿填 37.5，750px 设计稿填 75。

### 问：为什么除以 10？

> 约定俗成，将视口分 10 份便于计算。也可以分 100 份，但 rootValue 和 rem 值会相应变化，核心公式不变。

### 问：rem 和 vw 怎么选？

> 新项目选 vw：无需 JS，浏览器原生，代码简洁，flexible.js 已不维护。旧项目维护选 rem：改动小，兼容性更好。

---

## 本地运行

```bash
npm install
npm run dev
# 打开 http://localhost:5173
# Chrome DevTools → 移动端模式 → 拖动视口宽度，观察顶部 "html font-size" 实时变化
```
