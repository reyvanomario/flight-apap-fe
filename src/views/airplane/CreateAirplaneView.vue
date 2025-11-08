<script setup lang="ts">
import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import VAirplaneForm from '@/components/airplane/VAirplaneForm.vue'
import type { AirplaneRequest } from '@/interfaces/airplane.interface'
import { useAirplaneStore } from '@/stores/airplane/airplane.store'

const router = useRouter()

const airplaneStore = useAirplaneStore()

const airplaneModel = reactive<AirplaneRequest>({
    airlineId: '',
    model: '',
    seatCapacity: 0,
    manufactureYear: 0,
})

const addAirplane = async (bodyRequest: AirplaneRequest) => {
  const createAirplaneResponse = await airplaneStore.createAirplane(bodyRequest)

  if (createAirplaneResponse) {
    router.push('/airplanes')
  }
}
</script>

<template>
  <main class="w-full min-h-screen bg-pink-500/20 pt-24 py-10 px-4 overflow-y-auto">
    <div
      class="mx-auto w-full max-w-3xl bg-white shadow-lg rounded-2xl p-6 md:p-8 flex flex-col gap-4"
    >
      <h1 class="text-pink-600 font-bold text-xl">Register New Airplane</h1>
      <VAirplaneForm :airplaneModel="airplaneModel" :action="addAirplane" />
    </div>
  </main>
</template>

<style scoped>
/* view specific overrides (none) */
</style>