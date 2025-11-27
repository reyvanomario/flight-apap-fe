<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import VAirplaneForm from '@/components/airplane/VAirplaneForm.vue'
import type { Airplane, AirplaneRequest } from '@/interfaces/airplane.interface'
import { useAirplaneStore } from '@/stores/airplane/airplane.store'
import VButton from '@/components/common/VButton.vue'

const showSuccessModal = ref(false)
const createdAirplane = ref<Airplane | null>(null)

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
    createdAirplane.value = createAirplaneResponse
    showSuccessModal.value = true
  }
}

const toViewAllAirplanes = () => {
  showSuccessModal.value = false
  createdAirplane.value = null
  router.push('/airplanes')
}

const toRegisterAnother = () => {
  showSuccessModal.value = false
  createdAirplane.value = null
  airplaneModel.airlineId = ''
    airplaneModel.model = ''
    airplaneModel.seatCapacity = 0
    airplaneModel.manufactureYear = new Date().getFullYear()

  router.push('/airplanes/create')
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

    <div v-if="showSuccessModal" class="fixed inset-0 flex items-center justify-center z-50">
      <div class="fixed inset-0 bg-transparent bg-opacity-30 backdrop-blur-[1px]"></div>
      <div class="bg-white rounded-2xl p-6 w-full max-w-md mx-4 shadow-2xl relative z-10">
        <div class="text-center">
          <!-- Success Icon -->
          <div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
          </div>
          
          <h3 class="text-lg font-semibold text-gray-900 mb-2">
            Airplane Registered Successfully!
          </h3>
          
          <div class="text-sm text-gray-600 mb-6">
            <div class="bg-gray-50 p-4 rounded-lg text-left space-y-3">
              <!-- Airplane ID -->
              <div class="flex items-center gap-2">
                <svg class="w-4 h-4 text-blue-500" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"/>
                  <circle cx="11.5" cy="12.5" r="1.5"/>
                </svg>
                <div>
                  <span class="font-medium text-gray-500">ID:</span>
                  <span class="ml-2 font-semibold">{{ createdAirplane?.id }}</span>
                </div>
              </div>

              <!-- Airplane Model -->
              <div class="flex items-center gap-2">
                <svg class="w-4 h-4 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/>
                </svg>
                <div>
                  <span class="font-medium text-gray-500">Model:</span>
                  <span class="ml-2 font-semibold">{{ createdAirplane?.model }}</span>
                </div>
              </div>

              <!-- Airline -->
              <div class="flex items-center gap-2">
                <svg class="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                <div>
                  <span class="font-medium text-gray-500">Airline:</span>
                  <span class="ml-2 font-semibold">{{ createdAirplane?.airlineName }}</span>
                </div>
              </div>

              <!-- Additional Info -->
              <div class="grid grid-cols-2 gap-4 pt-2 border-t border-gray-200">
                <div class="text-center">
                  <span class="block text-xs text-gray-500">Seat Capacity</span>
                  <span class="block text-sm font-semibold">{{ createdAirplane?.seatCapacity }}</span>
                </div>
                <div class="text-center">
                  <span class="block text-xs text-gray-500">Manufacture Year</span>
                  <span class="block text-sm font-semibold">{{ createdAirplane?.manufactureYear }}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="flex gap-3 justify-center">
            <VButton
              @click="toViewAllAirplanes"
              class="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
            >
              Done
            </VButton>

            <VButton
              @click="toRegisterAnother"
              class="px-6 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium transition-colors"
            >
              Register Another
            </VButton>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>

<style scoped>
/* view specific overrides (none) */
</style>