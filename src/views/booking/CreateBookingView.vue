<!-- CreateBooking.vue -->
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useBookingStore } from '@/stores/booking/booking.store'
import type { BookingRequest, RoundTripBookingRequest } from '@/interfaces/booking.interface'
import VBookingForm from '@/components/booking/VBookingForm.vue'

const router = useRouter()
const bookingStore = useBookingStore()

const bookingModel = ref<BookingRequest>({
  flightId: '',
  classFlightId: 0,
  contactEmail: '',
  contactPhone: '',
  passengerCount: 1,
  passengers: []
})

const handleCreateBooking = async (data: BookingRequest) => {
  try {
    await bookingStore.createBooking(data)
    router.push('/bookings')
  } catch (error) {
    console.error('Failed to create booking:', error)
  }
}

const handleCreateRoundTripBooking = async (data: RoundTripBookingRequest) => {
  try {
    await bookingStore.createRoundTripBooking(data)
    router.push('/bookings')
  } catch (error) {
    console.error('Failed to create round trip booking:', error)
  }
}

onMounted(() => {
  // Initialize dengan data dari route query jika ada
  const route = useRoute()
  if (route.query.contactEmail) {
    bookingModel.value.contactEmail = route.query.contactEmail as string
  }
  if (route.query.contactPhone) {
    bookingModel.value.contactPhone = route.query.contactPhone as string
  }
})
</script>

<template>
  <div class="container mx-auto px-4 py-8 max-w-4xl">
    <h1 class="text-3xl font-bold text-gray-800 mb-8">Create Booking</h1>
    <VBookingForm 
      :action="handleCreateBooking"
      :roundTripAction="handleCreateRoundTripBooking"
      :bookingModel="bookingModel"
    />
  </div>
</template>