<script setup lang="ts">
import { reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import VAirplaneForm from '@/components/airplane/VAirplaneForm.vue'
import type { AirplaneRequest } from '@/interfaces/airplane.interface'
import { useAirplaneStore } from '@/stores/airplane/airplane.store'

const route = useRoute()
const router = useRouter()
const airplaneStore = useAirplaneStore()

const id = route.params.id as string


const airplaneModel = reactive<AirplaneRequest>({
    id: id,
    airlineId: '',
    model: '',
    seatCapacity: 0,
    manufactureYear: 0,
})

onMounted(async () => {
  const existing = await airplaneStore.getAirplaneById(id)

  if (!existing) {
    router.replace('/airplanes')
    return
  }

  airplaneModel.id = existing.id
  airplaneModel.airlineId = existing.airlineId || ''
  airplaneModel.model = existing.model || ''
  airplaneModel.seatCapacity = existing.seatCapacity || 0
  airplaneModel.manufactureYear = existing.manufactureYear || 0
  
})

const updateAirplane = async (bodyRequest: AirplaneRequest) => {
  const updateData: AirplaneRequest = {
    id: id,
    ...bodyRequest
  }

  const result = await airplaneStore.updateAirplane(updateData)

  if (result) {
    router.push('/airplanes')
  }
}
</script>

<template>
  <main class="w-full min-h-screen bg-pink-500/20 pt-24 py-10 px-4 overflow-y-auto">
    <div
      class="mx-auto w-full max-w-3xl bg-white shadow-lg rounded-2xl p-6 md:p-8 flex flex-col gap-4"
    >
      <h1 class="text-pink-600 font-bold text-xl">Edit Airplane</h1>
      <VAirplaneForm :airplaneModel="airplaneModel" :action="updateAirplane" :isEditing="true" />
    </div>
  </main>
</template>

<style scoped>
/* view specific overrides (none) */
</style>