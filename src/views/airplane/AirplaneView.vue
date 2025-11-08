<script setup lang="ts">
import type { ColumnDef } from '@tanstack/vue-table'
import { h, reactive, resolveComponent } from 'vue'
import VButton from '@/components/common/VButton.vue'
import VDeleteAirplaneButton from '@/components/airplane/VDeleteAirplaneButton.vue'
import VDataTable from '@/components/common/VDataTable.vue'
import { useAirplaneStore } from '@/stores/airplane/airplane.store'
import { onMounted, ref } from 'vue'
import type { Airplane } from '@/interfaces/airplane.interface'
import { useAirlineStore } from '@/stores/airline/airline.store'
import VSelect from '@/components/common/VSelect.vue'
import VInput from '@/components/common/VInput.vue'
import VRestoreAirplaneButton from '@/components/airplane/VRestoreAirplaneButton.vue'

const airplaneStore = useAirplaneStore()
const airlineStore = useAirlineStore()

const canDeleteAirplane = (airplane: Airplane) => {
    return "Active" === airplane.status;
}

const columns: ColumnDef<Airplane>[] = [
  {
    accessorKey: 'id',
    header: 'REGISTRATION NUMBER',
    cell: (info) => h('span', { class: 'font-mono text-sm' }, info.getValue() as string),
  },
  {
    accessorKey: 'airlineName',
    header: 'AIRLINE',
    cell: (info) => h('span', { class: 'font-semibold' }, info.getValue() as string),
  },
  {
    accessorKey: 'model',
    header: 'MODEL',
    cell: (info) => h('div', { class: 'flex items-center gap-2' }, [
      h('div', { class: 'w-2 h-2 bg-blue-500 rounded-full' }),
      h('span', info.getValue() as string)
    ]),
  },
  {
    accessorKey: 'seatCapacity',
    header: 'SEAT CAPACITY',
    cell: (info) => h('div', { class: 'text-center' }, [
      h('span', { 
        class: 'inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800' 
      }, info.getValue() as string)
    ]),
  },
  {
    accessorKey: 'manufactureYear',
    header: 'MANUFACTURE YEAR',
    cell: (info) => h('span', { class: 'text-gray-600' }, info.getValue() as string),
  },
  {
    accessorKey: 'status',
    header: 'STATUS',
    cell: (info) => {
      const status = info.getValue() as string
      const statusColors = {
        active: 'bg-green-100 text-green-800',
        maintenance: 'bg-yellow-100 text-yellow-800',
        inactive: 'bg-red-100 text-red-800'
      }
      const colorClass = statusColors[status.toLowerCase() as keyof typeof statusColors] || 'bg-gray-100 text-gray-800'
      
      return h('span', { 
        class: `inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${colorClass}` 
      }, status)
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
    accessorKey: 'updatedAt',
    header: 'UPDATED AT',
    cell: (info) => {
      const dateString = info.row.original.updatedAt
      const formatedDateString = formatDateTime(dateString)
      return h('span', { class: 'text-sm text-gray-600' }, formatedDateString)
    },
  },
  {
    id: 'actions',
    header: 'ACTIONS',
    cell: (info) => {
      const airplane = info.row.original
      const RouterLink = resolveComponent('RouterLink')

      return h('div', { class: 'flex gap-2 justify-end' }, [
        h(
          RouterLink,
          { 
            to: `/airplanes/${airplane.id}/edit`,
            class: 'transition-transform hover:scale-105' 
          },
          {
            default: () =>
              h(
                VButton,
                { 
                  class: 'px-4 py-2 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-white shadow-sm rounded-lg font-medium' 
                },
                { default: () => 'Edit' },
              ),
          },
        ),
        ...(canDeleteAirplane(airplane) ? [
            h(VDeleteAirplaneButton, {
              class: 'transition-transform hover:scale-105',
              airplaneId: airplane.id,
              airplane: airplane
            }),
        ] : [
            h(VRestoreAirplaneButton, {
              class: 'transition-transform hover:scale-105',
              airplaneId: airplane.id,
            }),
        ] )
        
      ])
    },
  },
]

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

const searchParams = reactive({
  query: '',
  status: 'active',
  airline: '',
  model: '',
  manufactureYear: ''
})

const isLoading = ref(false)

const searchAirplane = async () => {
  isLoading.value = true
  try {  
    const manufactureYearParam = searchParams.manufactureYear === '' ? undefined : parseInt(searchParams.manufactureYear)
    
    await airplaneStore.searchAirplane({
      query: searchParams.query,
      status: searchParams.status,
      airline: searchParams.airline,
      model: searchParams.model,
      manufactureYear: manufactureYearParam
    })
  } finally {
    isLoading.value = false
  }
}

const resetSearch = async () => {
  Object.assign(searchParams, {
    query: '',
    status: 'active',
    airline: '',
    model: '',
    manufactureYear: ''
  })

  await airplaneStore.fetchAirplanes()
}

const currentYear = new Date().getFullYear()
const manufactureYears = Array.from(
  { length: currentYear - 1900 + 1 },
  (_, i) => 1900 + i
).reverse() 

// Active filters display
const hasActiveFilters = ref(false)

const clearFilter = (filterName: keyof typeof searchParams) => {
  searchParams[filterName] = ''
  searchAirplane()
}

onMounted(async () => {
  try {
    await airplaneStore.fetchAirplanes()
    await airlineStore.fetchAirlines()
  } finally {
    isLoading.value = false
  }
})
</script>

<template>
  <main class="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 py-8">
    <div class="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
      <!-- Header Section -->
      <div class="mb-8">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 class="text-3xl font-bold text-gray-900 mb-2">Airplane Management</h1>
            <p class="text-gray-600">Manage your aircraft fleet and monitor airplane status</p>
          </div>
          <RouterLink 
            to="/airplanes/create"
            class="inline-flex items-center gap-2 transition-all hover:gap-3"
          >
            <VButton class="add-button">
              <span class="flex items-center gap-2">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
                </svg>
                Register New Airplane
              </span>
            </VButton>
          </RouterLink>
        </div>
      </div>

      <!-- Search Form -->
      <div class="bg-white rounded-lg shadow-md p-6 mb-8">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-4">
          <!-- General Search -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Search</label>
            <VInput id="searchQuery"
              type="text"
              placeholder="Search by ID, model, or airline..."
              v-model="searchParams.query"
              @keyup.enter="searchAirplane"
            />
          </div>

          <!-- Status -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <VSelect id="status"
              v-model="searchParams.status"
            >
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </VSelect>
          </div>

          <!-- Airline -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Airline</label>
            <VSelect id="airline"
              v-model="searchParams.airline"
            >
              <option value="">All Airlines</option>
              <option v-for="airline in airlineStore.airlines" :value="airline.id" v-text="airline.name"></option>
            </VSelect>
          </div>

          <!-- Model Search -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Model</label>
            <VInput id="model"
              type="text"
              placeholder="Filter by model..."
              v-model="searchParams.model"
              @keyup.enter="searchAirplane"
            />
          </div>

          <!-- Manufacture Year Search -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Manufacture Year</label>
            <VSelect id="manufactureYear"
              v-model="searchParams.manufactureYear"
            >
              <option value="">All Years</option>
              <option 
                v-for="year in manufactureYears" 
                :key="year" 
                :value="year"
              >
                {{ year }}
              </option>
            </VSelect>
          </div>
        </div>

        
  

        <!-- Action Buttons -->
        <div class="flex gap-4 mt-4">
          <VButton 
            class="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2 rounded-md transition-colors flex items-center disabled:opacity-50"
            @click="searchAirplane"
            :disabled="isLoading"
          >
            <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
            {{ isLoading ? 'Searching...' : 'Search' }}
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

      <!-- Data Table Card -->
      <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div class="p-6 border-b border-gray-200">
          <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 class="text-lg font-semibold text-gray-900">Aircraft List</h2>
            </div>

          </div>
        </div>
        
        <div class="p-1">
          <VDataTable 
            :data="airplaneStore.airplanes" 
            :columns="columns" 
            :page-size="10"
            :loading="isLoading"
          />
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