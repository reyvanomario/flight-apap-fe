<!-- components/flight/FlightReminder.vue -->
<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import VButton from '@/components/common/VButton.vue'
import { useFlightStore } from '@/stores/flight/flight.store'
import { useBookingStore } from '@/stores/booking/booking.store'
import { useRouter } from 'vue-router'
import { isFlightAirline, isSuperadmin, isCustomer } from '@/lib/rbac'
import VInput from '@/components/common/VInput.vue'
import { getCurrentUser } from '@/lib/auth'

interface Props {
  compact?: boolean
  showTitle?: boolean
  autoLoad?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  compact: false,
  showTitle: true,
  autoLoad: true
})

import { onMounted } from 'vue'

const flightStore = useFlightStore()
const bookingStore = useBookingStore()
const router = useRouter()

const formatFlightStatus = (status: number): string => {
  const statusMap: { [key: number]: string } = {
    1: 'Scheduled',
    2: 'In Flight',
    3: 'Arrived',
    4: 'Delayed',
    5: 'Cancelled'
  }
  return statusMap[status] || 'Unknown'
}

// Format status badge color
const getStatusBadgeClass = (status: number): string => {
  const statusClasses: { [key: number]: string } = {
    1: 'bg-blue-100 text-blue-800', // Scheduled
    2: 'bg-green-100 text-green-800', // In Flight
    3: 'bg-gray-100 text-gray-800', // Arrived
    4: 'bg-yellow-100 text-yellow-800', // Delayed
    5: 'bg-red-100 text-red-800' // Cancelled
  }
  return statusClasses[status] || 'bg-gray-100 text-gray-800'
}

const isAdminUser = computed(() => {
  return isSuperadmin() || isFlightAirline()
})

// Format date with time
const formatDateTime = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const searchParams = reactive({
  interval: 3,
  customerId: ''
})

const isLoading = ref(false)

const getCustomerIdForReminder = (): string | undefined => {
  if (isCustomer()) {
    const currentUserId = getCurrentUser()?.id 
    console.log('👤 Customer ID for reminder:', currentUserId) // Debug
    return currentUserId
  } else if (isAdminUser.value && searchParams.customerId) {
    return searchParams.customerId
  }
  return undefined
}

const fetchReminders = async () => {
  isLoading.value = true
  try {
    const customerId = getCustomerIdForReminder()
    
    
    await flightStore.fetchFlightReminder(
      searchParams.interval,
      customerId
    )
    
    
  } finally {
    isLoading.value = false
  }
}

const resetSearch = async () => {
  Object.assign(searchParams, {
    interval: 3,
    customerId: ''
  })
  await fetchReminders()
}

const navigateToAllBookings = async (flightNumber: string) => {
  router.push({
    path: '/bookings',
    query: { flightNumber: flightNumber }
  });
}

const navigateToFlightDetail = (flightNumber: string) => {
  router.push(`/flights/${flightNumber}`)
}

const reminderTitle = computed(() => {
  if (isCustomer()) {
    return 'My Upcoming Flights'
  }
  return 'Flight Reminders'
})

const reminderDescription = computed(() => {
  if (isCustomer()) {
    return 'Your upcoming booked flights'
  }
  return 'Monitor upcoming flights and booking status'
})

const filterInfo = computed(() => {
  if (isCustomer()) {
    const customerId = getCustomerIdForReminder()
    return `Showing your booked flights only (Customer ID: ${customerId})`
  } else if (isAdminUser.value && searchParams.customerId) {
    return `Showing flights for customer: ${searchParams.customerId}`
  } else {
    return 'Showing all upcoming flights'
  }
})


onMounted(async () => {
  if (props.autoLoad) {
    try {   
      await fetchReminders()
    } finally {
      isLoading.value = false
    }
  }
})

defineExpose({
  fetchReminders,
  resetSearch
})
</script>

<template>
  <div class="flight-reminder-component" :class="{ 'compact-mode': compact }">
    <!-- Header Section -->
    <div v-if="showTitle" class="mb-6">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-gray-900 mb-2">{{ reminderTitle }}</h1>
          <p class="text-gray-600">{{ reminderDescription }}</p>
          <p class="text-sm text-blue-600 mt-1">{{ filterInfo }}</p>
        </div>
      </div>
    </div>

    <!-- Search Form - Hide in compact mode -->
    <div v-if="!compact" class="bg-white rounded-lg shadow-md p-6 mb-6">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        <!-- Interval Search -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Time Interval (Hours)</label>
          <VInput 
            id="interval"
            type="number"
            placeholder="Enter hours..."
            v-model="searchParams.interval"
            min="1"
            max="24"
            @keyup.enter="fetchReminders"
          />
          <p class="text-xs text-gray-500 mt-1">Show flights departing within next X hours</p>
        </div>

        <!-- Customer ID (Optional) - Hanya untuk Admin -->
        <div v-if="isAdminUser">
          <label class="block text-sm font-medium text-gray-700 mb-1">Customer ID (Optional)</label>
          <VInput 
            id="customerId"
            type="text"
            placeholder="Filter by customer..."
            v-model="searchParams.customerId"
            @keyup.enter="fetchReminders"
          />
          <p class="text-xs text-gray-500 mt-1">Leave empty for all customers</p>
        </div>

        <!-- Customer Info - Hanya untuk Customer -->
        <div v-else-if="isCustomer()">
          <label class="block text-sm font-medium text-gray-700 mb-1">Your Bookings</label>
          <div class="p-3 bg-blue-50 rounded-lg border border-blue-200">
            <p class="text-sm text-blue-800 font-medium">Showing your booked flights only</p>
            <p class="text-xs text-blue-600 mt-1">
              Customer ID: <span class="font-mono">{{ getCurrentUser()?.id }}</span>
            </p>
          </div>
        </div>

        <!-- Status Info -->
        <div class="md:col-span-2">
          <label class="block text-sm font-medium text-gray-700 mb-2">Status Legend</label>
          <div class="flex flex-wrap gap-2">
            <span class="inline-flex items-center px-2 py-1 rounded text-xs bg-blue-100 text-blue-800">
              Scheduled
            </span>
            <span class="inline-flex items-center px-2 py-1 rounded text-xs bg-amber-100 text-amber-800">
              Remaining Time
            </span>
            <span class="inline-flex items-center px-2 py-1 rounded text-xs bg-green-100 text-green-800">
              Paid
            </span>
            <span v-if="isAdminUser" class="inline-flex items-center px-2 py-1 rounded text-xs bg-red-100 text-red-800">
              Unpaid
            </span>
          </div>
        </div>
      </div>

      <div class="flex gap-4 mt-4">
        <VButton 
          class="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2 rounded-md transition-colors flex items-center disabled:opacity-50"
          @click="fetchReminders"
          :disabled="isLoading"
        >
          <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
          </svg>
          {{ isLoading ? 'Loading...' : 'Search' }}
        </VButton>
        <VButton 
          v-if="isAdminUser"
          class="bg-gray-500 hover:bg-gray-600 text-white font-medium px-6 py-2 rounded-md transition-colors"
          @click="resetSearch"
          :disabled="isLoading"
        >
          Reset
        </VButton>
      </div>
    </div>

    <!-- Flight List Section -->
    <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div v-if="!compact" class="p-6 border-b border-gray-200">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 class="text-lg font-semibold text-gray-900">
              {{ isCustomer() ? 'Your Upcoming Flights' : 'Upcoming Flights' }}
            </h2>
            <p class="text-sm text-gray-600 mt-1">
              Flights departing within the next {{ searchParams.interval }} hours
              <span v-if="isCustomer()" class="text-blue-600 font-medium"> • Your bookings only</span>
            </p>
          </div>
          <div class="mt-2 sm:mt-0">
            <span class="text-sm text-gray-500">
              Total: {{ flightStore.flights.length }} flights
            </span>
          </div>
        </div>
      </div>
      
      <!-- Scrollable Flight Reminders List -->
      <div :class="compact ? 'p-4' : 'p-6'">
        <div v-if="isLoading || flightStore.loading" class="text-center py-8">
          <p class="text-gray-500">Loading flights...</p>
        </div>
        
        <div v-else-if="flightStore.flights.length === 0" class="text-center py-8">
          <svg class="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
          <h3 class="text-lg font-medium text-gray-900 mb-2">
            {{ isCustomer() ? 'No Upcoming Booked Flights' : 'No Upcoming Flights' }}
          </h3>
          <p class="text-gray-500 text-sm">
            <span v-if="isCustomer()">
              You don't have any flights departing within the next {{ searchParams.interval }} hours.
            </span>
            <span v-else>
              No flights found departing within the next {{ searchParams.interval }} hours.
            </span>
          </p>
          <div v-if="isCustomer()" class="mt-4 p-3 bg-yellow-50 rounded-lg max-w-md mx-auto">
            <p class="text-yellow-800 text-sm">
              <strong>Note:</strong> Only shows flights you have booked that are departing soon.
            </p>
          </div>
        </div>
        
        <div v-else class="overflow-x-auto">
          <div class="flex space-x-4 pb-4 min-w-max">
            <div 
              v-for="flight in flightStore.flights" 
              :key="flight.id"
              :class="[
                'bg-white border border-gray-200 rounded-lg shadow-sm p-4 flex-shrink-0',
                compact ? 'w-72' : 'w-80'
              ]"
            >
              <!-- Flight Header -->
              <div class="flex justify-between items-start mb-3">
                <div>
                  <h3 class="font-bold text-gray-900" :class="compact ? 'text-md' : 'text-lg'">
                    {{ flight.id }}
                  </h3>
                  <p class="text-gray-600" :class="compact ? 'text-xs' : 'text-sm'">
                    {{ flight.airlineName }}
                  </p>
                </div>
                <span 
                  :class="`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusBadgeClass(flight.status)}`"
                >
                  {{ formatFlightStatus(flight.status) }}
                </span>
              </div>
              
              <!-- Route Information -->
              <div class="mb-3">
                <div class="flex items-center gap-1 font-medium text-gray-900" :class="compact ? 'text-xs' : 'text-sm'">
                  <span>{{ flight.originAirportCode }}</span>
                  <span class="text-gray-400">→</span>
                  <span>{{ flight.destinationAirportCode }}</span>
                </div>
                <p class="text-gray-500" :class="compact ? 'text-xs' : 'text-xs'">
                  {{ flight.originAirportCity }} to {{ flight.destinationAirportCity }}
                </p>
              </div>
              
              <!-- Departure Time -->
              <div class="mb-3">
                <p class="text-gray-500 mb-1" :class="compact ? 'text-xs' : 'text-xs'">Departure Time</p>
                <p class="font-medium text-gray-900" :class="compact ? 'text-xs' : 'text-sm'">
                  {{ formatDateTime(flight.departureTime) }}
                </p>
              </div>
              
              <!-- Remaining Time -->
              <div class="mb-4">
                <p class="text-gray-500 mb-1" :class="compact ? 'text-xs' : 'text-xs'">Remaining Time</p>
                <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                  {{ flight.remainingTime }}
                </span>
              </div>
              
              <!-- Booking Badges -->
              <div class="flex gap-2 mb-4">
                <span class="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                  Paid: {{ flight.totalPaidBookings }}
                </span>
                <span 
                  v-if="isAdminUser" 
                  class="inline-flex items-center px-2 py-1 rounded-full text-xs bg-red-100 text-red-800"
                >
                  Unpaid: {{ flight.totalUnpaidBookings }}
                </span>
                <span 
                  v-if="isCustomer()" 
                  class="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800"
                >
                  Your Booking
                </span>
              </div>
              
              <!-- Action Buttons -->
              <div class="flex gap-2">
                <VButton 
                  class="bg-blue-600 hover:bg-blue-700 text-white font-medium rounded transition-colors flex-1"
                  :class="compact ? 'px-2 py-1 text-xs' : 'px-3 py-2 text-xs'"
                  @click="navigateToAllBookings(flight.id)"
                >
                  View Bookings
                </VButton>
                <VButton 
                  class="bg-gray-500 hover:bg-gray-600 text-white font-medium rounded transition-colors flex-1"
                  :class="compact ? 'px-2 py-1 text-xs' : 'px-3 py-2 text-xs'"
                  @click="navigateToFlightDetail(flight.id)"
                >
                  Detail
                </VButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
@reference "@/assets/main.css";

/* Custom scrollbar for horizontal scrolling */
.overflow-x-auto::-webkit-scrollbar {
  height: 6px;
}

.overflow-x-auto::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 3px;
}

.overflow-x-auto::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 3px;
}

.overflow-x-auto::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

/* Compact mode styles */
.compact-mode .flight-reminder-component {
  margin: 0;
}

.compact-mode :deep(.bg-white) {
  border-radius: 0.5rem;
}
</style>