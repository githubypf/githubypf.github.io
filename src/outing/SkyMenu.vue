<script setup lang="ts">
import {
  Sun,
  CloudRain,
  Snowflake,
  Sunset,
  MoonStar,
  ChevronDown,
} from 'lucide-vue-next'
import { chooseSky, skies, trip, type Sky } from './trip'
import { skyNames, weather } from './weather'
const icons = {
  clear: Sun,
  rain: CloudRain,
  snow: Snowflake,
  dusk: Sunset,
  night: MoonStar,
}
</script>
<template>
  <label class="forecast" :class="weather">
    <component :is="icons[weather]" :size="17" />{{ skyNames[weather]
    }}<ChevronDown :size="14" />
    <select
      aria-label="切换岛上天气"
      :value="trip.sky"
      @change="chooseSky(($event.target as HTMLSelectElement).value as Sky)"
    >
      <option v-for="sky in skies" :key="sky" :value="sky">
        {{ skyNames[sky] }}
      </option>
    </select>
  </label>
</template>
<style scoped>
.forecast {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: #fff1b6;
  color: #684126;
  border: 1.5px solid currentColor;
  border-radius: 9px;
  padding: 6px 8px;
  font-size: 13px;
  font-weight: bold;
  flex-shrink: 0;
}
.night {
  background: #3e406e;
  color: #fff5c3;
}
.dusk {
  background: #ffceac;
}
.snow,
.rain {
  background: #e2f5ff;
  color: #29547c;
}
.forecast:focus-within {
  outline: 3px solid #2279c1;
}
select {
  cursor: pointer;
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
}
</style>
