<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ArrowRight, Check, LockKeyhole, Shirt, ScanEye } from 'lucide-vue-next'
import { rewards } from '../rewards'
import { trip, chooseBuddy, buddyName } from '../outing/trip'
import Buddy from '../outing/Buddy.vue'
import Accessory from './Accessory.vue'
import { looks, tryOn, wear, transient, previewGift } from './outfit'
defineProps<{ active: boolean }>()

const choice = ref('')
watch(
  previewGift,
  (id) => {
    if (!id) return
    choice.value = id
    previewGift.value = ''
  },
  { immediate: true },
)
const item = computed(() => rewards.value.find((r) => r.id === choice.value))
const worn = computed(() => looks[trip.buddy])
const equipped = computed(() => worn.value.includes(choice.value))
const trying = computed(() => !!item.value && !equipped.value)
watch(
  () => trip.buddy,
  () => (choice.value = ''),
)
function apply() {
  const selected = item.value
  if (!selected) return
  if (!selected.unlocked && !equipped.value) return selected.go()
  wear(trip.buddy, selected.id)
  if (!equipped.value) choice.value = ''
}
</script>
<template>
  <div class="wardrobe">
    <header>
      <button
        v-for="pet in ['cat', 'dog'] as const"
        :key="pet"
        :aria-pressed="trip.buddy === pet"
        @click="chooseBuddy(pet)"
      >
        {{ pet === 'cat' ? '小猫' : '小狗' }}
      </button>
      <b
        >已收集 {{ rewards.filter((r) => r.unlocked).length }} /
        {{ rewards.length }}</b
      >
    </header>
    <div class="fitting">
      <section class="mirror">
        <b>{{ buddyName }}</b>
        <svg
          class="glints"
          viewBox="0 0 100 118"
          shape-rendering="crispEdges"
          aria-hidden="true"
        >
          <path
            fill="#fff"
            opacity=".6"
            d="M8 38h5v-6h6v-6h6v-7h6v-6h7v7h-5v7h-6v6h-6v6h-6v6H8ZM76 83h6v-6h6v-6h5v9h-5v5h-6v6h-6Z"
          />
          <path
            fill="#fff"
            d="M13 57h3v-6h3v6h4v3h-4v5h-3v-5h-3ZM75 23h3v-5h3v5h4v3h-4v6h-3v-6h-3Zm11 21h2v-3h2v3h2v2h-2v3h-2v-3h-2ZM5 87h3v-4h2v4h3v2h-3v3H8v-3H5Z"
          />
          <path fill="#633928" d="M4 97h92v19H4Z" />
          <path fill="#fdaf72" d="M5 98h90v16H5Z" />
          <path fill="#ffe5ae" d="M6 99h88v2H6Z" />
          <path fill="#da785a" d="M20 97h57v2h7v4h-7v2H20v-2h-6v-4h6Z" />
        </svg>
        <Buddy
          class="model"
          :preview="trying ? tryOn(trip.buddy, choice) : undefined"
        />
        <button v-if="trying" class="reset" @click="choice = ''">
          <ScanEye :size="15" />看原样
        </button>
        <small v-else>当前装扮</small>
      </section>
      <div class="shelf">
        <button
          v-for="r in rewards"
          :key="r.id"
          :class="{ prize: r.id === 'frog' }"
          :aria-pressed="choice === r.id"
          :aria-label="
            r.name +
            (worn.includes(r.id) ? '，已穿戴' : r.unlocked ? '' : '，未解锁')
          "
          @click="choice = choice === r.id ? '' : r.id"
        >
          <Accessory :item="r.id" />
          {{ r.name }}
          <Check
            v-if="worn.includes(r.id)"
            class="badge"
            :size="16"
            color="#226647"
            :stroke-width="3"
          />
          <LockKeyhole v-else-if="!r.unlocked" class="badge" :size="14" />
        </button>
      </div>
    </div>
    <div class="caption" aria-live="polite">
      <div v-if="item">
        <b
          >{{ item.name }} ·
          {{ equipped ? '已穿戴' : item.unlocked ? '可穿戴' : '待解锁' }}</b
        >
        <small>{{ item.hint }}</small>
      </div>
      <div v-else>
        <b>挑件喜欢的试试看</b>
        <small>头饰、颈饰和随身物各可穿戴一件。切换伙伴会同步到桌面。</small>
      </div>
      <button class="btn primary" v-if="item" @click="apply">
        <template v-if="!item.unlocked && !equipped"
          >去获取 <ArrowRight :size="16"
        /></template>
        <template v-else
          ><Shirt :size="17" />{{ equipped ? '摘下' : '穿戴' }}</template
        >
      </button>
    </div>
    <small v-if="transient" role="alert"
      >当前浏览器无法保存装扮，关闭网页后修改会丢失。</small
    >
  </div>
</template>
<style scoped>
.wardrobe {
  padding: clamp(10px, 3cqw, 20px);
  min-height: 100%;
  color: #47303d;
  background: repeating-linear-gradient(
    90deg,
    #ffecd5 0 16px,
    #fff3e0 16px 32px
  );
}
.wardrobe > * {
  max-width: 660px;
  margin-inline: auto;
}
header,
.fitting,
.caption {
  display: flex;
  align-items: center;
  gap: 8px;
}
header {
  margin-bottom: 14px;
}
header button {
  border: 2px solid #543342;
  border-radius: 20px;
  background: #fffdf6;
  font-weight: bold;
  padding: 5px 16px;
}
header button[aria-pressed='true'] {
  background: #ffbfca;
  box-shadow: 0 2px #543342;
}
header b {
  margin-left: auto;
  font-size: 14px;
}
.fitting {
  align-items: stretch;
  gap: 14px;
}
.mirror,
.shelf,
.caption {
  border: 2px solid #543342;
  border-radius: 14px;
  box-shadow: 0 3px #543342;
  overflow: hidden;
}
.mirror {
  position: relative;
  width: 40%;
  background: linear-gradient(#abdfff, #e3faff 81%, #ee965e 81%);
  border-radius: 48% 48% 14px 14px / 31% 31% 14px 14px;
  box-shadow:
    inset 0 0 0 4px #ffcd8e,
    inset 0 0 0 6px #b3694f,
    0 3px #543342;
}
.glints {
  position: absolute;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.mirror b,
.mirror :is(small, .reset),
.mirror .model {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
}
.mirror .model {
  width: 72%;
  max-width: 155px;
  bottom: 15%;
  filter: drop-shadow(0 3px #6636434d);
}
.mirror b,
.mirror :is(small, .reset) {
  width: max-content;
  max-width: 76%;
  text-overflow: ellipsis;
  overflow: hidden;
  white-space: nowrap;
  background: #fff8dc;
  border: 1.5px solid #895445;
  border-radius: 22px;
  padding: 1px 9px;
  color: #583341;
}
.mirror b {
  top: 8%;
  font-size: clamp(12px, 2.4cqw, 16px);
}
.mirror :is(small, .reset) {
  bottom: 3%;
  font-size: 12px;
}
.shelf {
  flex: 1;
  min-width: 0;
  background: #d78959;
  padding: 7px;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
}
.shelf button {
  position: relative;
  background: #fff8df;
  flex-direction: column;
  padding: 5px 0;
  gap: 3px;
  font-size: clamp(12px, 2.3cqw, 14px);
  font-weight: bold;
  border: 2px solid #7d4533;
  height: clamp(75px, 15cqw, 92px);
  border-radius: 8px;
  box-shadow: inset 0 3px #e6cb99;
}
.shelf button[aria-pressed='true'] {
  background: #ffd1dd;
  border-color: #913650;
  box-shadow: inset 0 0 0 2px #ffa7b5;
}
.shelf button.prize {
  grid-column: 1 / -1;
  flex-direction: row;
  height: 44px;
  gap: 9px;
}
.shelf button.prize[aria-pressed='false'] {
  background: #e2f6bc;
  box-shadow: inset 0 3px #bbd987;
}
.shelf button.prize svg:not(.badge) {
  width: 40px;
  height: 30px;
}
.shelf button:hover {
  border-color: #342338;
}
.shelf button svg:not(.badge) {
  width: 65%;
  height: 43px;
  max-width: 61px;
}
.mirror .reset {
  background: #ffdf9a;
  min-height: 28px;
  white-space: nowrap;
  padding-inline: 8px;
  gap: 3px;
}
.shelf .badge {
  position: absolute;
  top: 3px;
  right: 3px;
}
.caption {
  background: #fffaf0;
  margin-top: 14px;
  justify-content: space-between;
  padding: 10px 12px;
  min-height: 75px;
}
.caption button {
  flex: none;
  padding: 8px 10px;
}
.caption small {
  display: block;
  color: #744f46;
  margin-top: 4px;
}
@container (max-width:470px) {
  .fitting {
    flex-direction: column;
    align-items: center;
    gap: 11px;
  }
  .mirror {
    width: 100%;
    height: 158px;
    border-radius: 16px;
  }
  .mirror .model {
    width: 98px;
  }
  .mirror b,
  .mirror :is(small, .reset) {
    top: 12px;
    left: 10px;
    transform: none;
    max-width: 28%;
    padding: 2px 6px;
  }
  .mirror :is(small, .reset) {
    left: auto;
    right: 10px;
    bottom: auto;
  }
  .shelf {
    width: 100%;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 4px;
    padding: 5px;
  }
  .shelf button {
    height: 74px;
  }
  .shelf button svg:not(.badge) {
    height: 36px;
  }
  .shelf .badge {
    width: 11px;
    height: 11px;
  }
  header button {
    font-size: 14px;
    padding: 6px 12px;
  }
  header b {
    font-size: 12px;
  }
  .caption {
    font-size: 14px;
    padding: 8px;
  }
}
</style>
