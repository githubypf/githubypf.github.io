<script setup lang="ts">
import { computed } from 'vue'
import {
  Play,
  Pause,
  RotateCcw,
  Coffee,
  Flower2,
  PencilLine,
  Timer,
} from 'lucide-vue-next'
import Study from './Study.vue'
import { openApp } from '../system'
import { todayCount } from '../tasks/store'
import {
  timer,
  today,
  start,
  toggle,
  reset,
  duration,
  taskName,
  volatileTimer,
} from './timer'
defineProps<{ active: boolean }>()
const locked = computed(
  () => timer.status === 'running' || timer.status === 'paused',
)
const done = computed(
  () => timer.status === 'finished' && timer.phase === 'focus',
)
const message = computed(() => {
  if (volatileTimer.value) return '浏览器无法保存，刷新后会丢失本轮记录。'
  if (timer.status === 'paused') return '先喘口气，准备好了就继续。'
  if (timer.status === 'finished')
    return done.value
      ? '花开啦，站起来走走吧！'
      : '休息好啦，开始下一件小事吧。'
  if (timer.status === 'running')
    return timer.phase === 'focus'
      ? '窗边的小花正在长大，关上小屋也会继续计时。'
      : '伸个懒腰，看看窗外。'
  return '专心做一件事，等窗边的小花开。'
})
const fields = [
  { key: 'work', label: '专注', max: 120 },
  { key: 'rest', label: '休息', max: 60 },
] as const
function edit(which: 'work' | 'rest', event: Event) {
  const box = event.target as HTMLInputElement
  duration(which, box.valueAsNumber)
  box.value = String(timer[which])
}
</script>
<template>
  <div class="focus-room">
    <div class="inside">
      <header>
        <span><Flower2 :size="19" /> 今日专注</span>
        <button class="to-tasks" title="打开今日清单" @click="openApp('tasks')">
          <Pixel name="tasks" />清单{{ todayCount || '' }}
        </button>
        <div>
          <b>{{ today ? timer.rounds : 0 }}</b> 轮 ·
          <b>{{ today ? timer.minutes : 0 }}</b> 分钟
        </div>
      </header>
      <Study :active="active" />
      <p role="status">{{ message }}</p>
      <label class="task">
        <PencilLine :size="18" />
        <input
          :value="timer.task"
          aria-label="本轮任务"
          maxlength="40"
          placeholder="这次想做什么？（选填）"
          @input="taskName(($event.target as HTMLInputElement).value)"
        />
      </label>
      <div class="durations">
        <label v-for="field in fields" :key="field.key">
          {{ field.label }}
          <input
            type="number"
            min="1"
            :max="field.max"
            :title="`1–${field.max} 分钟`"
            :value="timer[field.key]"
            :disabled="locked"
            @change="edit(field.key, $event)"
            @keydown.enter="($event.target as HTMLInputElement).blur()"
          />
          分钟
        </label>
      </div>
      <div class="actions">
        <button class="main" v-if="locked" @click="toggle">
          <component
            :is="timer.status === 'running' ? Pause : Play"
            :size="17"
          />{{ timer.status === 'running' ? '暂停' : '继续' }}
        </button>
        <template v-else>
          <button v-if="done" class="main" @click="start('break', timer.trial)">
            <Coffee :size="17" />休息
            {{ timer.trial ? '5 秒' : timer.rest + ' 分钟' }}
          </button>
          <button :class="{ main: !done }" @click="start()">
            <Play :size="17" />{{
              timer.status === 'idle' ? '开始专注' : '新一轮'
            }}
          </button>
          <button v-if="timer.status === 'idle'" @click="start('focus', true)">
            <Timer :size="16" />10 秒试用
          </button>
        </template>
        <button
          v-if="timer.status !== 'idle'"
          class="reset"
          @click="reset"
          title="重置计时"
          aria-label="重置计时"
        >
          <RotateCcw :size="16" /><span>重置</span>
        </button>
      </div>
      <small>记录保存在当前浏览器，试用不计入统计。</small>
    </div>
  </div>
</template>
<style scoped>
.focus-room {
  min-height: 100%;
  padding: 10px clamp(10px, 2.7cqw, 20px);
  background: #fff7e6;
  color: #513739;
}
.inside {
  max-width: 760px;
  margin: auto;
}
header,
header span,
.actions,
.durations,
.durations label {
  display: flex;
  align-items: center;
  gap: 8px;
}
header {
  margin-bottom: 10px;
  justify-content: space-between;
  font-size: 14px;
}
header span {
  font-weight: bold;
  font-size: 16px;
}
header svg {
  color: #bc5445;
}
header b {
  font-size: 18px;
  color: #367158;
  font-variant-numeric: tabular-nums;
}
.to-tasks {
  background: #fff6e3;
  border: 1px solid #cfa485;
  box-shadow: none;
  min-height: 30px;
  border-radius: 16px;
  font-size: 13px;
  gap: 4px;
  padding: 2px 9px;
  margin-right: auto;
}
.to-tasks .pixel {
  width: 18px;
}
@container (max-width:370px) {
  header {
    gap: 4px;
    flex-wrap: wrap;
  }
  header span svg,
  .to-tasks .pixel {
    display: none;
  }
  header div {
    font-size: 12px;
  }
}
p,
small {
  text-align: center;
}
p {
  margin: 11px 0 7px;
  font-size: 14px;
}
small {
  display: block;
  color: #805950;
  margin-top: 12px;
}
.task {
  display: block;
  position: relative;
}
.task svg {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  left: 12px;
  color: #8f674f;
}
.task input {
  padding-left: 39px;
}
input {
  border: 1.5px solid #cfa485;
  padding-block: 8px;
  color: #493335;
  font-size: 16px;
}
input:focus {
  border-color: #9b6b47;
  box-shadow: 0 0 0 2px #f4cb93;
}
.durations {
  justify-content: center;
  gap: clamp(12px, 5cqw, 44px);
  margin: 12px 0;
}
.durations label {
  font-size: 14px;
}
.durations input {
  width: 75px;
  padding: 5px;
  text-align: center;
  font-weight: bold;
}
.actions {
  justify-content: center;
  gap: 11px;
}
button {
  background: #ffdf91;
  border: 1.5px solid #50343b;
  box-shadow: 0 3px #50343b;
  font-weight: bold;
  min-height: 43px;
  border-radius: 10px;
  padding: 7px 17px;
}
.main {
  color: #203931;
  background: #a6e2b4;
  min-width: 145px;
}
.reset {
  background: white;
}
button:hover {
  filter: brightness(0.96);
}
button:active {
  transform: translateY(2px);
  box-shadow: 0 1px #50343b;
}
@container (max-width:450px) {
  header span {
    font-size: 14px;
  }
  p {
    font-size: 13px;
  }
  .durations label {
    gap: 4px;
    font-size: 13px;
  }
  .durations input {
    width: 60px;
  }
  button {
    font-size: 14px;
    padding: 6px 9px;
    gap: 4px;
  }
  .main {
    min-width: 108px;
  }
  .actions {
    gap: 7px;
  }
  .reset span {
    display: none;
  }
}
</style>
