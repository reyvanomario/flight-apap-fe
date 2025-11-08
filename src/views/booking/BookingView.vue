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
            VButton,
            {
              class: 'px-3 py-1 bg-red-500 hover:bg-red-600 text-white text-sm rounded-lg font-medium transition-transform hover:scale-105',
              onClick: () => openDeleteModal(booking)
            },
            { default: () => 'Delete' }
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
      <!-- Header Section -->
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

    <!-- Delete Modal -->
    <div v-if="showDeleteModal" class="fixed inset-0 flex items-center justify-center z-50">
      <div class="fixed inset-0 bg-transparent bg-opacity-30 backdrop-blur-[1px]" @click="closeDeleteModal"></div>
      <div class="bg-white rounded-2xl p-6 w-full max-w-md mx-4 shadow-2xl relative z-10">
        <div class="text-center">
          <div class="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
            </svg>
          </div>
          
          <h3 class="text-lg font-semibold text-gray-900 mb-2">
            Confirm Booking Cancellation
          </h3>
          
          <div class="text-sm text-gray-600 mb-6">
            <p class="mb-4">Are you sure you want to cancel booking <strong>{{ bookingToDelete?.id }}</strong>?</p>
            
            <div class="bg-gray-50 p-4 rounded-lg text-left space-y-2">
              <div class="flex items-center gap-2">
                <svg class="w-4 h-4 text-blue-500" viewBox="0 0 24 24" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" fill="#2f2dbe" stroke="#2f2dbe"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <title>flight_takeoff_line</title> <g id="页面-1" stroke="none" stroke-width="1" fill="none" fill-rule="evenodd"> <g id="Transport" transform="translate(-624.000000, 0.000000)"> <g id="flight_takeoff_line" transform="translate(624.000000, 0.000000)"> <path d="M24,0 L24,24 L0,24 L0,0 L24,0 Z M12.5934901,23.257841 L12.5819402,23.2595131 L12.5108777,23.2950439 L12.4918791,23.2987469 L12.4918791,23.2987469 L12.4767152,23.2950439 L12.4056548,23.2595131 C12.3958229,23.2563662 12.3870493,23.2590235 12.3821421,23.2649074 L12.3780323,23.275831 L12.360941,23.7031097 L12.3658947,23.7234994 L12.3769048,23.7357139 L12.4804777,23.8096931 L12.4953491,23.8136134 L12.4953491,23.8136134 L12.5071152,23.8096931 L12.6106902,23.7357139 L12.6232938,23.7196733 L12.6232938,23.7196733 L12.6266527,23.7031097 L12.609561,23.275831 C12.6075724,23.2657013 12.6010112,23.2592993 12.5934901,23.257841 L12.5934901,23.257841 Z M12.8583906,23.1452862 L12.8445485,23.1473072 L12.6598443,23.2396597 L12.6498822,23.2499052 L12.6498822,23.2499052 L12.6471943,23.2611114 L12.6650943,23.6906389 L12.6699349,23.7034178 L12.6699349,23.7034178 L12.678386,23.7104931 L12.8793402,23.8032389 C12.8914285,23.8068999 12.9022333,23.8029875 12.9078286,23.7952264 L12.9118235,23.7811639 L12.8776777,23.1665331 C12.8752882,23.1545897 12.8674102,23.1470016 12.8583906,23.1452862 L12.8583906,23.1452862 Z M12.1430473,23.1473072 C12.1332178,23.1423925 12.1221763,23.1452606 12.1156365,23.1525954 L12.1099173,23.1665331 L12.0757714,23.7811639 C12.0751323,23.7926639 12.0828099,23.8018602 12.0926481,23.8045676 L12.108256,23.8032389 L12.3092106,23.7104931 L12.3186497,23.7024347 L12.3186497,23.7024347 L12.3225043,23.6906389 L12.340401,23.2611114 L12.337245,23.2485176 L12.337245,23.2485176 L12.3277531,23.2396597 L12.1430473,23.1473072 Z" id="MingCute" fill-rule="nonzero"> </path> <path d="M20.9999,20 C21.5522,20 21.9999,20.4477 21.9999,21 C21.9999,21.51285 21.613873,21.9355092 21.1165239,21.9932725 L20.9999,22 L2.99988,22 C2.44759,22 1.99988,21.5523 1.99988,21 C1.99988,20.48715 2.38591566,20.0644908 2.8832579,20.0067275 L2.99988,20 L20.9999,20 Z M7.26152,3.77234 C7.60270875,3.68092 7.96415594,3.73859781 8.25798121,3.92633426 L8.37951,4.0147 L14.564,9.10597 L18.3962,8.41394 C19.7562,8.16834 21.1459,8.64954 22.0628,9.68357 C22.5196,10.1987 22.7144,10.8812 22.4884,11.5492 C22.1394625,12.580825 21.3287477,13.3849891 20.3041894,13.729249 L20.0965,13.7919 L5.02028,17.8315 C4.629257,17.93626 4.216283,17.817298 3.94116938,17.5298722 L3.85479,17.4279 L0.678249,13.1819 C0.275408529,12.6434529 0.504260903,11.8823125 1.10803202,11.640394 L1.22557,11.6013 L3.49688,10.9927 C3.85572444,10.8966111 4.23617877,10.9655 4.53678409,11.1757683 L4.64557,11.2612 L5.44206,11.9612 L7.83692,11.0255 L3.97034,6.11174 C3.54687,5.57357667 3.77335565,4.79203787 4.38986791,4.54876405 L4.50266,4.51158 L7.26152,3.77234 Z M7.40635,5.80409 L6.47052,6.05484 L10.2339,10.8375 C10.6268063,11.3368125 10.463277,12.0589277 9.92111759,12.3504338 L9.80769,12.4028 L5.60866,14.0433 C5.29604667,14.1654333 4.9460763,14.123537 4.67296914,13.9376276 L4.57438,13.8612 L3.6268,13.0285 L3.15564,13.1547 L5.09121,15.7419 L19.5789,11.86 C20.0227,11.7411 20.3838,11.4227 20.5587,11.0018 C20.142625,10.53815 19.5333701,10.3022153 18.9191086,10.3592364 L18.7516,10.3821 L14.4682,11.1556 C14.218,11.2007714 13.9615551,11.149698 13.7491184,11.0154781 L13.6468,10.9415 L7.40635,5.80409 Z" id="形状" fill="#2f2dbe"> </path> </g> </g> </g> </g></svg>
                <span class="font-medium">Flight: {{ bookingToDelete?.flightId }}</span>
              </div>
              <div class="flex items-center gap-2">
                <svg class="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                </svg>
                <span>{{ bookingToDelete?.flightInfo?.originAirportCode }} → {{ bookingToDelete?.flightInfo?.destinationAirportCode }}</span>
              </div>
              <div class="flex items-center gap-2">
                <svg class="w-4 h-4 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                <span>Status: {{ 
                  bookingToDelete?.status === 1 ? 'Unpaid' : 
                  bookingToDelete?.status === 2 ? 'Paid' : 
                  bookingToDelete?.status === 3 ? 'Cancelled' : 
                  bookingToDelete?.status === 4 ? 'Rescheduled' : 'N/A'
                }}</span>
              </div>
              <div class="flex items-center gap-2">
                <svg class="w-4 h-4 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                </svg>
                <span>{{ bookingToDelete?.passengerCount }} passenger(s)</span>
              </div>
              <div class="flex items-center gap-2">
                <svg class="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"/>
                </svg>
                <span class="font-semibold">Total: Rp {{ bookingToDelete?.totalPrice?.toLocaleString() }}</span>
              </div>
            </div>
          </div>

          <div class="flex gap-3 justify-center">
            <VButton
              @click="closeDeleteModal"
              class="px-6 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg font-medium"
            >
              Cancel
            </VButton>
            <VButton
              @click="confirmDelete"
              class="px-6 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium"
            >
              Cancel Booking
            </VButton>
          </div>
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