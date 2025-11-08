<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { useBookingStore } from '@/stores/booking/booking.store'
import { useFlightStore } from '@/stores/flight/flight.store'
import { Chart, registerables } from 'chart.js'

// Register Chart.js components
Chart.register(...registerables)

const bookingStore = useBookingStore()
const flightStore = useFlightStore()

// Refs
const revenueChart = ref<HTMLCanvasElement | null>(null)

const loading = ref(false)

// Chart instances
let revenueChartInstance: Chart | null = null


// Filters
const filters = ref({
  month: '',
  year: '',
  status: 'all'
})

// Statistics data
const statistics = ref({
  totalBookings: 0,
  totalRevenue: 0,
  topPerformance: {
    flightNumber: 'N/A',
    bookings: 0
  }
})

const flightPerformance = ref<Array<{
  flightId: string
  route: string
  bookings: number
  revenue: number
}>>([])

// Options
const months = [
  { value: '1', label: 'January' },
  { value: '2', label: 'February' },
  { value: '3', label: 'March' },
  { value: '4', label: 'April' },
  { value: '5', label: 'May' },
  { value: '6', label: 'June' },
  { value: '7', label: 'July' },
  { value: '8', label: 'August' },
  { value: '9', label: 'September' },
  { value: '10', label: 'October' },
  { value: '11', label: 'November' },
  { value: '12', label: 'December' }
]

const years = ['2023', '2024', '2025', '2026']

// Computed properties
const periodLabel = computed(() => {
  const month = months.find(m => m.value === filters.value.month)
  const year = filters.value.year
  if (month && year) return `${month.label} ${year}`
  if (month) return `${month.label} (All Years)`
  if (year) return `All Months ${year}`
  return 'All Time'
})

// Methods
const formatCurrency = (amount: number) => {
  return amount.toLocaleString('id-ID')
}

const loadStatistics = async () => {
  loading.value = true
  try {
    // Load necessary data
    await Promise.all([
      bookingStore.fetchBookings(),
      flightStore.fetchFlights()
    ])

    // Process statistics from existing data
    processStatistics()
    
    // Update charts
    nextTick(() => {
      updateCharts()
    })
  } catch (error) {
    console.error('Error loading statistics:', error)
  } finally {
    loading.value = false
  }
}

const processStatistics = () => {
  // Filter bookings based on criteria
  let filteredBookings = bookingStore.bookings

  // Filter by status (only paid/unpaid as per requirements)
  if (filters.value.status !== 'all') {
    filteredBookings = filteredBookings.filter(booking => 
      booking.status.toString() === filters.value.status
    )
  }

  // Filter by month and year if specified
  if (filters.value.month || filters.value.year) {
    filteredBookings = filteredBookings.filter(booking => {
      const bookingDate = new Date(booking.createdAt)
      const bookingMonth = (bookingDate.getMonth() + 1).toString()
      const bookingYear = bookingDate.getFullYear().toString()

      const monthMatch = !filters.value.month || bookingMonth === filters.value.month
      const yearMatch = !filters.value.year || bookingYear === filters.value.year

      return monthMatch && yearMatch
    })
  }

  // Calculate statistics
  const totalBookings = filteredBookings.length
  const totalRevenue = filteredBookings.reduce((sum, booking) => sum + booking.totalPrice, 0)

  // Group by flight to find top performance
  const flightStats = new Map()
  
  filteredBookings.forEach(booking => {
    const flightId = booking.flightId
    if (!flightStats.has(flightId)) {
      flightStats.set(flightId, {
        flightId,
        bookings: 0,
        revenue: 0,
        route: booking.flightInfo ? 
          `${booking.flightInfo.originAirportCode} - ${booking.flightInfo.destinationAirportCode}` : 
          'N/A'
      })
    }
    
    const stats = flightStats.get(flightId)
    stats.bookings++
    stats.revenue += booking.totalPrice
  })

  // Convert to array and sort by revenue
  const flightPerformanceArray = Array.from(flightStats.values())
    .sort((a, b) => b.revenue - a.revenue)

  // Find top performance
  const topPerformance = flightPerformanceArray.length > 0 
    ? flightPerformanceArray[0]
    : { flightId: 'N/A', bookings: 0, revenue: 0 }

  // Update reactive data
  statistics.value = {
    totalBookings,
    totalRevenue,
    topPerformance: {
      flightNumber: topPerformance.flightId,
      bookings: topPerformance.bookings
    }
  }

  flightPerformance.value = flightPerformanceArray
}

const updateCharts = () => {
  // Destroy existing charts
  if (revenueChartInstance) {
    revenueChartInstance.destroy()
  }


  // Prepare chart data
  const topFlights = flightPerformance.value.slice(0, 10) // Show top 10 flights
  const labels = topFlights.map(flight => flight.flightId)
  const revenueData = topFlights.map(flight => flight.revenue)
  const bookingsData = topFlights.map(flight => flight.bookings)

  // Revenue Chart
  if (revenueChart.value) {
    const ctx = revenueChart.value.getContext('2d')
    if (ctx) {
      revenueChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: labels,
          datasets: [{
            label: 'Revenue (Rp)',
            data: revenueData,
            backgroundColor: 'rgba(59, 130, 246, 0.8)',
            borderColor: 'rgba(59, 130, 246, 1)',
            borderWidth: 1
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            title: {
              display: true,
              text: `Flight Revenue - ${periodLabel.value}`
            },
            legend: {
              display: false
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                callback: function(value) {
                  return 'Rp ' + formatCurrency(Number(value))
                }
              }
            }
          }
        }
      })
    }
  }

 
}

const resetFilters = () => {
  filters.value = {
    month: '',
    year: '',
    status: 'all'
  }
  loadStatistics()
}

// Lifecycle
onMounted(() => {
  loadStatistics()
})

// Watch for filter changes
watch(
  () => [filters.value.month, filters.value.year, filters.value.status],
  () => {
    loadStatistics()
  },
  { deep: true }
)
</script>

<style scoped>
/* Custom styles can be added here */
</style>

<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="container mx-auto px-4 max-w-7xl">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900 mb-2">Booking Statistics</h1>
        <p class="text-gray-600">Flight booking revenue and performance analytics dashboard</p>
      </div>

      <!-- Filters Section -->
      <div class="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-8 mx-50 px-40">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <!-- Month Selector -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Month</label>
            <select 
              v-model="filters.month"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Months</option>
              <option v-for="month in months" :key="month.value" :value="month.value">
                {{ month.label }}
              </option>
            </select>
          </div>

          <!-- Year Selector -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Year</label>
            <select 
              v-model="filters.year"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Years</option>
              <option v-for="year in years" :key="year" :value="year">
                {{ year }}
              </option>
            </select>
          </div>

          <!-- Status Filter -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select 
              v-model="filters.status"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Status</option>
              <option value="1">Unpaid</option>
              <option value="2">Paid</option>
            </select>
          </div>

        <button 
            @click="resetFilters"
            class="px-4 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg font-medium"
        >
            Reset
        </button>
         
        </div>
      </div>

      <!-- Statistics Cards -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <!-- Total Bookings -->
        <div class="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-semibold text-gray-900">TOTAL BOOKINGS</h3>
            <div class="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-4 h-4 text-blue-600">
                <path stroke-linecap="round" stroke-linejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 0 1 0 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a2.999 2.999 0 0 1 0-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375Z" />
                </svg>
            </div>
          </div>
          <div class="text-3xl font-bold text-gray-900 mb-2">{{ statistics.totalBookings }}</div>
          <p class="text-sm text-gray-600">All flights in period</p>
        </div>

        <!-- Total Revenue -->
        <div class="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-semibold text-gray-900">TOTAL REVENUE</h3>
            <div class="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-4 h-4 text-green-600">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                </svg>
            </div>
          </div>
          <div class="text-3xl font-bold mb-2">Rp {{ formatCurrency(statistics.totalRevenue) }}</div>
          <p class="text-sm text-gray-600">Potential earnings</p>
        </div>

        <!-- Top Performance -->
        <div class="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-semibold text-gray-900">TOP PERFORMANCE</h3>
            <div class="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
              <svg class="w-4 h-4 text-purple-600" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path fill-rule="evenodd" clip-rule="evenodd" d="M18.8286 1.72758C19.618 1.37176 21.0449 0.981099 22.1457 2.08172C23.2466 3.18244 22.8558 4.60949 22.5 5.39885C22.2409 5.97353 21.8851 6.58498 21.4343 7.03586L18.3035 10.1667L20.75 19.9527C21.0686 21.2273 19.4017 22.0136 18.6208 20.957L13.9001 14.5701L11.0678 17.4024L10.4818 21.504C10.326 22.5944 8.90642 22.9164 8.29541 21.9999L5.86325 18.3517L1.89476 15.6042C0.960857 14.9577 1.36456 13.4958 2.49799 13.4203L6.85509 13.1298L9.65741 10.3275L3.27054 5.60674C2.21395 4.82579 3.00021 3.1589 4.27485 3.47756L14.0608 5.92406L17.1916 2.7933C17.6424 2.34244 18.254 1.98663 18.8286 1.72758ZM18.5828 4.23053L15.1548 7.65856C14.8567 7.95662 14.4241 8.07643 14.0152 7.9742L7.70352 6.39628L11.5932 9.27129C12.1832 9.70735 12.2473 10.5661 11.7285 11.0848L8.05676 14.7566C7.85123 14.9621 7.57808 15.086 7.28807 15.1054L4.91621 15.2635L7.31557 16.9246L8.79804 19.1483L9.12556 16.8556C9.16228 16.5986 9.28139 16.3604 9.46498 16.1768L13.1427 12.499C13.6615 11.9803 14.5202 12.0443 14.9562 12.6343L17.8312 16.524L16.2533 10.2123C16.1511 9.80342 16.2709 9.37083 16.569 9.07277L19.997 5.64474C20.0811 5.54456 20.4407 5.10051 20.6767 4.57691C20.9648 3.93787 20.8835 3.64788 20.7316 3.49604C20.5796 3.34411 20.2895 3.26286 19.6505 3.5509C19.127 3.78691 18.683 4.14648 18.5828 4.23053Z" fill="#0F0F0F"></path> </g></svg>
            </div>
          </div>
          <div class="text-3xl font-bold text-gray-900 mb-1">{{ statistics.topPerformance.flightNumber }}</div>
          <p class="text-sm text-gray-600">{{ statistics.topPerformance.bookings }} bookings</p>
        </div>
      </div>

      <!-- Charts Section -->
      <div class="mb-8">
        <!-- Revenue Chart -->
        <div class="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h2 class="text-xl font-bold text-gray-900 mb-4">Revenue Analysis</h2>
          <div class="h-80">
            <canvas ref="revenueChart"></canvas>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

