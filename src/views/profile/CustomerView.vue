<script setup lang="ts">
import type { ColumnDef } from '@tanstack/vue-table'
import { h, reactive, ref, resolveComponent } from 'vue'
import VButton from '@/components/common/VButton.vue'
// import VDeleteProfileButton from '@/components/profile/VDeleteProfileButton.vue'
import VDataTable from '@/components/common/VDataTable.vue'
import { useProfileStore } from '@/stores/profile/profile.store'
import { onMounted } from 'vue'
import type { EndUser } from '@/interfaces/profile.interface'
import VSelect from '@/components/common/VSelect.vue'
import VInput from '@/components/common/VInput.vue'

const profileStore = useProfileStore()


const columns: ColumnDef<EndUser>[] = [
    {
    accessorKey: 'id',
    header: 'ID',
    cell: (info) => info.getValue(),
  },
  {
    accessorKey: 'name',
    header: 'Full Name',
    cell: (info) => info.getValue(),
  },
  {
    accessorKey: 'username',
    header: 'Username',
    cell: (info) => info.getValue(),
  },
  {
    accessorKey: 'email',
    header: 'Email',
    cell: (info) => info.getValue(),
  },
  {
    accessorKey: 'createdAt',
    header: 'Registered At',
    cell: (info) => {
      const dateString = info.row.original.createdAt
      const formatedDateString = formatDateTime(dateString)
      return h('span', { class: 'text-sm text-gray-600' }, formatedDateString)
    },
  },
  {
    id: 'actions',
    header: 'Aksi',
    cell: (info) => {
      const profile = info.row.original
      const RouterLink = resolveComponent('RouterLink')

      return h('div', { class: 'flex gap-2 w-full' }, [
        h(
          RouterLink,
          { to: `/profiles/${profile.id}`, class: 'flex-1' },
          {
            default: () =>
              h(
                VButton,
                { class: 'w-full bg-blue-500 hover:bg-blue-600 text-white' },
                { default: () => 'Lihat' },
              ),
          },
        ),
        h(
          RouterLink,
          { to: `/profiles/${profile.id}/edit`, class: 'flex-1' },
          {
            default: () =>
              h(
                VButton,
                { class: 'w-full bg-yellow-400 hover:bg-yellow-500 text-white' },
                { default: () => 'Edit' },
              ),
          },
        ),
        // h('div', { class: 'flex-1' }, [
        //   h(VDeleteProfileButton, {
        //     class: 'w-full',
        //     profileId: profile.id,
        //   }),
        // ]),
      ])
    },
  },
]

const formatDateTime = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const isLoading = ref(false)

const searchParams = reactive({
  searchQuery: '',
})

const searchCustomers = async () => {
  isLoading.value = true
  try { 
    await profileStore.searchCustomers({
      searchQuery: searchParams.searchQuery,
    })
  } finally {
    isLoading.value = false
  }
}

const resetSearch = async () => {
  Object.assign(searchParams, {
    searchQuery: ''
  })

  await profileStore.fetchCustomers()
}

onMounted(async () => {
  await profileStore.fetchCustomers()
})
</script>

<template>
  <main class="flex items-center justify-center w-full min-h-screen bg-gray-50">
    <div class="px-4 md:px-12 py-10 md:py-20 w-full">
        <div class="text-center mb-8">
        <h1 class="text-3xl font-bold text-gray-800">All Customers</h1>
      </div>
      <div class="bg-white rounded-lg shadow-md p-6 mb-8">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 mb-4">
            <div>
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">
                    Quick Search
                    </label>
                    <VInput id="searchQuery"
                    v-model="searchParams.searchQuery"
                    type="text"
                    placeholder="Name, email"
                    @keyup.enter="searchCustomers"
                    />
                </div>

                <div class="flex items-end gap-2 mt-4">
                    <VButton 
                    class="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-md transition-colors flex items-center disabled:opacity-50 flex-1"
                    @click="searchCustomers"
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
            
        </div>
      <div class="flex flex-col gap-6">
        <VDataTable :data="profileStore.profiles" :columns="columns" :page-size="10" />
      </div>
    </div>
  </main>
</template>

<style scoped>
@reference "@/assets/main.css";

</style>