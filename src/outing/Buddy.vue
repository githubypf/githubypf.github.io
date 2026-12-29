<script setup lang="ts">
import { computed } from 'vue'
import PetPicture from '../PetPicture.vue'
import StrawHat from '../StrawHat.vue'
import { wearingHat } from '../adventure'
import Puppy from './Puppy.vue'
import { trip, type Species } from './trip'
import { looks } from '../wardrobe/outfit'
import Accessory from '../wardrobe/Accessory.vue'
import Effects from '../pets/Effects.vue'
import type { Motion } from '../pets/motion'
const props = defineProps<{
  species?: Species
  closed?: boolean
  dx?: number
  dy?: number
  preview?: string[]
  motion?: Motion
}>()
const dog = computed(() => (props.species ?? trip.buddy) === 'dog')
// The hat and hair clips pivot with the ears. A resting chin covers the collar.
function attachment(item: string) {
  const m = props.motion
  if (!m) return
  const head = ['hat', 'star', 'flower', 'frog'].includes(item)
  const side = ['bird', 'lantern', 'post'].includes(item)
  const weight = side ? 0.32 : head ? 1 : 0.85
  return {
    transformOrigin: dog.value ? '42.86% 41.85%' : '38.71% 27.27%',
    transform: `translate(${(m.headX * weight) / 1.24}%, ${(m.headY * weight) / 1.32}%) rotate(${m.tilt * weight}deg)`,
    opacity:
      head || (side && item !== 'post') ? 1 : Math.max(0, 1 - m.curl * 1.6),
  }
}
</script>
<template>
  <span class="buddy" aria-hidden="true">
    <template v-if="dog">
      <Puppy
        class="pup"
        :coat="trip.pupCoat"
        :closed="closed"
        :dx="dx"
        :dy="dy"
        :motion="motion"
      />
      <span v-if="wearingHat" class="attachment" :style="attachment('hat')"
        ><StrawHat class="sun-hat"
      /></span>
    </template>
    <PetPicture v-else :closed="closed" :dx="dx" :dy="dy" :motion="motion" />
    <span
      v-for="item in preview ?? looks[species ?? trip.buddy]"
      :key="item"
      class="attachment"
      :style="attachment(item)"
    >
      <Accessory
        :item="item"
        class="worn"
        :class="{ dog, hatted: wearingHat }"
      />
    </span>
    <Effects
      v-if="motion && motion.action !== 'idle' && motion.action !== 'drag'"
      :motion="motion"
      :dog="dog"
    />
  </span>
</template>
<style scoped>
.buddy {
  display: block;
  position: relative;
  aspect-ratio: 124/132;
}
.attachment {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.pup {
  display: block;
  width: 100%;
  position: absolute;
  bottom: 0;
}
.sun-hat {
  position: absolute;
  width: 73%;
  top: -9%;
  left: 10%;
  transform: rotate(-8deg);
}
</style>
