import { createApp } from 'vue'
import './style.css'
// amfe-flexible 在页面加载时立即执行，动态设置 html font-size = 视口宽度 / 10
// 并监听 resize / orientationchange 事件，屏幕旋转或窗口变化时自动重算
import 'amfe-flexible'
import App from './App.vue'

createApp(App).mount('#app')
