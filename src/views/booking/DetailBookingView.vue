<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import VButton from '@/components/common/VButton.vue'
import type { Booking } from '@/interfaces/booking.interface'
import { useBookingStore } from '@/stores/booking/booking.store'
import { useFlightStore } from '@/stores/flight/flight.store'
import type { Flight } from '@/interfaces/flight.interface'

const route = useRoute()
const router = useRouter()
const bookingStore = useBookingStore()
const flightStore = useFlightStore()

const flight = ref<Flight | null>(null)
const booking = ref<Booking | null>(null)
const loading = ref(false)



// Status mapping
const statusMap: { [key: number]: string } = {
  1: 'Unpaid',
  2: 'Paid',
  3: 'Cancelled',
  4: 'Rescheduled'
}

const statusColorMap: { [key: number]: string } = {
  1: 'bg-yellow-100 text-yellow-800',
  2: 'bg-green-100 text-green-800',
  3: 'bg-blue-100 text-blue-800',
  4: 'bg-red-100 text-red-800'
}

const getFlightStatusText = (status: number): string => {
  switch (status) {
    case 1: return 'Scheduled'
    case 2: return 'In Flight'
    case 3: return 'Finished'
    case 4: return 'Delayed'
    case 5: return 'Cancelled'
    default: return 'Unknown'
  }
}

// Format currency
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(amount)
}

// Format date
const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

// Format date with time
const formatDateTime = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Handle update booking
const handleUpdateBooking = () => {
  if (booking.value) {
    router.push(`/bookings/${booking.value.id}/edit`)
  }
}

// Handle cancel booking
const handleCancelBooking = async () => {
  if (booking.value && confirm('Are you sure you want to cancel this booking?')) {
    try {
      await bookingStore.deleteBooking(booking.value.id)
      router.push('/bookings')
    } catch (error) {
      console.error('Failed to cancel booking:', error)
    }
  }
}

onMounted(async () => {
  const bookingId = route.params.id as string
  if (!bookingId) return

  loading.value = true
  try {
    // Fetch booking
    const bookingData = await bookingStore.getBookingById(bookingId)
    booking.value = bookingData

    // Fetch flight hanya jika booking ada
    if (booking.value?.flightId) {
      flight.value = await flightStore.getFlightById(booking.value.flightId)
    }
  } catch (error) {
    console.error('Failed to fetch booking or flight details:', error)
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <main class="min-h-screen bg-gray-50 py-8">
    <div class="container mx-auto px-4 max-w-5xl">
      <!-- Loading State -->
      <div v-if="loading" class="flex justify-center items-center py-12">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>

      <!-- Booking Details -->
      <div v-else-if="booking" class="space-y-8">
        <!-- Header Section -->
        <div class="bg-white rounded-lg shadow-md p-6">
          <div class="flex justify-between items-start">
            <div>
              <h1 class="text-2xl font-bold text-gray-800 mb-2">
                Booking ID: {{ booking.flightInfo?.flightId || booking.id }}
              </h1>
              <span 
                class="px-3 py-1 rounded-full text-sm font-medium"
                :class="statusColorMap[booking.status]"
              >
                Status: {{ statusMap[booking.status] }}
              </span>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <!-- Left Column -->
          <div class="lg:col-span-2 space-y-8">
            <!-- Flight Information -->
            <div class="bg-white rounded-lg shadow-md p-6">
              <h2 class="text-xl font-bold text-gray-800 mb-6">Flight Information</h2>
              
              <div class="flex items-center justify-between mb-6">
                <div class="text-center">
                  <div class="text-2xl font-bold text-gray-900">{{ booking.flightInfo?.originAirportCode }}</div>
                  <div class="text-sm text-gray-600 mt-1">DEPARTURE</div>
                  <div class="text-lg font-semibold mt-2">
                    {{ formatDateTime(booking.flightInfo?.departureTime || '') }}
                  </div>
                </div>

                <div class="flex flex-col items-center mx-4 flex-1 max-w-xs">
                  <div class="text-gray-500 text-sm mb-2 text-center">Direct Flight</div>
                  <div class="w-full h-1 bg-gray-300 my-2 relative">
                    <div class="absolute inset-0 flex items-center justify-between">
                      <div class="w-2 h-2 bg-gray-400 rounded-full"></div>
                      <div class="w-2 h-2 bg-gray-400 rounded-full"></div>
                    </div>
                  </div>
                </div>

                <div class="text-center">
                  <div class="text-2xl font-bold text-gray-900">{{ booking.flightInfo?.destinationAirportCode }}</div>
                  <div class="text-sm text-gray-600 mt-1">ARRIVAL</div>
                  <div class="text-lg font-semibold mt-2">
                    {{ formatDateTime(booking.flightInfo?.arrivalTime || '') }}
                  </div>
                </div>
              </div>

              <!-- Flight Details Grid -->
              <div class="grid grid-cols-2 md:grid-cols-3 gap-6 pt-6 border-t border-gray-200">
                <div>
                  <div class="text-sm font-medium text-gray-500">AIRLINE</div>
                  <div class="text-lg font-semibold">{{ booking.flightInfo?.airlineName }}</div>
                </div>
                <div>
                  <div class="text-sm font-medium text-gray-500">AIRCRAFT</div>
                  <div class="text-lg font-semibold">{{ flight?.airplaneId }}</div>
                </div>
                <div>
                  <div class="text-sm font-medium text-gray-500">TERMINAL</div>
                  <div class="text-lg font-semibold">{{ flight?.terminal }}</div>
                </div>
                <div>
                  <div class="text-sm font-medium text-gray-500">GATE</div>
                  <div class="text-lg font-semibold">{{ flight?.gate }}</div>
                </div>
                <div>
                  <div class="text-sm font-medium text-gray-500">BAGGAGE ALLOWANCE</div>
                  <div class="text-lg font-semibold">{{ flight?.baggageAllowance }} kg</div>
                </div>
                <div>
                  <div class="text-sm font-medium text-gray-500">FLIGHT STATUS</div>
                  <div class="text-lg font-semibold text-green-600">{{ getFlightStatusText(flight?.status!) }}</div>
                </div>
              </div>

              <!-- Timestamps -->
              <div class="mt-6 pt-6 border-t border-gray-200 text-sm text-gray-500">
                <div>Created: {{ formatDateTime(booking.createdAt) }}</div>
              </div>
            </div>

            <!-- Class & Pricing -->
            <div class="bg-white rounded-lg shadow-md p-6">
              <h2 class="text-xl font-bold text-gray-800 mb-6">Class & Pricing</h2>
              
              <div class="flex justify-between items-center">
                <div>
                  <div class="text-2xl font-bold text-gray-900">{{ booking.flightInfo?.classType }}</div>
                  <div class="text-lg text-gray-600 mt-1">{{ booking.passengerCount }} Passengers</div>
                </div>
                <div class="text-3xl font-bold text-green-600">
                  {{ formatCurrency(booking.totalPrice) }}
                </div>
              </div>
            </div>
          </div>

          <!-- Right Column -->
          <div class="space-y-8">
            <!-- Contact Information -->
            <div class="bg-white rounded-lg shadow-md p-6">
              <h2 class="text-xl font-bold text-gray-800 mb-6">Contact Information</h2>
              
              <div class="space-y-4">
                <div>
                  <div class="text-sm font-medium text-gray-500 mb-1">EMAIL ADDRESS</div>
                  <div class="text-lg font-semibold">{{ booking.contactEmail }}</div>
                </div>
                <div>
                  <div class="text-sm font-medium text-gray-500 mb-1">PHONE NUMBER</div>
                  <div class="text-lg font-semibold">{{ booking.contactPhone }}</div>
                </div>
              </div>
            </div>

            <!-- Passenger Details -->
            <div class="bg-white rounded-lg shadow-md p-6">
              <h2 class="text-xl font-bold text-gray-800 mb-6">Passenger Details</h2>
              
              <div class="space-y-6">
                <div 
                  v-for="(passenger, index) in booking.passengers" 
                  :key="passenger.passengerId"
                  class="border border-gray-200 rounded-lg p-4"
                >
                  <h3 class="text-lg font-semibold mb-4">Passenger {{ index + 1 }}</h3>
                  
                  <div class="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div class="font-medium text-gray-500">FULL NAME</div>
                      <div class="font-semibold overflow-hidden">{{ passenger.fullName }}</div>
                    </div>
                    <div>
                      <div class="font-medium text-gray-500">ID/PASSPORT</div>
                      <div class="font-semibold overflow-hidden">{{ passenger.idPassport }}</div>
                    </div>
                    <div class="col-span-2">
                      <div class="font-medium text-gray-500">SEAT CODE</div>
                      <div class="font-semibold">{{ passenger.seatCode || 'Not assigned' }}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Available Actions -->
            <div class="bg-white rounded-lg shadow-md p-6">
              <h2 class="text-xl font-bold text-gray-800 mb-6">Available Actions</h2>
              
              <div class="space-y-4">
                <VButton
                  class="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-md transition-colors flex items-center justify-center"
                  @click="handleUpdateBooking"
                >
                  <i class="fas fa-edit mr-2"></i>
                  Update Booking
                </VButton>

                <VButton
                  class="w-full bg-red-600 hover:bg-red-700 text-white font-medium py-3 rounded-md transition-colors flex items-center justify-center"
                  @click="handleCancelBooking"
                  :disabled="booking.status === 3"
                >
                  <i class="fas fa-times mr-2"></i>
                  Cancel Booking
                </VButton>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Not Found State -->
      <div v-else class="text-center py-12">
        <i class="fas fa-exclamation-triangle text-gray-300 text-5xl mb-4"></i>
        <h3 class="text-lg font-medium text-gray-900 mb-1">Booking not found</h3>
        <p class="text-gray-500 mb-4">The booking you're looking for doesn't exist.</p>
        <VButton 
          class="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-md transition-colors"
          @click="router.push('/bookings')"
        >
          Back to Bookings
        </VButton>
      </div>
    </div>
  </main>
</template>

<style scoped>
@reference "@/assets/main.css";
</style>