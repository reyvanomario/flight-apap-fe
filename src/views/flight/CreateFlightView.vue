<script setup lang="ts">
import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import VFlightForm from '@/components/flight/VFlightForm.vue'
import type { FlightRequest } from '@/interfaces/flight.interface'
import { useFlightStore } from '@/stores/flight/flight.store'

const router = useRouter()

const flightStore = useFlightStore()

const flightModel = reactive<FlightRequest>({
    airlineId: '',
    airplaneId: '',
    originAirportCode: '',
    destinationAirportCode: '',
    departureTime: '',
    arrivalTime: '',
    terminal: '',
    gate: '',
    baggageAllowance: 0,
    facilities: '',
    classFlights: []
})

const addFlight = async (bodyRequest: FlightRequest) => {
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
    ...bodyRequest,
    departureTime: formatLocalDateTime(bodyRequest.departureTime),
    arrivalTime: formatLocalDateTime(bodyRequest.arrivalTime),
  }

  console.log('Flight request to backend:', formattedFlightRequest)

  const createFlightResponse = await flightStore.createFlight(formattedFlightRequest)

  if (createFlightResponse) {
    router.push('/flights')
  }
}
</script>

<template>
  <main class="w-full min-h-screen bg-pink-500/20 pt-24 py-10 px-4 overflow-y-auto">
    <div
      class="mx-auto w-full max-w-3xl bg-white shadow-lg rounded-2xl p-6 md:p-8 flex flex-col gap-4"
    >
      <h1 class="text-pink-600 font-bold text-xl">Create New Flight</h1>
      <VFlightForm :flightModel="flightModel" :action="addFlight" />
    </div>
  </main>
</template>

<style scoped>
/* view specific overrides (none) */
</style>