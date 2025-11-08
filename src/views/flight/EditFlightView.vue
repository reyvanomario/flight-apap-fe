<script setup lang="ts">
import { reactive, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import type { AirplaneRequest } from '@/interfaces/airplane.interface'
import { useAirplaneStore } from '@/stores/airplane/airplane.store'
import VFlightForm from '@/components/flight/VFlightForm.vue'
import { useFlightStore } from '@/stores/flight/flight.store'
import type { Flight, UpdateFlightRequest } from '@/interfaces/flight.interface'


const route = useRoute()
const router = useRouter()
const flightStore = useFlightStore()
const airplaneStore = useAirplaneStore()

const id = route.params.id as string
const existingFlight = ref<Flight | null>(null);

const flightModel = reactive<UpdateFlightRequest>({
    departureTime: '',
    arrivalTime: '',
    terminal: '',
    gate: '',
    baggageAllowance: 0,
    facilities: '',
    classFlights: []
})

onMounted(async () => {
  const existing = await flightStore.getFlightById(id)

  if (!existing) {
    router.replace('/flights')
    return
  }

  existingFlight.value = existing

  flightModel.departureTime = existing.departureTime || ''
  flightModel.arrivalTime = existing.arrivalTime || ''
  flightModel.terminal = existing.terminal || ''
  flightModel.gate = existing.gate || ''
  flightModel.baggageAllowance = existing.baggageAllowance || 0
  flightModel.facilities = existing.facilities || ''
  flightModel.classFlights = existing.classes.map(cls => ({
                id: cls.id,
                classType: cls.classType,
                seatCapacity: cls.seatCapacity,
                price: cls.price
            }))
  
})

const updateFlight = async (bodyRequest: UpdateFlightRequest) => {
    const formatLocalDateTime = (dateString: string) => {
        const date = new Date(dateString)
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')
        const hours = String(date.getHours()).padStart(2, '0')
        const minutes = String(date.getMinutes()).padStart(2, '0')
        const seconds = String(date.getSeconds()).padStart(2, '0')
        return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`
    }
  const formattedFlightRequest = {
    id,
    ...bodyRequest,
    departureTime: formatLocalDateTime(bodyRequest.departureTime),
    arrivalTime: formatLocalDateTime(bodyRequest.arrivalTime),
  }

  const updateFlightResponse = await flightStore.updateFlight(formattedFlightRequest)

  if (updateFlightResponse) {
    router.push('/flights')
  }
}
</script>

<template>
  <main class="w-full min-h-screen bg-pink-500/20 pt-24 py-10 px-4 overflow-y-auto">
    <div
      class="mx-auto w-full max-w-3xl bg-white shadow-lg rounded-2xl p-6 md:p-8 flex flex-col gap-4"
    >
      <h1 class="text-pink-600 font-bold text-xl">Edit Flight</h1>
      <VFlightForm :flightModel="flightModel" :action="updateFlight" :isEdit="true" :existingFlight="existingFlight" />
    </div>
  </main>
</template>

<style scoped>
/* view specific overrides (none) */
</style>