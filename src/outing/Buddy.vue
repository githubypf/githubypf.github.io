<script setup lang="ts">
import { computed } from 'vue'
import PetPicture from '../PetPicture.vue'
import StrawHat from '../StrawHat.vue'
import { wearingHat } from '../adventure'
import Puppy from './Puppy.vue'
import { trip, type Species } from './trip'
const props = defineProps<{
  species?: Species
  closed?: boolean
  dx?: number
  dy?: number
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
