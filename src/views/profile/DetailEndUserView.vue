<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { format } from 'date-fns'
import VButton from '@/components/common/VButton.vue'
import type { EndUser } from '@/interfaces/profile.interface'
import { useProfileStore } from '@/stores/profile/profile.store'
import { useAuthStore } from '@/stores/auth/auth.store'
import { isSuperadmin } from '@/lib/rbac'
import { navigateToService } from '@/utils/crossAppNavigation'

const TOPUP_URL = import.meta.env.VITE_TOPUP_URL

const route = useRoute()
const router = useRouter()
const profileStore = useProfileStore()
const authStore = useAuthStore()

const { id: profileId } = route.params as { id: string }

const profile = ref(undefined as undefined | EndUser)

// Computed properties untuk permission
const canEdit = computed(() => {
  return isSuperadmin() || authStore.user?.id === profileId
})

const getProfile = async () => {
  const getUserProfileResponse = await profileStore.getProfileById(profileId as string)
  profile.value = getUserProfileResponse ?? undefined
}

const handleTopUp = () => {
  navigateToService(TOPUP_URL, '/topup');
}

onMounted(async () => {
  await getProfile()
  if (!profile.value) {
    router.replace('/profiles')
  }
})
</script>

<template>
  <section class="bg-gray-50 min-h-screen py-8">
    <div class="flex flex-col items-center justify-center px-4 mx-auto">
      <div class="w-full max-w-2xl">
        <!-- Header Card -->
        <div class="bg-white rounded-lg shadow mb-6">
          <div class="p-6 border-b border-gray-200">
            <div class="flex items-center justify-between">
              <div>
                <h1 class="text-2xl font-bold text-gray-900">User Profile Details</h1>
                <p class="text-gray-600 mt-1">Detailed information about the user</p>
              </div>
              <div class="flex items-center space-x-2">
                <span 
                  class="px-3 py-1 text-xs font-medium rounded-full"
                  :class="profile?.isDeleted 
                    ? 'bg-red-100 text-red-800' 
                    : 'bg-green-100 text-green-800'"
                >
                  {{ profile?.isDeleted ? "Inactive" : "Active" }}
                </span>
                <span 
                  class="px-3 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800"
                >
                  {{ profile?.roleName }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Profile Information Card -->
        <div class="bg-white rounded-lg shadow overflow-hidden">
          <div class="p-6 space-y-6">
            <!-- Basic Information Section -->
            <div>
              <h2 class="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b">Basic Information</h2>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label class="block text-sm font-medium text-gray-500 mb-1">Full Name</label>
                  <p class="text-gray-900 font-medium">{{ profile?.name || '-' }}</p>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-500 mb-1">Username</label>
                  <p class="text-gray-900 font-medium">{{ profile?.username || '-' }}</p>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-500 mb-1">Email Address</label>
                  <p class="text-gray-900 font-medium">{{ profile?.email || '-' }}</p>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-500 mb-1">Gender</label>
                  <p class="text-gray-900 font-medium">{{ profile?.gender || '-' }}</p>
                </div>
                <div v-if="profile?.roleName === 'CUSTOMER' && profile?.saldo !== undefined">
                  <label class="block text-sm font-medium text-gray-500 mb-1">Balance</label>
                  <p class="text-gray-900 font-medium">
                    Rp {{ profile?.saldo?.toLocaleString('id-ID') || '0' }}
                  </p>
                </div>
                <div v-if="profile?.roleName === 'RENTAL_VENDOR' && profile?.phone !== undefined">
                  <label class="block text-sm font-medium text-gray-500 mb-1">Phone</label>
                  <p class="text-gray-900 font-medium">
                    {{ profile?.phone }}
                  </p>
                </div>
                <div v-if="profile?.roleName === 'RENTAL_VENDOR' && profile?.listOfLocations !== undefined">
                  <label class="block text-sm font-medium text-gray-500 mb-1">Available Locations</label>
                  <p class="text-gray-900 font-medium">
                    {{ profile.listOfLocations.join(', ') }}
                  </p>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-500 mb-1">User Role</label>
                  <p class="text-gray-900 font-medium">{{ profile?.roleName || '-' }}</p>
                </div>
              </div>
            </div>

            <!-- System Information Section -->
            <div>
              <h2 class="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b">System Information</h2>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label class="block text-sm font-medium text-gray-500 mb-1">Account Created</label>
                  <p class="text-gray-900 font-medium">
                    {{ profile ? format(new Date(profile.createdAt), 'dd MMMM yyyy, HH:mm') : '-' }}
                  </p>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-500 mb-1">Last Updated</label>
                  <p class="text-gray-900 font-medium">
                    {{ profile ? format(new Date(profile.updatedAt), 'dd MMMM yyyy, HH:mm') : '-' }}
                  </p>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-500 mb-1">User ID</label>
                  <p class="text-gray-900 font-medium text-sm font-mono">{{ profile?.id || '-' }}</p>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-500 mb-1">Account Status</label>
                  <p class="text-gray-900 font-medium">
                    {{ profile?.isDeleted ? 'Deactivated' : 'Active' }}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="bg-gray-50 px-6 py-4 border-t border-gray-200">
            <div class="flex flex-col sm:flex-row justify-between items-center space-y-3 sm:space-y-0">
              <div class="flex space-x-3">
                <button
                  @click="router.back()"
                  class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                >
                  Back
                </button>
                <RouterLink 
                  v-if="canEdit"
                  :to="`/profiles/${profileId}/edit`"
                  class="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                >
                  Edit Profile
                </RouterLink>
                <button
                  v-if="canEdit"
                  @click="handleTopUp"
                  class="px-4 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 border border-transparent rounded-md transition-colors"
                >
                  Top-Up
                </button>
              </div>
            </div>
          </div>
        </div>

        
      </div>
    </div>
  </section>
</template>

<style scoped>
/* Custom styles if needed */
</style>