import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import pxToRem from 'postcss-pxtorem'

export default defineConfig({
  plugins: [vue()],
  css: {
    postcss: {
      plugins: [
        pxToRem({
          // 根字体基准值，必须与 amfe-flexible 的计算逻辑一致
          // amfe-flexible 设置 html font-size = 视口宽度 / 10
          // 设计稿 375px → 375/10 = 37.5px → rootValue 填 37.5
          // 设计稿 750px → 750/10 = 75px   → rootValue 填 75
          rootValue: 37.5,

          // 转换精度，保留小数位数
          unitPrecision: 5,

          // 需要转换的 CSS 属性，* 表示全部转换
          // 也可以指定：['font-size', 'padding', 'margin']
          propList: ['*'],

          // 黑名单：匹配到的选择器内 px 不转换，支持字符串和正则
          selectorBlackList: ['.no-rem'],

          // 是否替换原有 px 值（true=直接替换，false=同时保留 px 和 rem）
          replace: true,

          // 是否转换媒体查询中的 px，false 保持断点精确
          mediaQuery: false,

          // 小于等于此值的 px 不转换，防止 1px 细线被转成小数 rem
          minPixelValue: 1,
        }),
      ],
    },
  },
})
