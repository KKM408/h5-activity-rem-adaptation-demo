<template>
  <div class="activity-page">
    <!-- 顶部Banner -->
    <div class="banner">
      <div class="banner-title">充值返利活动</div>
      <div class="banner-subtitle">限时双倍返利 · 每日可领</div>
      <div class="countdown-wrap">
        <span class="count-label">距结束</span>
        <span class="count-block">{{ timeLeft.h }}</span>
        <span class="count-sep">:</span>
        <span class="count-block">{{ timeLeft.m }}</span>
        <span class="count-sep">:</span>
        <span class="count-block">{{ timeLeft.s }}</span>
      </div>
    </div>

    <!-- 适配方案说明（rem专属） -->
    <div class="scheme-tip">
      <span class="scheme-label">当前方案</span>
      <span class="scheme-value">rem + amfe-flexible</span>
      <span class="scheme-dpr">html font-size: {{ rootFontSize }}</span>
    </div>

    <!-- 活动说明 -->
    <div class="section-card">
      <div class="section-title">
        <span class="title-line"></span>
        活动说明
        <span class="title-line"></span>
      </div>
      <ul class="rule-list">
        <li>活动期间每日首次充值可获双倍返利</li>
        <li>返利金额实时到账，可直接用于游戏</li>
        <li>每日 00:00 重置，次日继续参与</li>
        <li>本活动最终解释权归平台所有</li>
      </ul>
    </div>

    <!-- 充值档位 -->
    <div class="section-card">
      <div class="section-title">
        <span class="title-line"></span>
        充值档位
        <span class="title-line"></span>
      </div>
      <div class="tier-list">
        <div
          v-for="tier in tiers"
          :key="tier.amount"
          class="tier-item"
          :class="{ selected: selected === tier.amount }"
          @click="selected = tier.amount"
        >
          <div class="tier-amount">¥{{ tier.amount }}</div>
          <div class="tier-bonus">返 ¥{{ tier.bonus }}</div>
          <div v-if="tier.tag" class="tier-tag">{{ tier.tag }}</div>
        </div>
      </div>
    </div>

    <!-- 充值记录 -->
    <div class="section-card">
      <div class="section-title">
        <span class="title-line"></span>
        充值记录
        <span class="title-line"></span>
      </div>
      <div class="record-list">
        <div v-for="rec in records" :key="rec.id" class="record-item">
          <div class="record-left">
            <div class="record-amount">+¥{{ rec.amount }}</div>
            <div class="record-time">{{ rec.time }}</div>
          </div>
          <div class="record-status" :class="rec.status">
            {{ rec.status === 'done' ? '已到账' : '处理中' }}
          </div>
        </div>
        <div v-if="!records.length" class="record-empty">暂无充值记录</div>
      </div>
    </div>

    <!-- 底部固定按钮栏 -->
    <div class="footer-bar">
      <div class="selected-info" v-if="selected">
        已选 ¥{{ selected }}，返利 ¥{{ tiers.find(t => t.amount === selected)?.bonus }}
      </div>
      <button class="pay-btn" :disabled="!selected" @click="handlePay">
        {{ selected ? '立即充值' : '请选择档位' }}
      </button>
    </div>

    <!-- 支付确认弹窗 -->
    <div class="modal-mask" v-if="showModal" @click.self="showModal = false">
      <div class="modal">
        <div class="modal-title">确认充值</div>
        <div class="modal-body">
          充值金额 <strong>¥{{ selected }}</strong>，
          返利 <strong>¥{{ tiers.find(t => t.amount === selected)?.bonus }}</strong>
        </div>
        <div class="modal-actions">
          <button class="btn-cancel" @click="showModal = false">取消</button>
          <button class="btn-confirm" @click="confirmPay">确认支付</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'

const selected = ref<number | null>(null)
const showModal = ref(false)

// 实时显示 amfe-flexible 计算出的 html font-size，便于理解 rem 工作原理
const rootFontSize = ref('')
function updateRootFontSize() {
  rootFontSize.value = getComputedStyle(document.documentElement).fontSize
}

const tiers = [
  { amount: 30,   bonus: 6,   tag: '' },
  { amount: 50,   bonus: 12,  tag: '热门' },
  { amount: 100,  bonus: 28,  tag: '推荐' },
  { amount: 200,  bonus: 60,  tag: '' },
  { amount: 500,  bonus: 160, tag: '超值' },
  { amount: 1000, bonus: 350, tag: '' },
]

const records = ref([
  { id: 1, amount: 100, time: '05-25 13:42', status: 'done' },
  { id: 2, amount: 50,  time: '05-24 20:11', status: 'pending' },
])

const timeLeft = reactive({ h: '08', m: '23', s: '45' })
let timer: ReturnType<typeof setInterval>

function tick() {
  let s = parseInt(timeLeft.s) - 1
  let m = parseInt(timeLeft.m)
  let h = parseInt(timeLeft.h)
  if (s < 0) { s = 59; m-- }
  if (m < 0) { m = 59; h-- }
  if (h < 0) { h = 23; m = 59; s = 59 }
  timeLeft.h = String(h).padStart(2, '0')
  timeLeft.m = String(m).padStart(2, '0')
  timeLeft.s = String(s).padStart(2, '0')
}

onMounted(() => {
  timer = setInterval(tick, 1000)
  updateRootFontSize()
  // amfe-flexible resize 后重新读取 font-size
  window.addEventListener('resize', updateRootFontSize)
})
onUnmounted(() => {
  clearInterval(timer)
  window.removeEventListener('resize', updateRootFontSize)
})

function handlePay() {
  if (!selected.value) return
  showModal.value = true
}

function confirmPay() {
  showModal.value = false
  const now = new Date()
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  const dd = String(now.getDate()).padStart(2, '0')
  const hh = String(now.getHours()).padStart(2, '0')
  const min = String(now.getMinutes()).padStart(2, '0')
  records.value.unshift({
    id: Date.now(),
    amount: selected.value!,
    time: `${mm}-${dd} ${hh}:${min}`,
    status: 'pending',
  })
  selected.value = null
}
</script>

<style scoped>
/* =========================================================
   所有尺寸按 375px 设计稿写 px
   postcss-pxtorem (rootValue: 37.5) 构建时自动转换：
     28px → 28/37.5 = 0.74667rem
   amfe-flexible 运行时动态设置 html font-size = 视口宽/10
     375px 屏 → font-size: 37.5px → 0.74667rem × 37.5 = 28px ✓
     750px 屏 → font-size: 75px   → 0.74667rem × 75   = 56px ✓（等比放大）
   ========================================================= */

.activity-page {
  min-height: 100vh;
  background: #0e0b1f;
  padding-bottom: 100px;
  font-family: 'PingFang SC', 'Helvetica Neue', sans-serif;
}

/* ---- rem 方案说明条（demo专属） ---- */
.scheme-tip {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: rgba(0, 200, 120, 0.1);
  border-bottom: 1px solid rgba(0, 200, 120, 0.2);
  font-size: 11px;
}
.scheme-label {
  color: rgba(255, 255, 255, 0.4);
}
.scheme-value {
  color: #00c878;
  font-weight: 600;
}
.scheme-dpr {
  margin-left: auto;
  color: rgba(255, 255, 255, 0.3);
  font-family: monospace;
}

/* ---- Banner ---- */
.banner {
  background: linear-gradient(160deg, #1a0533 0%, #3d0f6e 50%, #1a0533 100%);
  padding: 40px 20px 30px;
  text-align: center;
  position: relative;
  overflow: hidden;
}
.banner::before {
  content: '';
  position: absolute;
  top: -30px;
  left: 50%;
  transform: translateX(-50%);
  width: 300px;
  height: 300px;
  background: radial-gradient(circle, rgba(180, 80, 255, 0.3) 0%, transparent 70%);
}
.banner-title {
  font-size: 28px;
  font-weight: 800;
  color: #fff;
  text-shadow: 0 0 20px rgba(200, 100, 255, 0.8);
  letter-spacing: 2px;
  position: relative;
}
.banner-subtitle {
  font-size: 13px;
  color: rgba(255, 200, 255, 0.7);
  margin-top: 8px;
  position: relative;
}
.countdown-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin-top: 20px;
  position: relative;
}
.count-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
}
.count-block {
  background: rgba(255, 255, 255, 0.15);
  border: 1px solid rgba(180, 80, 255, 0.5);
  border-radius: 6px;
  padding: 4px 10px;
  font-size: 20px;
  font-weight: 700;
  color: #f0c0ff;
  min-width: 36px;
  text-align: center;
}
.count-sep {
  color: #f0c0ff;
  font-weight: 700;
  font-size: 18px;
}

/* ---- 卡片 ---- */
.section-card {
  margin: 12px 12px 0;
  background: #1c1230;
  border-radius: 12px;
  padding: 16px;
  border: 1px solid rgba(180, 80, 255, 0.2);
}
.section-title {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  font-size: 15px;
  font-weight: 600;
  color: #d090ff;
  margin-bottom: 14px;
}
.title-line {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(180, 80, 255, 0.5));
}
.title-line:last-child {
  background: linear-gradient(270deg, transparent, rgba(180, 80, 255, 0.5));
}

/* ---- 规则 ---- */
.rule-list { list-style: none; }
.rule-list li {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.7);
  padding: 6px 0 6px 14px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  position: relative;
}
.rule-list li::before {
  content: '·';
  position: absolute;
  left: 0;
  color: #b050ff;
  font-size: 18px;
  line-height: 1;
  top: 4px;
}
.rule-list li:last-child { border-bottom: none; }

/* ---- 档位 ---- */
.tier-list {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}
.tier-item {
  background: #12092a;
  border: 1.5px solid rgba(180, 80, 255, 0.25);
  border-radius: 10px;
  padding: 12px 8px;
  text-align: center;
  cursor: pointer;
  position: relative;
  transition: all 0.2s;
}
.tier-item.selected {
  border-color: #b050ff;
  background: rgba(180, 80, 255, 0.15);
  box-shadow: 0 0 12px rgba(180, 80, 255, 0.4);
}
.tier-amount {
  font-size: 18px;
  font-weight: 700;
  color: #fff;
}
.tier-bonus {
  font-size: 11px;
  color: #f0a060;
  margin-top: 4px;
}
.tier-tag {
  position: absolute;
  top: -1px;
  right: -1px;
  background: linear-gradient(135deg, #ff6b35, #ff3366);
  color: #fff;
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 0 10px 0 6px;
}

/* ---- 记录 ---- */
.record-list { display: flex; flex-direction: column; }
.record-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}
.record-item:last-child { border-bottom: none; }
.record-amount { font-size: 16px; font-weight: 600; color: #4cde80; }
.record-time { font-size: 11px; color: rgba(255, 255, 255, 0.4); margin-top: 2px; }
.record-status { font-size: 12px; padding: 3px 10px; border-radius: 20px; }
.record-status.done { background: rgba(76, 222, 128, 0.15); color: #4cde80; }
.record-status.pending { background: rgba(255, 180, 50, 0.15); color: #ffb432; }
.record-empty {
  text-align: center;
  color: rgba(255, 255, 255, 0.3);
  font-size: 13px;
  padding: 20px 0;
}

/* ---- 底部栏 ---- */
.footer-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #1c1230;
  border-top: 1px solid rgba(180, 80, 255, 0.3);
  padding: 10px 16px;
  padding-bottom: max(10px, env(safe-area-inset-bottom));
}
.selected-info {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
  margin-bottom: 6px;
  text-align: center;
}
.pay-btn {
  width: 100%;
  height: 48px;
  background: linear-gradient(90deg, #1a7a50, #00c878);
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  transition: opacity 0.2s;
}
.pay-btn:disabled { opacity: 0.4; cursor: not-allowed; }

/* ---- 弹窗 ---- */
.modal-mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
}
.modal {
  background: #1c1230;
  border-radius: 14px;
  border: 1px solid rgba(0, 200, 120, 0.4);
  padding: 24px;
  width: 280px;
}
.modal-title {
  font-size: 17px;
  font-weight: 700;
  color: #fff;
  text-align: center;
  margin-bottom: 14px;
}
.modal-body {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
  text-align: center;
  line-height: 1.8;
  margin-bottom: 20px;
}
.modal-body strong { color: #00c878; font-size: 16px; }
.modal-actions { display: flex; gap: 10px; }
.btn-cancel {
  flex: 1; height: 40px;
  background: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.6);
  border: none; border-radius: 8px;
  font-size: 14px; cursor: pointer;
}
.btn-confirm {
  flex: 1; height: 40px;
  background: linear-gradient(90deg, #1a7a50, #00c878);
  color: #fff;
  border: none; border-radius: 8px;
  font-size: 14px; font-weight: 600; cursor: pointer;
}
</style>
