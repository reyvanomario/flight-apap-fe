<script setup lang="ts">
import type { ColumnDef } from '@tanstack/vue-table'
import { computed, h, reactive, ref } from 'vue'
import VButton from '@/components/common/VButton.vue'
import VDataTable from '@/components/common/VDataTable.vue'
import { useFlightStore } from '@/stores/flight/flight.store'
import { onMounted } from 'vue'
import type { Flight } from '@/interfaces/flight.interface'
import VSelect from '@/components/common/VSelect.vue'
import VInput from '@/components/common/VInput.vue'
import { isFlightAirline, isSuperadmin } from '@/lib/rbac'

const flightStore = useFlightStore()

// Format status number to readable text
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

const columns = computed((): ColumnDef<Flight>[] => {
  const baseColumns: ColumnDef<Flight>[] = [
    {
      accessorKey: 'id',
      header: 'FLIGHT NUMBER',
      cell: (info) => h('span', { class: 'font-mono text-sm font-bold' }, info.getValue() as string),
    },
    {
      accessorKey: 'airlineName',
      header: 'AIRLINE',
      cell: (info) => h('span', { class: 'font-semibold' }, info.getValue() as string),
    },
    {
      id: 'route',
      header: 'ROUTE',
      cell: (info) => {
        const flight = info.row.original
        return h('div', { class: 'flex flex-col' }, [
          h('div', { class: 'flex items-center gap-2' }, [
            h('span', { class: 'font-medium text-gray-900' }, flight.originAirportCode),
            h('span', { class: 'text-gray-400' }, '→'),
            h('span', { class: 'font-medium text-gray-900' }, flight.destinationAirportCode)
          ]),
          h('div', { class: 'text-xs text-gray-500' }, 
            `${flight.originAirportCity} to ${flight.destinationAirportCity}`
          )
        ])
      },
    },
    {
      accessorKey: 'departureTime',
      header: 'DEPARTURE TIME',
      cell: (info) => {
        const dateString = info.getValue() as string
        const formattedDate = formatDateTime(dateString)
        return h('span', { class: 'text-sm text-gray-600' }, formattedDate)
      },
    },
    {
      accessorKey: 'remainingTime',
      header: 'REMAINING TIME',
      cell: (info) => h('span', { 
        class: 'inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-amber-100 text-amber-800' 
      }, info.getValue() as string),
    },
    {
      accessorKey: 'status',
      header: 'STATUS',
      cell: (info) => {
        const status = info.getValue() as number
        const statusText = formatFlightStatus(status)
        const colorClass = getStatusBadgeClass(status)
        
        return h('span', { 
          class: `inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${colorClass}` 
        }, statusText)
      },
    },
    {
      accessorKey: 'totalPaidBookings',
      header: 'PAID BOOKINGS',
      cell: (info) => h('div', { class: 'text-center' }, [
        h('span', { 
          class: 'inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800' 
        }, info.getValue() as string)
      ]),
    }
  ]

  // Hanya tambahkan kolom unpaid bookings jika user adalah admin (superadmin atau flight airline)
  if (isAdminUser.value) {
    baseColumns.push({
      accessorKey: 'totalUnpaidBookings',
      header: 'UNPAID BOOKINGS',
      cell: (info) => h('div', { class: 'text-center' }, [
        h('span', { 
          class: 'inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800' 
        }, info.getValue() as string)
      ]),
    })
  }

  return baseColumns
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
  interval: 3, // Default 3 hours
  customerId: ''
})

const isLoading = ref(false)

const fetchReminders = async () => {
  isLoading.value = true
  try {
    await flightStore.fetchFlightReminder(
      searchParams.interval,
      searchParams.customerId || undefined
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

onMounted(async () => {
  try {
    await fetchReminders()
  } finally {
    isLoading.value = false
  }
})
</script>

<template>
  <main class="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 py-8">
    <div class="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
      <div class="mb-8">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 class="text-3xl font-bold text-gray-900 mb-2">Flight Reminders</h1>
            <p class="text-gray-600">Monitor upcoming flights and booking status</p>
          </div>
        </div>
      </div>

      <!-- Search Form -->
      <div class="bg-white rounded-lg shadow-md p-6 mb-8">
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

          <!-- Customer ID (Optional) -->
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

          <!-- Status Info -->
          <div class="md:col-span-2">
            <label class="block text-sm font-medium text-gray-700 mb-2">Reminder Status</label>
            <div class="flex flex-wrap gap-2">
              <span class="inline-flex items-center px-2 py-1 rounded text-xs bg-blue-100 text-blue-800">
                Scheduled
              </span>
              <span class="inline-flex items-center px-2 py-1 rounded text-xs bg-amber-100 text-amber-800">
                Remaining Time
              </span>
              <span class="inline-flex items-center px-2 py-1 rounded text-xs bg-green-100 text-green-800">
                Paid Bookings
              </span>
              <span class="inline-flex items-center px-2 py-1 rounded text-xs bg-red-100 text-red-800">
                Unpaid Bookings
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
            {{ isLoading ? 'Loading...' : 'Get Reminders' }}
          </VButton>
          <VButton 
            class="bg-gray-500 hover:bg-gray-600 text-white font-medium px-6 py-2 rounded-md transition-colors"
            @click="resetSearch"
            :disabled="isLoading"
          >
            Reset
          </VButton>
        </div>
      </div>

      <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div class="p-6 border-b border-gray-200">
          <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 class="text-lg font-semibold text-gray-900">Upcoming Flights</h2>
              <p class="text-sm text-gray-600 mt-1">
                Flights departing within the next {{ searchParams.interval }} hours
              </p>
            </div>
            <div class="mt-2 sm:mt-0">
              <span class="text-sm text-gray-500">
                Total: {{ flightStore.flights.length }} flights
              </span>
            </div>
          </div>
        </div>
        
        <div class="p-1">
          <VDataTable 
            :data="flightStore.flights" 
            :columns="columns" 
            :page-size="10"
            :loading="isLoading || flightStore.loading"
          />
        </div>
      </div>

      <!-- Empty State -->
      <div v-if="!isLoading && flightStore.flights.length === 0" class="text-center py-12">
        <div class="max-w-md mx-auto">
          <svg class="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
          <h3 class="text-lg font-medium text-gray-900 mb-2">No Upcoming Flights</h3>
          <p class="text-gray-500 mb-4">
            No flights found departing within the next {{ searchParams.interval }} hours.
          </p>
          <VButton 
            @click="resetSearch"
            class="bg-blue-600 hover:bg-blue-700 text-white"
          >
            Refresh
          </VButton>
        </div>
      </div>
    </div>
  </main>
</template>

<style scoped>
@reference "@/assets/main.css";

:deep(.table-container) {
  scrollbar-width: thin;
  scrollbar-color: #cbd5e1 #f1f5f9;
}

:deep(.table-container)::-webkit-scrollbar {
  height: 6px;
}

:deep(.table-container)::-webkit-scrollbar-track {
  background: #f1f5f9;
}

:deep(.table-container)::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 3px;
}

:deep(.table-container)::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}
</style>