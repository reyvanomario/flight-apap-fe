<script setup lang="ts">
import type { ColumnDef } from '@tanstack/vue-table'
import { computed, h, reactive, ref, resolveComponent } from 'vue'
import VButton from '@/components/common/VButton.vue'
import VDeleteAirplaneButton from '@/components/airplane/VDeleteAirplaneButton.vue'
import VDataTable from '@/components/common/VDataTable.vue'
import { useAirplaneStore } from '@/stores/airplane/airplane.store'
import { onMounted } from 'vue'
import type { Airplane } from '@/interfaces/airplane.interface'
import type { Booking } from '@/interfaces/booking.interface'
import { useBookingStore } from '@/stores/booking/booking.store'
import { useFlightStore } from '@/stores/flight/flight.store'
import VSelect from '@/components/common/VSelect.vue'
import VInput from '@/components/common/VInput.vue'
import VDeleteBookingButton from '@/components/booking/VDeleteBookingButton.vue'

const bookingStore = useBookingStore()
const flightStore = useFlightStore()

const showDeleteModal = ref(false)
const bookingToDelete = ref<Booking | null>(null)
const isLoading = ref(false)

const canDeleteBooking = (booking: Booking) => {
  const flight = flightStore.flights.find(f => f.id === booking.flightId);
  console.log(flight?.status)
  
  if (flight) { 
    return [1, 2].includes(booking.status) && [1, 4].includes(flight.status);
  }
  
  return false;
}

const columns: ColumnDef<Booking>[] = [
  {
    accessorKey: 'id',
    header: 'BOOKING ID',
    cell: (info) => h('span', { class: 'font-mono text-sm' }, info.getValue() as string),
  },
  {
    accessorKey: 'flightId',
    header: 'FLIGHT NUMBER',
    cell: (info) => info.getValue(),
  },
  {
    accessorKey: 'route',
    header: 'ROUTE',
    cell: (info) => {
        const booking = info.row.original
        return booking.flightInfo 
            ? `${booking.flightInfo.originAirportCode} - ${booking.flightInfo.destinationAirportCode}`
            : 'N/A'
    },
  },
  {
    accessorKey: 'classType',
    header: 'CLASS',
    cell: (info) => {
        const booking = info.row.original
        return booking.flightInfo?.classType || 'N/A'
    },
  },
  {
    accessorKey: 'contactInfo',
    header: 'CONTACT INFO',
    cell: (info) => {
        const booking = info.row.original
        return h('div', { class: 'flex flex-col space-y-1' }, [
            h('div', { class: 'font-medium text-sm' }, booking.contactEmail),
            h('div', { class: 'text-gray-500 text-xs' }, booking.contactPhone)
        ])
    },
  },
  {
    accessorKey: 'passengerCount',
    header: 'PASSENGERS',
    cell: (info) => h('div', { class: 'text-center' }, [
      h('span', { 
        class: 'inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800' 
      }, info.getValue() as string)
    ]),
  },
  {
    accessorKey: 'totalPrice',
    header: 'TOTAL PRICE',
    cell: (info) => {
      const price = info.getValue() as number
      return h('span', { class: 'font-semibold' }, `Rp ${price?.toLocaleString()}`)
    },
  },
  {
    accessorKey: 'status',
    header: 'STATUS',
    cell: (info) => {
        const booking = info.row.original
        let statusMsg = "N/A"
        let statusColor = "bg-gray-100 text-gray-800"
        
        if (booking.status === 1) {
            statusMsg = "Unpaid"
            statusColor = "bg-yellow-100 text-yellow-800"
        } else if (booking.status === 2) {
            statusMsg = "Paid"
            statusColor = "bg-green-100 text-green-800"
        } else if (booking.status === 3) {
            statusMsg = "Cancelled"
            statusColor = "bg-red-100 text-red-800"
        } else if (booking.status === 4) {
            statusMsg = "Rescheduled"
            statusColor = "bg-blue-100 text-blue-800"
        }

        return h('span', { 
          class: `inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${statusColor}` 
        }, statusMsg)
    },
  },
  {
    accessorKey: 'createdAt',
    header: 'CREATED AT',
    cell: (info) => {
      const dateString = info.row.original.createdAt
      const formatedDateString = formatDateTime(dateString)
      return h('span', { class: 'text-sm text-gray-600' }, formatedDateString)
    },
  },
  {
    id: 'actions',
    header: 'ACTIONS',
    cell: (info) => {
      const booking = info.row.original
      const RouterLink = resolveComponent('RouterLink')

      return h('div', { class: 'flex gap-2 justify-end' }, [
        h(
          RouterLink,
          { 
            to: `/bookings/${booking.id}`,
            class: 'transition-transform hover:scale-105' 
          },
          {
            default: () =>
              h(
                VButton,
                { 
                  class: 'px-3 py-1 bg-blue-500 hover:bg-blue-600 text-white text-sm rounded-lg font-medium' 
                },
                { default: () => 'Detail' },
              ),
          },
        ),
        ...(canDeleteBooking(booking) ? [
          h(
            VDeleteBookingButton,
            {
              class: 'transition-transform hover:scale-105',
              bookingId: booking.id,
              booking: booking
            }
          ),
        ] : [] )
      ])
    },
  },
]

const openDeleteModal = (booking: Booking) => {
  bookingToDelete.value = booking
  showDeleteModal.value = true
}

const closeDeleteModal = () => {
  showDeleteModal.value = false
  bookingToDelete.value = null
}

const confirmDelete = async () => {
  if (bookingToDelete.value) {
    try {
      await bookingStore.deleteBooking(bookingToDelete.value.id)
      await bookingStore.fetchBookings()
      closeDeleteModal()
    } catch (error) {
      console.error('Error deleting booking:', error)
    }
  }
}

const searchParams = reactive({
  flightNumber: '',
  status: '',
  contactEmail: '',
  activeStatus: 'active',
  searchQuery: ''
})

const statusOptions = [
  { value: '1', label: 'Unpaid' },
  { value: '2', label: 'Paid' },
  { value: '3', label: 'Cancelled' },
  { value: '4', label: 'Rescheduled' }
]

const searchBookings = async () => {
  
  isLoading.value = true
  try {
    const statusParam = searchParams.status === '' ? undefined : parseInt(searchParams.status)
    
    await bookingStore.searchBookings({
      flightNumber: searchParams.flightNumber,
      status: statusParam,
      contactEmail: searchParams.contactEmail,
      activeStatus: searchParams.activeStatus,
      searchQuery: searchParams.searchQuery
    })
  } finally {
    isLoading.value = false
  }

}

const resetSearch = async () => {
  Object.assign(searchParams, {
    flightNumber: '',
    status: '',
    contactEmail: '',
    activeStatus: 'active',
    searchQuery: ''
  })

  await bookingStore.fetchBookings()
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

onMounted(async () => {
  await bookingStore.fetchBookings()
  await flightStore.fetchFlights()
})
</script>

<template>
  <main class="min-h-screen bg-gray-50 py-8">
    <div class="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
      <div class="mb-8">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 class="text-3xl font-bold text-gray-900 mb-2">Booking Management</h1>
            <p class="text-gray-600">Manage and track all flight bookings</p>
          </div>
        </div>
      </div>

      <!-- Search Section -->
      <div class="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-8">
        <div class="grid grid-cols-1 lg:grid-cols-5 gap-4 items-end">
          <!-- Flight Number Search -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Flight Number
            </label>
            <div class="relative">
              <VInput id="fligthNumber"
                v-model="searchParams.flightNumber"
                type="text"
                placeholder="Search by flight number..."
                @keyup.enter="searchBookings"
              />
            </div>
          </div>

          <!-- Status Filter -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Status Filter
            </label>
            <div class="flex gap-2">
              <VSelect id="status"
                v-model="searchParams.status"
              >
                <option value="" disabled>All Statuses</option>
                <option v-for="option in statusOptions" :key="option.value" :value="option.value">
                  {{ option.label }}
                </option>
              </VSelect>
              
            </div>
          </div>

          <!-- Contact Email Search -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Contact Email
            </label>
            <div class="relative">
              <VInput id="contactEmail"
                v-model="searchParams.contactEmail"
                type="text"
                placeholder="Search by email..."
                @keyup.enter="searchBookings"
              />
            </div>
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

          <!-- General Search -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Quick Search
            </label>
            <VInput id="searchQuery"
              v-model="searchParams.searchQuery"
              type="text"
              placeholder="Booking ID, email, phone..."
              @keyup.enter="searchBookings"
            />
          </div>

          <VButton
            @click="searchBookings"
            class="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
          >
            Search
          </VButton>
          
        </div>
      </div>

      <!-- Data Table Card -->
      <div class="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div class="p-6 border-b border-gray-200">
          <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 class="text-lg font-semibold text-gray-900">All Bookings</h2>
              <p class="text-sm text-gray-600 mt-1">
                {{ bookingStore.bookings.length }} bookings found
              </p>
            </div>
            <div class="mt-2 sm:mt-0">
              <VButton
                @click="resetSearch"
                class="px-4 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg font-medium"
              >
                Refresh
              </VButton>
            </div>
          </div>
        </div>
        
        <div class="p-1">
          <VDataTable 
            :data="bookingStore.bookings" 
            :columns="columns" 
            :page-size="10"
          />
        </div>
      </div>
    </div>

    
  </main>
</template>

<style scoped>
@reference "@/assets/main.css";

/* Custom styles for better visual hierarchy */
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