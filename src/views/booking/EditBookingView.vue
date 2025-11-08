<!-- UpdateBookingView.vue -->
<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useBookingStore } from '@/stores/booking/booking.store'
import type { BookingRequest, RoundTripBookingRequest } from '@/interfaces/booking.interface'
import VBookingForm from '@/components/booking/VBookingForm.vue'
import { useFlightStore } from '@/stores/flight/flight.store'

const router = useRouter()
const route = useRoute()
const bookingStore = useBookingStore()
const flightStore = useFlightStore()

const bookingId = ref(route.params.id as string)
const originalBooking = ref<any>(null)
const isLoading = ref(true)

const bookingModel = ref<BookingRequest>({
  flightId: '',
  classFlightId: 0,
  contactEmail: '',
  contactPhone: '',
  passengerCount: 1,
  passengers: []
})

// Computed untuk menentukan apakah booking adalah round trip
const isRoundTrip = computed(() => {
  return originalBooking.value?.tripType === 'round-trip'
})

const handleUpdateBooking = async (data: BookingRequest) => {
  try {
    // Tambahkan booking ID ke data untuk update
    const updateData = {
      ...data,
      id: bookingId.value
    }
    
    await bookingStore.updateBooking(updateData)
    router.push('/bookings')
  } catch (error) {
    console.error('Failed to update booking:', error)
  }
}



onMounted(async () => {
    await flightStore.fetchFlights()

    try {
        // Load booking data
        const booking = await bookingStore.getBookingById(bookingId.value)

        if (booking) {
            originalBooking.value = booking

            await flightStore.fetchFlights()
            const flight = flightStore.flights.find(f => f.id === booking.flightId)
            
            if (flight) {
                const classFlight = flight.classes.find(c => c.classType === booking.flightInfo?.classType)
                
                if (classFlight) {
                // Map passengers dengan seatId yang benar
                const passengersWithSeatId = await Promise.all(
                    booking.passengers.map(async (passenger) => {
                    // Cari seat berdasarkan seatCode
                    const seat = classFlight.seats?.find(s => s.seatCode === passenger.seatCode)
                    return {
                        passengerId: passenger.passengerId,
                        seatId: seat?.id || 0
                    }
                    })
                )
                
                // Populate form dengan data existing
                bookingModel.value = {
                    flightId: booking.flightId,
                    classFlightId: booking.classFlightId,
                    contactEmail: booking.contactEmail,
                    contactPhone: booking.contactPhone,
                    passengerCount: booking.passengerCount,
                    passengers: passengersWithSeatId
                }
                }
            }
        }
    } catch (error) {
    console.error('Failed to load booking:', error)
    router.push('/bookings')
    } finally {
    isLoading.value = false
    }
})
</script>

<template>
  <div class="container mx-auto px-4 py-8 max-w-4xl">
    <div class="mb-6">
      <h1 class="text-3xl font-bold text-gray-800 mb-2">Update Booking</h1>
      <p class="text-gray-600">Update for booking <strong>{{ bookingId }}</strong></p>
    </div>

    <div v-if="isLoading" class="text-center py-8">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
      <p class="mt-4 text-gray-600">Loading booking data...</p>
    </div>


    <VBookingForm 
      v-if="!isLoading && originalBooking"
      :action="handleUpdateBooking"
      :bookingModel="bookingModel"
      :isEditing="true"
      :originalBooking="originalBooking"
    />

    <div v-else-if="!isLoading" class="text-center py-8 bg-white rounded-lg shadow-md">
      <h3 class="text-xl font-semibold text-gray-700 mb-2">Booking Not Found</h3>
      <p class="text-gray-600 mb-4">The booking you're trying to edit doesn't exist.</p>
      <VButton 
        @click="router.push('/bookings')"
        class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
      >
        Back to Bookings
      </VButton>
    </div>
  </div>
</template>