<script setup lang="ts">
import type { ColumnDef } from '@tanstack/vue-table'
import { h, reactive, ref, resolveComponent, watch } from 'vue'
import VButton from '@/components/common/VButton.vue'
// import VDeleteProfileButton from '@/components/profile/VDeleteProfileButton.vue'
import VDataTable from '@/components/common/VDataTable.vue'
import { useProfileStore } from '@/stores/profile/profile.store'
import { onMounted } from 'vue'
import type { EndUser } from '@/interfaces/profile.interface'
import VSelect from '@/components/common/VSelect.vue'
import { toast } from 'vue-sonner';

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
    accessorKey: 'roleName',
    header: 'Role',
    cell: (info) => info.getValue(),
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

const isLoading = ref(false)
const hasLoaded = ref(false)

const searchParams = reactive({
  roleName: '',
})


const roleOptions = [
  { value: 'SUPERADMIN', label: 'Superadmin' },
  { value: 'ACCOMMODATION_OWNER', label: 'Accommodation Owner' },
  { value: 'FLIGHT_AIRLINE', label: 'Flight Airline' },
  { value: 'CUSTOMER', label: 'Customer' },
  { value: 'TOUR_PACKAGE_VENDOR', label: 'Tour Package Vendor' },
  { value: 'RENTAL_VENDOR', label: 'Rental Vendor' },
]

const searchUsers = async () => {
  isLoading.value = true
  try { 
    await profileStore.searchUsers({
      roleName: searchParams.roleName,
    })
  } finally {
    isLoading.value = false
  }
}

const resetSearch = async () => {
  Object.assign(searchParams, {
    roleName: ''
  })

  await profileStore.fetchProfiles()
}

watch(() => profileStore.profiles, (newProfiles) => {
  if (hasLoaded.value && newProfiles.length === 0 && !profileStore.loading) {
    toast.warning('No users found')
  }
}, { deep: true })

onMounted(async () => {
  try {
    await profileStore.fetchProfiles()
    hasLoaded.value = true 
    
    if (profileStore.profiles.length === 0) {
      toast.warning('No users found')
    }
  } catch (error) {
    console.error('Error fetching profiles:', error)
    hasLoaded.value = true
  }
})
</script>

<template>
  <main class="flex items-center justify-center w-full min-h-screen bg-gray-50">
    <div class="px-4 md:px-12 py-10 md:py-20 w-full">
        <div class="text-center mb-8">
        <h1 class="text-3xl font-bold text-gray-800">All End User</h1>
      </div>
      <div class="bg-white rounded-lg shadow-md p-6 mb-8">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 mb-4">
            <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Filter by Role</label>
                <VSelect id="roleName"
                    v-model="searchParams.roleName"
                >
                
                    <option value="" disabled>All Roles</option>
                    <option v-for="option in roleOptions" :key="option.value" :value="option.value">
                        {{ option.label }}
                    </option>
                </VSelect>

                <div class="flex items-end gap-2 mt-4">
                    <VButton 
                    class="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-md transition-colors flex items-center disabled:opacity-50 flex-1"
                    @click="searchUsers"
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