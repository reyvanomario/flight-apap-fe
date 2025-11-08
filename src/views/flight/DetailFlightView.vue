<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import VButton from '@/components/common/VButton.vue'
import type { Flight, ClassFlight, Seat } from '@/interfaces/flight.interface'
import { useFlightStore } from '@/stores/flight/flight.store'
import { useAirportStore } from '@/stores/airport/airport.store'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import VDeleteFlightButton from '@/components/flight/VDeleteFlightButton.vue'

const route = useRoute()
const router = useRouter()

const flightStore = useFlightStore()
const airportStore = useAirportStore()

const { id: flightId } = route.params as { id: string }

const flight = ref(undefined as undefined | Flight)
const selectedClass = ref<string>('Economy')
const showSeatMap = ref(false)

const getFlight = async () => {
  const getFlightResponse = await flightStore.getFlightById(flightId as string)
  flight.value = getFlightResponse ?? undefined
}

const canDeleteFlight = (flight: Flight) => {
    console.log("status: ", flight.status)
    return [1, 4].includes(flight.status);
}



// Computed properties
const selectedClassData = computed(() => {
  if (!flight.value?.classes) {
    return {
      seatCapacity: 0,
      availableSeats: 0,
      price: 0,
      bookedSeats: 0,
      seats: [] as Seat[]
    }
  }
  
  const classData = flight.value.classes.find(c => c.classType === selectedClass.value)
  
  if (!classData) {
    return {
      seatCapacity: 0,
      availableSeats: 0,
      price: 0,
      bookedSeats: 0,
      seats: [] as Seat[]
    }
  }
  
  // Calculate booked seats
  const bookedSeats = classData.seatCapacity - classData.availableSeats
  
  return {
    ...classData,
    bookedSeats
  }
})

const combinedSeats = computed(() => {
  if (!flight.value?.classes) return []
  
  // Get all classes and combine seats in order: First -> Business -> Economy
  const firstClass = flight.value.classes.find(c => c.classType === 'First')?.seats || []
  const businessClass = flight.value.classes.find(c => c.classType === 'Business')?.seats || []
  const economyClass = flight.value.classes.find(c => c.classType === 'Economy')?.seats || []
  
  // Combine all seats in the specified order
  return [...firstClass, ...businessClass, ...economyClass]
})

interface SeatSections {
  left: (Seat | null)[]
  right: (Seat | null)[]
}

const groupedSeats = computed(() => {
  const seats = combinedSeats.value

  const grouped: { [row: string]: SeatSections } = {}
  let rowIndex = 1

  const seatsPerRow = 6

  for (let i = 0; i < seats.length; i += seatsPerRow) { // 6 seats per row
    const rowSeats = seats.slice(i, i + seatsPerRow)

    const left: (Seat | null)[] = []
    const right: (Seat | null)[] = []

    for (let j = 0; j < 3; j++) {
      left.push(rowSeats[j] || null)
    }
    
    // Isi bagian kanan (max 3 kursi)
    for (let j = 3; j < 6; j++) {
      right.push(rowSeats[j] || null)
    }
    
    grouped[rowIndex.toString()] = { left, right }
    rowIndex++
  }

  return grouped
})

const occupiedPercentage = computed(() => {
  if (selectedClassData.value.seatCapacity === 0) return 0
  return (selectedClassData.value.bookedSeats / selectedClassData.value.seatCapacity) * 100
})

// Check if classes exist and set default selected class
const availableClasses = computed(() => {
  if (!flight.value?.classes) return []
  return flight.value.classes.map(c => c.classType)
})

// Methods
const updateFlight = () => {
  router.push(`/flights/${flightId}/edit`)
}

const bookFlight = (flight: Flight) => {
  // Navigate ke halaman booking dengan membawa data flight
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

const cancelFlight = () => {
  console.log('Cancelling flight:', flightId)
  // Implement cancellation logic here
}


const toggleSeatMap = () => {
  showSeatMap.value = !showSeatMap.value
}

// Format class type for display
const formatClassType = (classType: string) => {
  return classType.charAt(0).toUpperCase() + classType.slice(1).toLowerCase()
}

const formatStatus = (status: number) => {
  let statusText = ''
  if (status === 1) {
    statusText =  "Scheduled";
  } else if (status === 2) {
    statusText = "In Flight"
  } else if (status === 3) {
    statusText = "In Flight"
  } else if (status === 4) {
    statusText = "In Flight"
  } else if (status === 5) {
    statusText = "In Flight"
  }

  return statusText
}

const getSeatColor = (seat: Seat) => {
  if (seat.isBooked) {
    return 'bg-red-700 hover:bg-red-900 cursor-not-allowed'
  } else {
    return 'bg-green-500 hover:bg-green-600 cursor-pointer'
  }
}

const getSeatClass = (seat: Seat) => {
  const seatClass = (seat.seatCode?.split('-')[0] ?? '').toLowerCase()
  if (seatClass.includes('fi')) {
    return 'border-yellow-400 border-2'
  } else if (seatClass.includes('bu')) {
    return 'border-blue-400 border-2'
  } else if (seatClass.includes('ec')) {
    return 'border-gray-400 border-2'
  }
  return ''
}

onMounted(async () => {
  await getFlight()
  if (!flight.value) {
    router.replace("/flights")
    return
  }
  
  // Set default selected class based on available classes
  if (flight.value.classes && flight.value.classes.length > 0) {
    selectedClass.value = flight.value?.classes[0]?.classType ?? 'Economy'
  }
})
</script>

<template>
  <main class="min-h-screen bg-gray-50 py-18">
    <div class="container mx-auto px-4 max-w-4xl">
      <!-- Loading State -->
      <div v-if="!flight" class="text-center py-8">
        <div class="text-lg">Loading flight details...</div>
      </div>

      <!-- Flight Content -->
      <div v-else>
        <!-- Flight Header -->
        <div class="bg-white rounded-lg shadow-md overflow-hidden mb-6">
          <div class="bg-gray-800 text-white px-6 py-4">
            <div class="flex justify-between items-center">
              <h1 class="text-2xl font-bold">{{ flight.id }}</h1>
              <span class="text-sm">{{ flight.airlineName }}</span>
            </div>
          </div>

          <!-- Flight Details -->
          <div class="p-6">
            <!-- Origin and Destination -->
            <div class="flex justify-between items-center mb-8">
              <!-- Origin -->
              <div class="text-center">
                <div class="text-3xl font-bold text-gray-800">{{ flight.originAirportCode }}</div>
                <div class="text-lg text-gray-600 mt-1">{{ flight.originAirportName }}</div>
                <div class="text-gray-500">{{ flight.originAirportCity }}</div>
                
                <div class="mt-4">
                  <div class="text-sm text-gray-500">Departure</div>
                  <div class="text-xl font-semibold">{{ flight.departureTime }}</div>
                </div>
                
                <div class="mt-2">
                  <div class="text-sm text-gray-500">Terminal</div>
                  <div class="text-lg">{{ flight.terminal }}</div>
                </div>
                
                <div class="mt-2">
                  <div class="text-sm text-gray-500">Gate</div>
                  <div class="text-lg">{{ flight.gate }}</div>
                </div>
              </div>

              <!-- Flight Duration & Info -->
              <div class="flex flex-col items-center mx-8">
                <div class="text-gray-500 text-sm mb-2">Flight Duration</div>
                <div class="w-32 h-1 bg-gray-300 my-2"></div>
                <div class="text-sm text-gray-600">{{ flight.flightDuration }}</div>
                
                <!-- Aircraft Info -->
                <div class="mt-4 text-center">
                  <div class="text-sm text-gray-500">Aircraft ID</div>
                  <div class="font-semibold">{{ flight.airplaneId }}</div>
                </div>
              </div>

              <!-- Destination -->
              <div class="text-center">
                <div class="text-3xl font-bold text-gray-800">{{ flight.destinationAirportCode }}</div>
                <div class="text-lg text-gray-600 mt-1">{{ flight.destinationAirportName }}</div>
                <div class="text-gray-500">{{ flight.destinationAirportCity }}</div>
                
                <div class="mt-4">
                  <div class="text-sm text-gray-500">Arrival</div>
                  <div class="text-xl font-semibold">{{ flight.arrivalTime }}</div>
                </div>
                
                <div class="mt-4">
                  <div class="text-sm text-gray-500">Baggage</div>
                  <div class="text-lg">{{ flight.baggageAllowance }} kg</div>
                </div>
                
                <div class="mt-2">
                  <div class="text-sm text-gray-500">Facilities</div>
                  <div class="text-lg">{{ flight.facilities }}</div>
                </div>
              </div>
            </div>

            <!-- Flight Status -->
            <div class="flex justify-between items-center mt-6 pt-6 border-t">
              <div>
                <span class="text-sm text-gray-500">Status:</span>
                <span class="ml-2 px-3 py-1 rounded-full text-sm font-medium" 
                      :class="{
                        'bg-green-100 text-green-800': flight.status === 1,
                        'bg-yellow-100 text-yellow-800': flight.status === 2,
                        'bg-blue-100 text-blue-800': flight.status === 3,
                        'bg-orange-100 text-red-800': flight.status === 4,
                        'bg-red-100 text-red-800': flight.status === 5
                      }">
                  {{ formatStatus(flight.status) }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Flight Classes Section -->
        <div class="bg-white rounded-lg shadow-md overflow-hidden">
          <div class="px-6 py-4 border-b">
            <h2 class="text-xl font-bold">Flight Classes</h2>
            <p class="text-gray-600">Available seat classes and pricing information</p>
          </div>

          <!-- Class Selection Tabs -->
          <div class="flex border-b" v-if="availableClasses.length > 0">
            <button
              v-for="classType in availableClasses"
              :key="classType"
              class="px-6 py-3 font-medium text-gray-600 border-b-2 transition-colors"
              :class="selectedClass === classType ? 'border-blue-500 text-blue-600' : 'border-transparent hover:text-gray-800'"
              @click="selectedClass = classType as 'ECONOMY' | 'BUSINESS'"
            >
              {{ formatClassType(classType) }}
            </button>
          </div>

          <!-- No Classes Available -->
          <div v-if="availableClasses.length === 0" class="p-6 text-center">
            <p class="text-gray-500">No class information available for this flight.</p>
          </div>

          <!-- Selected Class Details -->
          <div v-else class="p-6">
            <!-- Class Header -->
            <div class="flex justify-between items-center mb-6">
              <h3 class="text-2xl font-bold">{{ formatClassType(selectedClass) }}</h3>
              <div class="text-3xl font-bold text-green-600">
                Rp {{ selectedClassData.price.toLocaleString() }}
              </div>
            </div>

            <!-- Seat Information -->
            <div class="grid grid-cols-2 gap-8 mb-6">
              <div>
                <h4 class="text-lg font-semibold mb-2">TOTAL SEATS</h4>
                <div class="text-2xl font-bold">{{ selectedClassData.seatCapacity }}</div>
              </div>
              <div>
                <h4 class="text-lg font-semibold mb-2">AVAILABLE</h4>
                <div class="text-2xl font-bold">{{ selectedClassData.availableSeats }}</div>
              </div>
            </div>

            <!-- Occupied Visualization -->
            <div class="mb-8">
              <h4 class="text-lg font-semibold mb-2">By Occupied</h4>
              <div class="w-full bg-gray-200 rounded-full h-4">
                <div 
                  class="bg-blue-600 h-4 rounded-full transition-all duration-300" 
                  :style="{ width: `${occupiedPercentage}%` }"
                ></div>
              </div>
              <div class="flex justify-between text-sm text-gray-600 mt-1">
                <span>0%</span>
                <span>{{ Math.round(occupiedPercentage) }}%</span>
                <span>100%</span>
              </div>
              <div class="text-center text-sm text-gray-600 mt-2">
                {{ selectedClassData.bookedSeats }} of {{ selectedClassData.seatCapacity }} seats booked
              </div>
            </div>

            <!-- Seat Map Toggle -->
            <div class="mb-6">
              <VButton 
                class="bg-gray-500 hover:bg-gray-600 text-white font-medium px-4 py-2 rounded transition-colors"
                @click="toggleSeatMap"
              >
                {{ showSeatMap ? 'Hide' : 'Show' }} Seat Map
              </VButton>
            </div>

            <!-- Combined Seat Map (Conditional) -->
            <div v-if="showSeatMap" class="mb-6">
              <h4 class="text-lg font-semibold mb-4">Seat Map</h4>
              
              <!-- Seat Legend -->
              <div class="flex gap-4 mb-6">
                <div class="flex items-center">
                  <div class="w-4 h-4 bg-green-500 rounded mr-2 border border-white"></div>
                  <span class="text-sm">Available</span>
                </div>
                <div class="flex items-center">
                  <div class="w-4 h-4 bg-red-800 rounded mr-2 border border-white"></div>
                  <span class="text-sm">Booked</span>
                </div>
                <div class="flex items-center">
                  <div class="w-4 h-4 bg-gray-300 rounded mr-2"></div>
                  <span class="text-sm">Aisle</span>
                </div>
              </div>
              
              <!-- Seat Map dengan Layout 3-3 -->
              <div class="border rounded-lg p-6 bg-gray-50" v-if="Object.keys(groupedSeats).length > 0">
                <div class="flex flex-col items-center space-y-4">
                  <div 
                    v-for="(seatSections, row) in groupedSeats" 
                    :key="row"
                    class="flex items-center justify-center gap-4"
                  >
                    <!-- Row Label -->
                    <div class="w-8 text-sm font-semibold text-gray-600 text-center">{{ row }}</div>
                    
                    <!-- Left Section (3 seats) -->
                    <div class="flex gap-2">
                      <div 
                        v-for="seat in seatSections.left" 
                        :key="seat ? seat.id : 'N/A'"
                        class="w-16 h-16 rounded flex items-center justify-center text-white text-sm font-medium transition-all shadow-sm"
                        :class="[seat ? getSeatColor(seat) : 'bg-transparent border-dashed border-gray-300 cursor-default',
                          seat ? getSeatClass(seat) : '',
                          seat ? 'text-white' : 'text-transparent']"
                        :title="seat ? `Seat ${seat.seatCode} - ${seat.isBooked ? 'Booked' : 'Available'}` : 'Not available'"
                      >
                        {{ seat ? seat.seatCode.slice(9) : 'X' }}
                      </div>
                    </div>
                    
                    <!-- Aisle -->
                    <div class="w-14 h-14 bg-gray-300 rounded flex items-center justify-center text-gray-600 text-xs font-medium">
                      AISLE
                    </div>
                    
                    <!-- Right Section (3 seats) -->
                    <div class="flex gap-2">
                      <div 
                        v-for="seat in seatSections.right" 
                        :key="seat ? seat.id : 'N/A'"
                        class="w-16 h-16 rounded flex items-center justify-center text-white text-sm font-medium transition-all shadow-sm"
                        :class="[seat ? getSeatColor(seat) : 'bg-transparent border-dashed border-gray-300 cursor-default',
                          seat ? getSeatClass(seat) : '',
                          seat ? 'text-white' : 'text-transparent']"
                        :title="seat ? `Seat ${seat.seatCode} - ${seat.isBooked ? 'Booked' : 'Available'}` : 'Not available'"
                      >
                        {{ seat ? seat.seatCode.slice(9) : 'X'}}
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Combined Statistics -->
                <div class="mt-8 grid grid-cols-3 gap-4 text-center">
                  <div class="bg-green-50 p-4 rounded-lg border border-green-200">
                    <div class="text-2xl font-bold text-green-600">{{ combinedSeats.filter(seat => !seat.isBooked).length }}</div>
                    <div class="text-sm text-gray-600">Available</div>
                  </div>
                  <div class="bg-red-50 p-4 rounded-lg border border-red-200">
                    <div class="text-2xl font-bold text-red-600">{{ combinedSeats.filter(seat => seat.isBooked).length }}</div>
                    <div class="text-sm text-gray-600">Booked</div>
                  </div>
                  <div class="bg-blue-50 p-4 rounded-lg border border-blue-200">
                    <div class="text-2xl font-bold text-blue-600">{{ combinedSeats.length }}</div>
                    <div class="text-sm text-gray-600">Total</div>
                  </div>
                </div>
              </div>

              <!-- No Seats Available Message -->
              <div v-else class="text-center py-12 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
                <i class="fas fa-chair text-gray-400 text-5xl mb-4"></i>
                <p class="text-gray-500 text-lg">No seat data available</p>
              </div>
            </div>
          

            <!-- Action Buttons -->
            <div class="flex justify-end space-x-4 border-t pt-6">
              <RouterLink :to="`/flights/${flightId}/edit`">
                <VButton 
                  class="bg-blue-500 hover:bg-blue-600 text-white font-medium px-6 py-2 rounded transition-colors"
                >
                  Update Flight
                </VButton>
              </RouterLink>
              <VButton 
                class="bg-green-500 hover:bg-green-600 text-white font-medium px-4 py-2 rounded transition-colors"
                @click="bookFlight(flight)"
              >
                Book Flight
              </VButton>
              <VDeleteFlightButton v-if="canDeleteFlight(flight)" :flightId=flight.id :flight="flight"></VDeleteFlightButton>

            </div>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>


<style scoped>
@reference "@/assets/main.css";
</style>