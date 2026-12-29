<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock3,
  Download,
  Mail,
  MailOpen,
  Send,
  Stamp,
} from 'lucide-vue-next'
import {
  trip,
  sender,
  senderName,
  destinations,
  durations,
  sendLetter,
  receiveLetter,
  mailCount,
  secondsLeft,
  mailReady,
  place,
} from './trip'
import { sprite, download } from './print'
import { openApp } from '../system'
import Buddy from './Buddy.vue'
import AwayScene from './AwayScene.vue'

const notes = [
  '本来想拍海给你看，结果小火车一晃，照片里全是我的胡子。回程我还要坐靠窗那边。',
  '泡温泉的时候，一片红叶落在鼻尖上。我没打喷嚏，忍住了。现在它夹在这封信里。',
  '天上那条绿丝带飘了好久。我伸爪去捞湖里那条，没捞着，倒是把星星都拨散了。',
  '火车拐过弯，整扇窗突然变成蓝色。我摇着尾巴看了半天，才发现海一直在跟我跑。',
  '门口的阿婆说我像一块烤红薯，转身真的拿了一块给我。给你留的那一半，还热着呢。',
  '雪地上有两行脚印，一行去的，一行回来的。下次一起走吧，我想看看四行是什么样。',
]
const stamps = ['海风号', '晚枫汤', '北极光']
const picked = ref(trip.envelope?.slot ?? defaultSlot())
const card = ref<HTMLDivElement>()
const justOpened = ref<number>()
const failed = ref(false)
const printing = ref(false)
const count = computed(() => trip.letters.filter(Boolean).length)
const received = computed(() => trip.letters[picked.value])
const destination = computed(() => picked.value % destinations.length)
const title = computed(() => destinations[destination.value])
const traveller = computed(() => senderName(picked.value))
const postmark = computed(() =>
  new Date(received.value).toLocaleDateString('sv-SE').replaceAll('-', '.'),
)
const mine = computed(() => trip.envelope?.slot === picked.value)
const progress = computed(() =>
  trip.envelope ? 1 - secondsLeft.value / durations[trip.envelope.slot % 3] : 0,
)
function defaultSlot() {
  const first = trip.buddy === 'dog' ? destinations.length : 0
  const idx = trip.letters.findIndex(
    (date, i) => !date && sender(i) === trip.buddy,
  )
  return idx < 0 ? first : idx
}
watch(
  () => trip.buddy,
  () => {
    picked.value = defaultSlot()
  },
)
watch(picked, () => {
  justOpened.value = undefined
  failed.value = false
})
function open() {
  const slot = receiveLetter()
  if (slot === undefined) return
  picked.value = slot
  justOpened.value = slot
}
function showPending() {
  if (trip.envelope) picked.value = trip.envelope.slot
}
async function save() {
  const scene = card.value
  if (!scene || !received.value || printing.value) return
  const slot = picked.value
  const caption = title.value,
    date = postmark.value,
    name = traveller.value
  const canvas = document.createElement('canvas')
  canvas.width = 1344
  canvas.height = 924
  const ctx = canvas.getContext('2d')!
  printing.value = true
  failed.value = false
  try {
    const kitten = scene.querySelector('canvas')
    const puppy = scene.querySelector<SVGSVGElement>('.pup')
    const hat = scene.querySelector<SVGSVGElement>('.sun-hat,.hat')
    const [backdrop, animal, cap] = await Promise.all([
      sprite(scene.querySelector<SVGSVGElement>('.landscape')!),
      puppy ? sprite(puppy) : kitten,
      hat ? sprite(hat) : null,
    ])
    if (slot !== picked.value || !animal) return
    ctx.scale(4, 4)
    ctx.imageSmoothingEnabled = false
    ctx.fillStyle = '#fffcf0'
    ctx.fillRect(0, 0, 336, 231)
    ctx.drawImage(backdrop, 8, 8, 320, 134)
    if (puppy) ctx.drawImage(animal, 52, 89, 44, 44)
    else ctx.drawImage(animal, 52, 86, 44, 47)
    if (cap) ctx.drawImage(cap, puppy ? 56 : 52, puppy ? 82 : 78, 34, 15)
    ctx.save()
    ctx.translate(295, 41)
    ctx.rotate(0.17)
    ctx.fillStyle = '#fff6dcdb'
    ctx.strokeStyle = '#953c36'
    for (const radius of [25, 22]) {
      ctx.beginPath()
      ctx.arc(0, 0, radius, 0, Math.PI * 2)
      if (radius === 25) ctx.fill()
      ctx.stroke()
    }
    ctx.textAlign = 'center'
    ctx.fillStyle = '#953c36'
    ctx.font = 'bold 10px sans-serif'
    ctx.fillText(stamps[destination.value], 0, -1)
    ctx.font = 'bold 6px sans-serif'
    ctx.fillText(date, 0, 9)
    ctx.restore()
    ctx.font = 'bold 11px sans-serif'
    ctx.fillStyle = '#953c36'
    ctx.fillText(caption + '   /   ' + date, 10, 160)
    ctx.textAlign = 'right'
    ctx.fillText(name + '  寄', 326, 160, 119)
    ctx.textAlign = 'left'
    ctx.fillStyle = '#293549'
    ctx.font = '10px sans-serif'
    let line = '',
      y = 181
    for (const ch of notes[slot]) {
      if (ctx.measureText(line + ch).width > 308 && !'，。！'.includes(ch)) {
        ctx.fillText(line, 10, y)
        line = ''
        y += 16
      }
      line += ch
    }
    ctx.fillText(line, 10, y)
    for (let i = 0; i < 34; i++) {
      ctx.fillStyle = i % 2 ? '#507aa6' : '#c85749'
      ctx.fillRect(i * 10, 226, 8, 3)
    }
    download(canvas, '山湖来信-' + caption + '-' + date)
  } catch {
    failed.value = true
  } finally {
    printing.value = false
  }
}
</script>
<template>
  <div class="post">
    <div class="head">
      <button class="home" @click="place = 'map'">
        <ArrowLeft :size="16" />地图
      </button>
      <h2>旅行邮局</h2>
      <span><MailOpen :size="16" />{{ count }} / {{ mailCount }}</span>
    </div>
    <div class="grid">
      <article>
        <div class="picture" ref="card">
          <AwayScene class="landscape" :index="destination" />
          <Buddy :species="sender(picked)" class="passenger" />
          <span class="seal" v-if="received"
            >{{ stamps[destination] }}<small>{{ postmark }}</small></span
          >
        </div>
        <div class="front">
          <b>{{ title }}</b>
          <span>{{ traveller }}{{ received ? ' 寄' : '的旅途' }}</span>
        </div>
        <div v-if="received">
          <p class="story">{{ notes[picked] }}</p>
          <div class="signed">
            <span role="status">{{
              failed
                ? '保存失败，请重试'
                : justOpened === picked
                  ? '饼干 +2 · 亲密度 +3'
                  : postmark
            }}</span>
            <button class="download" :disabled="printing" @click="save">
              <Download :size="15" />保存来信
            </button>
          </div>
        </div>
        <div v-else-if="trip.envelope" class="posting">
          <template v-if="mine">
            <p>
              {{
                mailReady
                  ? '信封上还有一枚小小的爪印。'
                  : '信在路上，可以先去别处逛逛。'
              }}
            </p>
            <button v-if="mailReady" class="primary collect" @click="open">
              <MailOpen :size="18" />拆开来信
            </button>
            <div v-else class="meter">
              <i :style="{ width: progress * 100 + '%' }"></i
              ><b><Clock3 :size="16" />还有 {{ secondsLeft }} 秒</b>
            </div>
          </template>
          <template v-else>
            <p>一次可以寄出一封。收下上一封再出发吧。</p>
            <button class="primary pending" @click="showPending">
              查看来信<ArrowRight :size="16" />
            </button>
          </template>
        </div>
        <div v-else class="posting">
          <p>
            让{{ traveller }}从这里寄一封信回来，{{ durations[destination] }}
            秒后送达。离开网页也能计时。
          </p>
          <button class="primary send" @click="sendLetter(picked)">
            <Send :size="16" />出发寄信
          </button>
        </div>
      </article>
      <div class="stamps">
        <h3>
          <Stamp :size="17" />{{
            count === mailCount ? '六枚邮戳集齐啦！' : '挑一张车票'
          }}
        </h3>
        <div class="tickets">
          <button
            class="ticket"
            v-for="(_, i) in trip.letters"
            :key="i"
            :aria-pressed="picked === i"
            @click="picked = i"
          >
            <Buddy :species="sender(i)" />
            <span
              >{{ destinations[i % 3] }}<small>{{ senderName(i) }}</small></span
            >
            <Check v-if="trip.letters[i]" :size="18" />
            <Mail v-else-if="trip.envelope?.slot === i" :size="17" />
            <small v-else>{{ durations[i % 3] }}s</small>
          </button>
        </div>
        <button
          v-if="trip.envelope && !mine && received"
          class="pending"
          @click="showPending"
        >
          <Mail :size="15" />{{ mailReady ? '有一封来信待拆' : '查看投递进度' }}
        </button>
        <button v-else class="pending" @click="openApp('puzzle')">
          去拼旅行风景 <ArrowRight :size="15" />
        </button>
      </div>
    </div>
  </div>
</template>
<style scoped>
.post {
  font-size: 14px;
}
.head,
h2,
h3,
.head span,
.front,
.signed,
.ticket,
.meter b {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0;
}
.head,
.front,
.signed {
  justify-content: space-between;
}
.head {
  margin: 0 0 12px;
  font-weight: bold;
}
h2 {
  font-size: 17px;
}
.head span {
  color: #8e443c;
}
.home,
.download,
.pending {
  padding: 7px 10px;
  border-radius: 8px;
  font-weight: bold;
  font-size: 13px;
  border: 1px solid #c6b28a;
  background: #fffef9;
}
.home:hover,
.download:hover {
  background: #ffefb9;
}
.grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) clamp(188px, 25cqw, 208px);
  gap: 18px;
  align-items: start;
}
article {
  border-radius: 11px;
  background: repeating-linear-gradient(
    130deg,
    #d36054 0 12px,
    #fff8e9 12px 21px,
    #5691b1 21px 34px,
    #fff8e9 34px 43px
  );
  border: 1px solid #c1a977;
  padding: 6px;
  box-shadow: 0 3px #d9c9ae;
}
article > div {
  background: #fffdf1;
  padding: 0 12px 12px;
}
.picture {
  position: relative;
  padding: 6px;
  border-radius: 7px 7px 0 0;
  overflow: hidden;
}
.landscape {
  display: block;
  width: 100%;
  border-radius: 4px;
}
.passenger {
  position: absolute;
  width: 13.6%;
  left: 14.5%;
  bottom: 9%;
  filter: drop-shadow(0 3px #321d3f66);
}
.seal {
  display: grid;
  place-content: center;
  font-size: clamp(11px, 1.9cqw, 15px);
  aspect-ratio: 1;
  letter-spacing: 1px;
  border-radius: 50%;
  text-align: center;
  position: absolute;
  right: 5%;
  top: 8%;
  color: #93382f;
  background: #fff7d9de;
  width: 18%;
  min-width: 57px;
  transform: rotate(12deg);
  border: 4px double currentColor;
  font-weight: bold;
}
.seal small {
  font-size: clamp(8px, 1.3cqw, 11px);
  letter-spacing: 0px;
}
.front {
  font-weight: bold;
  font-size: 16px;
  padding-top: 5px;
  color: #8f4038;
}
.front span {
  font-size: 13px;
}
p {
  margin: 0 0 10px;
  line-height: 1.75;
}
.story {
  background: repeating-linear-gradient(
    transparent 0 calc(1.75em - 1px),
    #eee4c9 calc(1.75em - 1px) 1.75em
  );
  font-size: 15px;
}
.signed {
  font-size: 12px;
  color: #73493d;
}
.primary,
.meter {
  position: relative;
  display: flex;
  min-height: 42px;
  width: 100%;
  border: 2px solid #403440;
  border-radius: 10px;
  font-weight: bold;
  justify-content: center;
  align-items: center;
  background: #ffca75;
  box-shadow: 0 2px #403440;
}
.primary:hover {
  background: #ffdb97;
}
.meter {
  overflow: hidden;
  background: #e3f0fa;
}
.meter i {
  position: absolute;
  inset: 0 auto 0 0;
  background: #a5dea4;
}
.meter b {
  position: relative;
}
h3 {
  font-size: 15px;
  margin-bottom: 10px;
}
.tickets {
  display: grid;
  gap: 6px;
}
.ticket {
  padding: 6px;
  border: 1px solid #cdb998;
  border-radius: 9px;
  color: #3b3746;
  background: #fffefa;
  text-align: left;
  font-size: 13px;
  font-weight: bold;
  justify-content: flex-start;
}
.ticket span:not(.buddy) {
  flex: 1;
  min-width: 0;
}
.ticket small {
  display: block;
  color: #716552;
  font-weight: normal;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 7em;
  font-size: 12px;
}
.ticket .buddy {
  width: 31px;
  flex-shrink: 0;
}
.ticket[aria-pressed='true'] {
  background: #ffe5af;
  border-color: #ac511a;
  box-shadow: inset 0 0 0 1px #bc661f;
}
.ticket:hover {
  border-color: #ac511a;
}
.ticket svg {
  color: #237049;
}
.pending {
  margin-top: 8px;
  width: 100%;
  background: #ffe2cc;
}
@container (max-width:670px) {
  .grid {
    grid-template-columns: 100%;
    gap: 16px;
  }
  .tickets {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .ticket {
    font-size: 12px;
    gap: 4px;
    padding: 4px 5px;
  }
  .ticket .buddy {
    width: 26px;
  }
  .ticket small {
    max-width: 5.4em;
    font-size: 11px;
  }
  .front {
    font-size: 14px;
  }
  article > div {
    padding: 0 9px 10px;
  }
  .picture {
    padding: 4px;
  }
  .front {
    padding-top: 4px;
  }
  p,
  .story {
    font-size: 13px;
  }
}
@container (max-width:345px) {
  .ticket .buddy {
    width: 21px;
  }
  .ticket {
    gap: 2px;
    padding: 5px 3px;
  }
}
</style>
