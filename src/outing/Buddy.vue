<script setup lang="ts">
import { computed } from 'vue'
import PetPicture from '../PetPicture.vue'
import StrawHat from '../StrawHat.vue'
import { wearingHat } from '../adventure'
import Puppy from './Puppy.vue'
import { trip, type Species } from './trip'
import { looks } from '../wardrobe/outfit'
import Accessory from '../wardrobe/Accessory.vue'
const props = defineProps<{
  species?: Species
  closed?: boolean
  dx?: number
  dy?: number
  preview?: string[]
}>()
const dog = computed(() => (props.species ?? trip.buddy) === 'dog')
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
      />
      <StrawHat v-if="wearingHat" class="sun-hat" />
    </template>
    <PetPicture v-else :closed="closed" :dx="dx" :dy="dy" />
    <Accessory
      v-for="item in preview ?? looks[species ?? trip.buddy]"
      :key="item"
      :item="item"
      class="worn"
      :class="{ dog, hatted: wearingHat }"
    />
  </span>
</template>
<style scoped>
.buddy {
  display: block;
  position: relative;
  aspect-ratio: 124/132;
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
