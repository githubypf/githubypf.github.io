<script setup lang="ts">
import { Medal, ChevronRight } from 'lucide-vue-next'
import { events, medals, record, visitEvent, wonAll } from './rally'
import { openApp } from '../system'
import Puppy from '../outing/Puppy.vue'
import Accessory from '../wardrobe/Accessory.vue'
import { previewGift } from '../wardrobe/outfit'
function fitting() {
  previewGift.value = 'frog'
  openApp('wardrobe')
}
</script>
<template>
  <section class="rally" aria-label="山湖游园会">
    <header>
      <b>山湖游园会</b>
      <small>{{ medals }}/{{ events.length }}</small>
      <button class="reward" @click="fitting">
        <Accessory item="frog" />
        {{ wonAll ? '去戴小蛙发夹' : '集章领小蛙发夹' }}
        <ChevronRight :size="14" />
      </button>
    </header>
    <div class="rides">
      <button
        v-for="e in events"
        :key="e.id"
        :data-ride="e.id"
        :style="{ background: e.color }"
        @click="visitEvent(e.id)"
      >
        <svg
          class="scene"
          viewBox="0 0 96 60"
          aria-hidden="true"
          shape-rendering="crispEdges"
        >
          <path
            fill="#fffdf3"
            d="M2 14h5v-4h5V7h11v3h4v4h5v3H2Zm63-4h5V7h4V4h10v3h4v3h5v3H65Z"
          />
          <path fill="#fff4b1" d="M72 12h3V9h10v3h4v10h-4v3H75v-3h-3Z" />
          <template v-if="e.id === 'parcel'">
            <path
              fill="#83bb53"
              d="M0 33h11v-4h7v3h7v5h56v-7h4v-3h7v5h4v28H0Z"
            />
            <path fill="#b3da55" d="M0 39h96v21H0Z" />
            <path
              fill="#fff5a6"
              d="M2 43h8v3H2Zm79 7h6v3h-6ZM10 54h4v2h-4Zm80-12h5v2h-5Z"
            />
            <path fill="#592e32" d="M68 20h13v2h3v16H77v10h-6V38H58V24h3v-4Z" />
            <path fill="#e44b49" d="M60 25h3v-3h17v2h2v12H60Z" />
            <path fill="#ff9870" d="M63 22h13v2H63Zm-3 3h7v3h-7Z" />
            <path fill="#71303c" d="M72 24h6v2h2v10h-2v-9h-2v-1h-4Z" />
            <path
              fill="#ffc553"
              d="M73 33h2v7h-2Zm0 6h2v8h-2ZM66 22h2v9h-2Zm0-3h8v5h-8Z"
            />
            <Puppy x="10" y="5" width="50" height="50" />
            <path fill="#512b35" d="M41 39h21v15H41Z" />
            <path fill="#fffdec" d="M43 41h17v11H43Z" />
            <path
              fill="#d05840"
              d="M43 41h3v2h3v2h5v-2h3v-2h3v3h-3v2h-3v2h-5v-2h-3v-2h-3Z"
            />
          </template>
          <template v-else>
            <path
              fill="#52ac97"
              d="M0 31h5v-6h5v-4h7v4h6v5h19v-5h7v-4h15v3h7v5h9v-3h8v-4h8v34H0Z"
            />
            <path fill="#57c3dd" d="M0 34h96v26H0Z" />
            <path
              fill="#308fc1"
              d="M0 53h12v-3h12v5h14v2h31v-3h9v-4h18v10H0Zm6-14h14v2H6Zm73 1h11v2H79Z"
            />
            <path
              fill="#f3ffdb"
              d="M1 43h8v2H1Zm80 3h11v2H81Zm-55 8h20v2H26Zm40-2h7v2h-7Z"
            />
          </template>
          <g v-if="e.id === 'sail'">
            <path
              fill="#344269"
              d="M17 29h10v2h9v-5h4v-6h4v-6h4V9h4v7h4v6h4v5h4v3h6v-2h10v4h-3v5h-4v6h-4v6H28v-5h-4v-6h-4v-5h-3Z"
            />
            <path
              fill="#fffbe8"
              d="M22 32h6v2h12v2h6v2h10v2h4v-4h6v-3h8v3h-4v6h-4v4H31v-4h-4v-5h-5ZM32 31h7v-4h4v-6h4v-5h3v18H32Z"
            />
            <path
              fill="#90aaee"
              d="M50 16h1v4h3v5h4v4h3v3h-6v3h-5Zm-8 29h9v-4h6v-2h3v-3h6v-3h6v2h-5v4h-5v3h-5v4H42Z"
            />
            <path fill="#f05045" d="M47 4h15v3h-4v2h-9v5h-2Z" />
            <path
              fill="#ffda38"
              stroke="#97561a"
              d="M10 19h4v4h4v4h-4v4h-4v-4H6v-4h4Z"
            />
          </g>
          <g v-if="e.id === 'pond'">
            <path fill="#27784a" d="M22 41h8v-3h37v3h7v7h-8v4H30v-3h-8Z" />
            <path
              fill="#8ed342"
              d="M24 41h8v-3h33v3h6v4h-7v3H47v-4h-4v4H32v-3h-8Z"
            />
            <path fill="#315438" d="M29 33h5v-5h27v4h6v10H29Z" />
            <path fill="#abdf5b" d="M31 35h34v5H31Z" />
            <path fill="#fff9cd" d="M40 35h16v6H40Z" />
            <Accessory item="frog" x="26" y="6" width="44" height="32" />
            <path fill="#fffcbd" d="M8 24h3v6h-3v3H5v-6h3Zm71-2h5v4h-5Z" />
            <path fill="#35854f" d="M0 47h21v5H0Zm72-8h24v4H72Z" />
            <path
              fill="#ff8097"
              d="M6 38h3v4h3v-7h3v6h4v4h-3v2H9v-3H6Zm73-7h4v3h3v-5h3v5h4v3h-4v2h-7v-3h-3Z"
            />
          </g>
        </svg>
        <span
          ><b>{{ e.title }}</b>
          <small v-if="record[e.id] !== undefined" class="score"
            >最佳 {{ record[e.id] }} 分</small
          >
          <small v-else>{{ e.hint }}</small>
        </span>
        <Medal
          v-if="record[e.id] !== undefined"
          class="medal"
          :size="20"
          aria-label="已获奖章"
        />
      </button>
    </div>
  </section>
</template>
<style scoped>
.rally {
  position: relative;
  border: 2px solid #25304a;
  border-radius: 14px;
  padding: 12px;
  margin-bottom: 16px;
  background: #e2f5ee;
  box-shadow: 0 3px #25304a;
  overflow: hidden;
}
.rally:before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 6px;
  background: repeating-linear-gradient(
    90deg,
    #159784 0 15px,
    #f9ebc2 15px 29px,
    #fe8262 29px 44px,
    #f9ebc2 44px 58px
  );
}
header,
.rides button {
  display: flex;
  align-items: center;
  gap: 8px;
}
header {
  margin-bottom: 9px;
}
header b {
  font-size: clamp(14px, 3.8cqw, 18px);
  color: #174e4b;
}
header small {
  color: white;
  background: #226960;
  font-weight: 700;
  font-size: 12px;
  padding: 2px 6px;
  border-radius: 5px;
}
.reward {
  margin-left: auto;
  font-weight: 600;
  color: #124d42;
  gap: 4px;
  font-size: 13px;
}
.reward:hover {
  text-decoration: underline;
}
.reward .frog {
  width: 32px;
}
.rides {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}
.rides button {
  overflow: hidden;
  border-radius: 9px;
  border: 2px solid #22273a;
  box-shadow: 0 2px #22273a;
  position: relative;
  padding: 0;
  text-align: left;
  justify-content: flex-start;
  transition: transform 0.15s;
}
.rides button:hover {
  transform: translateY(-2px);
}
.rides span {
  display: grid;
  gap: 4px;
  padding-block: 6px;
}
.scene {
  width: 43%;
  flex: none;
  align-self: end;
}
.rides small {
  text-wrap: balance;
  color: #374661;
  font-size: 12px;
}
.medal {
  position: absolute;
  top: 3px;
  right: 3px;
  color: #713913;
  fill: #ffd549;
}
@container (max-width:735px) {
  .rides button {
    flex-direction: column;
    justify-content: space-between;
    gap: 0;
    text-align: center;
  }
  .rides span {
    padding: 5px 2px;
    gap: 2px;
  }
  .scene {
    align-self: center;
    width: 100%;
    max-width: 118px;
  }
  .rides b {
    font-size: 15px;
  }
}
@container (max-width:500px) {
  .rally {
    padding: 10px 7px 8px;
  }
  header {
    gap: 4px;
    margin-bottom: 6px;
  }
  .reward {
    font-size: 12px;
  }
  .rides {
    gap: 6px;
  }
  .rides b {
    font-size: clamp(12px, 3.5cqw, 15px);
  }
  .rides small:not(.score),
  .reward :deep(.lucide) {
    display: none;
  }
  .reward .frog {
    width: 24px;
  }
}
@container (max-width:345px) {
  .reward .frog {
    display: none;
  }
}
</style>
