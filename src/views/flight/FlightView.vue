<script setup lang="ts">
import { ref, reactive, onMounted, computed, watch } from 'vue'
import VButton from '@/components/common/VButton.vue'
import type { Flight, ClassFlightRequest } from '@/interfaces/flight.interface'
import { useFlightStore } from '@/stores/flight/flight.store'
import { useAirportStore } from '@/stores/airport/airport.store'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import VDeleteFlightButton from '@/components/flight/VDeleteFlightButton.vue'
import VSelect from '@/components/common/VSelect.vue'
import VInput from '@/components/common/VInput.vue'

const route = useRoute()
const router = useRouter()

const flightStore = useFlightStore()
const airportStore = useAirportStore()


// State management
const flightType = ref<'one-way' | 'round-trip'>('one-way')
const searchParams = reactive({
  origin: '',
  destination: '',
  airline: '',
  status: '',
  activeStatus: 'active',
  flightNumber: ''
})

// Round trip state
const selectedDepartureFlight = ref<Flight | null>(null)
const selectedReturnFlight = ref<Flight | null>(null)
const returnFlights = ref<Flight[]>([])
const showReturnFlights = ref(false)

const isLoading = ref(false)

const getStatusText = (status: number): string => {
  switch (status) {
    case 1: return 'Scheduled'
    case 2: return 'In Flight'
    case 3: return 'Finished'
    case 4: return 'Delayed'
    case 5: return 'Cancelled'
    default: return 'Unknown'
  }
}

const getStatusColor = (status: number): string => {
  switch (status) {
    case 1: return 'bg-blue-500' 
    case 2: return 'bg-green-500' 
    case 3: return 'bg-gray-500'
    case 4: return 'bg-yellow-500' 
    case 5: return 'bg-red-500' 
    default: return 'bg-gray-500'
  }
}

// Computed properties
const canBookRoundTrip = computed(() => {
  return selectedDepartureFlight.value && selectedReturnFlight.value
})

const selectedRouteInfo = computed(() => {
  if (!selectedDepartureFlight.value) return ''
  return `${selectedDepartureFlight.value.originAirportCode} → ${selectedDepartureFlight.value.destinationAirportCode}`
})

// Watch for flight type changes
watch(flightType, (newType) => {
  if (newType === 'one-way') {
    // Reset round trip selections
    selectedDepartureFlight.value = null
    selectedReturnFlight.value = null
    showReturnFlights.value = false
  }
})

const statusOptions = [
  { value: '1', label: 'Scheduled' },
  { value: '2', label: 'In Flight' },
  { value: '3', label: 'Finished' },
  { value: '4', label: 'Delayed' },
  { value: '5', label: 'Cancelled' },
]

const searchFlights = async () => {
  isLoading.value = true
  try {
    const statusParam = searchParams.status === '' ? undefined : parseInt(searchParams.status)
    
    await flightStore.searchFlights({
      origin: searchParams.origin,
      destination: searchParams.destination,
      airline: searchParams.airline,
      status: statusParam,
      activeStatus: searchParams.activeStatus,
      flightNumber: searchParams.flightNumber
    })
  } finally {
    isLoading.value = false
  }
}

const resetSearch = async () => {
  Object.assign(searchParams, {
    origin: '',
    destination: '',
    airline: '',
    status: '',
    activeStatus: 'active',
    flightNumber: ''
  })

  await flightStore.fetchFlights()
}

const updateFlight = (flightId: string) => {
  console.log('Updating flight:', flightId)
}

const canDeleteFlight = (flight: Flight) => {
    console.log("status: ", flight.status)
    return [1, 4].includes(flight.status);
}

const handleFlightDeleted = () => {
  console.log('Flight deleted successfully')
  flightStore.fetchFlights()
}

// One-way booking
const bookOneWayFlight = (flight: Flight) => {
  router.push({
    path: '/bookings/create',
    query: {
      flightId: flight.id,
      flightNumber: flight.id,
      airline: flight.airlineName,
      origin: flight.originAirportCode,
      destination: flight.destinationAirportCode,
      departure: flight.departureTime,
      arrival: flight.arrivalTime
    }
  })
}

// Round trip functions
const selectDepartureFlight = async (flight: Flight) => {
  selectedDepartureFlight.value = flight
  showReturnFlights.value = true
  
  // Search for return flights (destination becomes origin, origin becomes destination)
  await searchReturnFlights(flight.destinationAirportCode, flight.originAirportCode)
}

const selectReturnFlight = (flight: Flight) => {
  selectedReturnFlight.value = flight
}

const searchReturnFlights = async (origin: string, destination: string) => {
  if (!selectedDepartureFlight.value) return
  isLoading.value = true
  try {
    // Simpan flights utama terlebih dahulu
    const originalFlights = [...flightStore.flights]
    
    // Search untuk return flights
    const returnSearchParams = {
      origin: origin,
      destination: destination,
      airline: searchParams.airline,
      status: parseInt(searchParams.status) || undefined,
      flightNumber: searchParams.flightNumber,
      activeStatus: searchParams.activeStatus
    }
    
    await flightStore.searchFlights(returnSearchParams)
    const departureDate = new Date(selectedDepartureFlight.value.departureTime)

    // Filter return flights
    returnFlights.value = flightStore.flights.filter(
      (flight) => new Date(flight.departureTime) > departureDate
    )
    
  } finally {
    isLoading.value = false
  }
}

const bookRoundTrip = () => {
  if (!selectedDepartureFlight.value || !selectedReturnFlight.value) return

  router.push({
    path: '/bookings/create',
    query: {
      departureFlightId: selectedDepartureFlight.value.id,
      departureFlightNumber: selectedDepartureFlight.value.id,
      departureAirline: selectedDepartureFlight.value.airlineName,
      departureOrigin: selectedDepartureFlight.value.originAirportCode,
      departureDestination: selectedDepartureFlight.value.destinationAirportCode,
      departureDeparture: selectedDepartureFlight.value.departureTime,
      departureArrival: selectedDepartureFlight.value.arrivalTime,
      
      returnFlightId: selectedReturnFlight.value.id,
      returnFlightNumber: selectedReturnFlight.value.id,
      returnAirline: selectedReturnFlight.value.airlineName,
      returnOrigin: selectedReturnFlight.value.originAirportCode,
      returnDestination: selectedReturnFlight.value.destinationAirportCode,
      returnDeparture: selectedReturnFlight.value.departureTime,
      returnArrival: selectedReturnFlight.value.arrivalTime,
      
      tripType: 'round-trip'
    }
  })
}

const clearDepartureSelection = () => {
  selectedDepartureFlight.value = null
  selectedReturnFlight.value = null
  showReturnFlights.value = false
  returnFlights.value = []
  
  // Reset flights ke semua available flights
  flightStore.fetchFlights()
}

const clearReturnSelection = () => {
  selectedReturnFlight.value = null
}

watch(flightType, (newType) => {
  if (newType === 'one-way') {
    // Reset round trip selections dan kembalikan ke semua flights
    selectedDepartureFlight.value = null
    selectedReturnFlight.value = null
    showReturnFlights.value = false
    returnFlights.value = []
    
    // Pastikan menampilkan semua flights lagi
    flightStore.fetchFlights()
  }
})

const formatDateTime = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

onMounted(async () => {
  await flightStore.fetchFlights()
})
</script>

<template>
  <main class="min-h-screen bg-gray-50 py-8">
    <div class="container mx-auto px-4 max-w-7xl">
      <!-- Header -->
      <div class="text-center mb-8">
        <h1 class="text-3xl font-bold text-gray-800">All Flights</h1>
      </div>

      <div class="flex justify-between items-center mb-6">
        <RouterLink 
          to="/flights/create"
          class="inline-flex items-center gap-2 transition-all hover:gap-3"
        >
          <VButton class="add-button">
            <span class="flex items-center gap-2">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
              </svg>
              Create Flight
            </span>
          </VButton>
        </RouterLink>

        
      </div>

      <!-- Flight Type Tabs -->
      <div class="flex mb-6 border-b">
        <button
          class="px-6 py-3 font-medium text-gray-600 border-b-2 transition-colors cursor-pointer"
          :class="flightType === 'one-way' ? 'border-blue-500 text-blue-600' : 'border-transparent hover:text-gray-800'"
          @click="flightType = 'one-way'"
        >
          One Way
        </button>
        <button
          class="px-6 py-3 font-medium text-gray-600 border-b-2 transition-colors cursor-pointer"
          :class="flightType === 'round-trip' ? 'border-blue-500 text-blue-600' : 'border-transparent hover:text-gray-800'"
          @click="flightType = 'round-trip'"
        >
          Round Trip
        </button>
      </div>

      <!-- Search Form -->
      <div class="bg-white rounded-lg shadow-md p-6 mb-8">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 mb-4">
          <!-- Origin -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Origin</label>
            <VInput id="originAirportCode"
              type="text"
              placeholder="Airport code (e.g., CGK)"
              v-model="searchParams.origin"
            />
          </div>

          <!-- Destination -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Destination</label>
            <VInput id="destinationAirportCode"
              type="text"
              placeholder="Airport code (e.g., HLP)"
              v-model="searchParams.destination"
            />
          </div>

          <!-- Airline -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Airline</label>
            <VInput id="airline"
              type="text"
              placeholder="Search airline..."
              v-model="searchParams.airline"
            />
          </div>

          <!-- Status -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <VSelect id="status"
              v-model="searchParams.status"
            >
            
              <option value="" disabled>All Statuses</option>
              <option v-for="option in statusOptions" :key="option.value" :value="option.value">
                  {{ option.label }}
              </option>
            </VSelect>
          </div>

          <!-- Active status -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Active/Inactive</label>
            <VSelect id="activeStatus"
              v-model="searchParams.activeStatus"
            >
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </VSelect>
          </div>

          <!-- Flight Number Search -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Flight Number</label>
            <VInput id="flightNumber"
              type="text"
              placeholder="Flight number..."
              v-model="searchParams.flightNumber"
            />
          </div>

          <!-- Action Buttons -->
          <div class="flex items-end gap-2">
            <VButton 
              class="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-md transition-colors flex items-center disabled:opacity-50 flex-1"
              @click="searchFlights"
              :disabled="isLoading"
            >
              <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
              </svg>
              {{ isLoading ? 'Searching...' : 'Search' }}
            </VButton>
            <VButton 
              class="bg-gray-500 hover:bg-gray-600 text-white font-medium px-4 py-2 rounded-md transition-colors"
              @click="resetSearch"
              :disabled="isLoading"
            >
              Reset
            </VButton>
          </div>
        </div>
      </div>

      <!-- Round Trip Booking Summary -->
      <div v-if="flightType === 'round-trip' && (selectedDepartureFlight || selectedReturnFlight)" 
           class="bg-white rounded-lg shadow-md p-6 mb-6 border-2 border-blue-200">
        <h3 class="text-lg font-semibold text-gray-800 mb-4">Round Trip Selection</h3>
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Departure Flight -->
          <div class="border rounded-lg p-4" :class="selectedDepartureFlight ? 'border-green-500 bg-green-50' : 'border-gray-300'">
            <div class="flex justify-between items-center mb-3">
              <h4 class="font-semibold text-gray-700">Departure Flight</h4>
              <span v-if="selectedDepartureFlight" class="bg-green-500 text-white text-xs px-2 py-1 rounded-full">Selected</span>
              <span v-else class="bg-gray-500 text-white text-xs px-2 py-1 rounded-full">Not Selected</span>
            </div>
            
            <div v-if="selectedDepartureFlight" class="space-y-2">
              <div class="flex justify-between">
                <span class="text-sm text-gray-600">Flight:</span>
                <span class="font-medium">{{ selectedDepartureFlight.id }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-sm text-gray-600">Route:</span>
                <span class="font-medium">{{ selectedDepartureFlight.originAirportCode }} → {{ selectedDepartureFlight.destinationAirportCode }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-sm text-gray-600">Departure:</span>
                <span class="font-medium">{{ formatDateTime(selectedDepartureFlight.departureTime) }}</span>
              </div>
              <button @click="clearDepartureSelection" class="text-red-600 hover:text-red-800 text-sm mt-2">
                Change Departure Flight
              </button>
            </div>
            <div v-else class="text-gray-500 text-sm">
              Select a departure flight from the list below
            </div>
          </div>

          <!-- Return Flight -->
          <div class="border rounded-lg p-4" :class="selectedReturnFlight ? 'border-green-500 bg-green-50' : 'border-gray-300'">
            <div class="flex justify-between items-center mb-3">
              <h4 class="font-semibold text-gray-700">Return Flight</h4>
              <span v-if="selectedReturnFlight" class="bg-green-500 text-white text-xs px-2 py-1 rounded-full">Selected</span>
              <span v-else class="bg-gray-500 text-white text-xs px-2 py-1 rounded-full">Not Selected</span>
            </div>
            
            <div v-if="selectedReturnFlight" class="space-y-2">
              <div class="flex justify-between">
                <span class="text-sm text-gray-600">Flight:</span>
                <span class="font-medium">{{ selectedReturnFlight.id }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-sm text-gray-600">Route:</span>
                <span class="font-medium">{{ selectedReturnFlight.originAirportCode }} → {{ selectedReturnFlight.destinationAirportCode }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-sm text-gray-600">Departure:</span>
                <span class="font-medium">{{ formatDateTime(selectedReturnFlight.departureTime) }}</span>
              </div>
              <button @click="clearReturnSelection" class="text-red-600 hover:text-red-800 text-sm mt-2">
                Change Return Flight
              </button>
            </div>
            <div v-else-if="selectedDepartureFlight" class="text-gray-500 text-sm">
              Select a return flight from the list below
            </div>
            <div v-else class="text-gray-500 text-sm">
              Select departure flight first
            </div>
          </div>
        </div>

        <!-- Book Round Trip Button -->
        <div v-if="canBookRoundTrip" class="mt-6 text-center">
          <VButton 
            class="bg-green-600 hover:bg-green-700 text-white font-medium px-8 py-3 rounded-lg transition-colors text-lg"
            @click="bookRoundTrip"
          >
            <span class="flex items-center gap-2">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
              </svg>
              Book Round Trip
            </span>
          </VButton>
        </div>
      </div>

      <!-- Flight Results -->
      <div class="space-y-6">
        <!-- Section Title -->
        <div v-if="showReturnFlights && flightType === 'round-trip'" class="flex items-center gap-3">
          <h2 class="text-xl font-bold text-gray-800">Return Flights</h2>
          <span class="text-sm text-gray-600">
            ({{ selectedDepartureFlight?.destinationAirportCode }} → {{ selectedDepartureFlight?.originAirportCode }})
          </span>
        </div>
        <h2 v-else class="text-xl font-bold text-gray-800">
          {{ flightType === 'round-trip' ? 'Departure Flights' : 'Available Flights' }}
        </h2>

        <div 
          v-for="flight in (showReturnFlights && flightType === 'round-trip' ? returnFlights : flightStore.flights)" 
          :key="flight.id"
          class="bg-white rounded-lg shadow-md overflow-hidden border-2 transition-all"
          :class="{
            'border-green-500': (flightType === 'round-trip' && showReturnFlights && selectedReturnFlight?.id === flight.id) ||
                               (flightType === 'round-trip' && !showReturnFlights && selectedDepartureFlight?.id === flight.id),
            'border-transparent': !((flightType === 'round-trip' && showReturnFlights && selectedReturnFlight?.id === flight.id) ||
                                   (flightType === 'round-trip' && !showReturnFlights && selectedDepartureFlight?.id === flight.id))
          }"
        >
          <!-- Flight Header -->
          <div class="bg-gray-800 text-white px-6 py-4">
            <div class="flex justify-between items-center">
              <h3 class="text-xl font-bold">{{ flight.id }}</h3>
              <span class="bg-green-500 text-xs px-2 py-1 rounded-full">{{ getStatusText(flight.status) }}</span>
            </div>
          </div>

          <!-- Flight Details -->
          <div class="p-6">
            <!-- Route Information -->
            <div class="flex justify-between items-center mb-6">
              <div class="text-center">
                <div class="text-2xl font-bold">{{ flight.originAirportCode }}</div>
                <div class="text-sm text-gray-600">{{ flight.originAirportName }}</div>
                <div class="text-sm text-gray-600">{{ flight.originAirportCity }}</div>
                <div class="mt-2 text-lg font-semibold">{{ formatDateTime(flight.departureTime) }}</div>
              </div>

              <div class="flex flex-col items-center mx-4">
                <div class="text-gray-500 text-sm">{{ flight.flightDuration }}</div>
                <div class="w-32 h-1 bg-gray-300 my-2"></div>
              </div>

              <div class="text-center">
                <div class="text-2xl font-bold">{{ flight.destinationAirportCode }}</div>
                <div class="text-sm text-gray-600">{{ flight.destinationAirportName }}</div>
                <div class="text-sm text-gray-600">{{ flight.destinationAirportCity }}</div>
                <div class="mt-2 text-lg font-semibold">{{ formatDateTime(flight.arrivalTime) }}</div>
              </div>
            </div>

            <!-- Flight Info -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div>
                <div class="font-semibold">{{ flight.airlineName }}</div>
                <div class="text-gray-600">Terminal {{ flight.terminal }}, Gate {{ flight.gate }}</div>
              </div>
              <div>
                <div class="font-semibold">Baggage</div>
                <div class="text-gray-600">{{ flight.baggageAllowance }} kg</div>
              </div>
              <div>
                <div class="font-semibold">Facilities</div>
                <div class="text-gray-600">{{ flight.facilities }}</div>
              </div>
            </div>

            <!-- Available Classes -->
            <div class="mb-6">
              <h4 class="text-lg font-bold mb-4">AVAILABLE CLASSES</h4>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div 
                  v-for="classFlight in flight.classes" 
                  :key="classFlight.classType"
                  class="border border-gray-200 rounded-lg p-4"
                >
                  <div class="flex justify-between items-center mb-2">
                    <h5 class="font-bold text-lg">{{ classFlight.classType }}</h5>
                    <span class="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                      {{ classFlight.availableSeats }} seats available
                    </span>
                  </div>
                  <div class="text-2xl font-bold text-green-600">
                    Rp {{ classFlight.price.toLocaleString() }}
                  </div>
                </div>
              </div>
            </div>

            <!-- Action Buttons -->
            <div class="flex justify-end space-x-4 border-t pt-4">
              <RouterLink :to="`/flights/${flight?.id}`" >
                <VButton 
                  v-if="canDeleteFlight(flight)"
                  class="bg-blue-500 hover:bg-blue-600 text-white font-medium px-4 py-2 rounded transition-colors"
                >
                  Detail
                </VButton>
              </RouterLink>
              <RouterLink :to="`/flights/${flight?.id}/edit`" >
                <VButton 
                  v-if="canDeleteFlight(flight)"
                  class="bg-yellow-500 hover:bg-yellow-600 text-white font-medium px-4 py-2 rounded transition-colors"
                >
                  Update
                </VButton>
              </RouterLink>

              <!-- Different button behavior based on flight type -->
              <template v-if="flightType === 'one-way'">
                <VButton 
                  v-if="canDeleteFlight(flight)"
                  class="bg-green-500 hover:bg-green-600 text-white font-medium px-4 py-2 rounded transition-colors"
                  @click="bookOneWayFlight(flight)"
                >
                  Book Flight
                </VButton>
              </template>

              <template v-else>
                <!-- Departure flight selection -->
                <template v-if="!showReturnFlights">
                  <VButton 
                    v-if="canDeleteFlight(flight)"
                    class="bg-green-500 hover:bg-green-600 text-white font-medium px-4 py-2 rounded transition-colors"
                    @click="selectDepartureFlight(flight)"
                    :class="{ 'bg-green-600': selectedDepartureFlight?.id === flight.id }"
                  >
                    {{ selectedDepartureFlight?.id === flight.id ? 'Selected' : 'Select Departure' }}
                  </VButton>
                </template>

                <!-- Return flight selection -->
                <template v-else>
                  <VButton 
                    class="bg-green-500 hover:bg-green-600 text-white font-medium px-4 py-2 rounded transition-colors"
                    @click="selectReturnFlight(flight)"
                    :class="{ 'bg-green-600': selectedReturnFlight?.id === flight.id }"
                  >
                    {{ selectedReturnFlight?.id === flight.id ? 'Selected' : 'Select Return' }}
                  </VButton>
                </template>
              </template>
   
              <VDeleteFlightButton v-if="canDeleteFlight(flight)" :flightId=flight.id :flight="flight"></VDeleteFlightButton>
            </div>
          </div>
        </div>

        <!-- No flights message -->
        <div v-if="!isLoading && (
          (flightType === 'one-way' && flightStore.flights.length === 0) ||
          (flightType === 'round-trip' && returnFlights.length === 0 && selectedDepartureFlight))" 
          class="text-center py-12 bg-white rounded-lg shadow-md">
          <h3 class="text-xl font-semibold text-gray-700 mb-2">No Flights Found</h3>
        </div>
      </div>
    </div>
  </main>
</template>

<style scoped>
@reference "@/assets/main.css";

.add-button {
  @apply bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white font-semibold px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200;
}
</style>