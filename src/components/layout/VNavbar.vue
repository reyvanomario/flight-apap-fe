<script setup lang="ts">
import { RouterLink, useRoute } from 'vue-router';
import { getCurrentUser } from '@/lib/auth';
import { isSuperadmin, isAuthenticated, isCustomer } from '@/lib/rbac';
import VLogoutButton from '../auth/VLogoutButton.vue';
import { computed, onMounted } from 'vue';
import { useAuthStore } from '@/stores/auth/auth.store';
import { storeToRefs } from 'pinia';

const route = useRoute()
const authStore = useAuthStore()

const { user, loading: authLoading } = storeToRefs(authStore)

// Initialize auth store saat komponen mounted
onMounted(async () => {
  await authStore.initialize()
})


const userId = computed(() => {
  console.log('Auth Store User:', user.value) 
  console.log('User ID:', user.value?.id) 
  return user.value?.id
})

const getLinkClass = (path: string) => route.path === path ? "text-blue-600" : "text-white hover:text-blue-500"
</script>

<template>
    

<nav class="bg-white border-gray-200 dark:bg-gray-900">
  <div class="max-w-7-xl flex flex-wrap items-center justify-between mx-auto p-4">
    <a href="/" class="flex items-center space-x-3 rtl:space-x-reverse">
        <span class="self-center text-2xl font-semibold whitespace-nowrap dark:text-white">Flight Management</span>
    </a>
    
    <div class="hidden w-full md:block md:w-auto" id="navbar-default" v-if="isAuthenticated()">
      <ul class="font-medium flex flex-col p-4 md:p-0 mt-4 border border-gray-100 rounded-lg bg-gray-50 md:flex-row md:space-x-8 rtl:space-x-reverse md:mt-0 md:border-0 md:bg-white dark:bg-gray-800 md:dark:bg-gray-900 dark:border-gray-700">
        <li>
            <RouterLink to="/" :class="getLinkClass('/')">Home</RouterLink>
        </li>
        <li>
            <RouterLink to="/profiles" :class="getLinkClass('/profiles')" v-if="isSuperadmin()">All End Users</RouterLink>
        </li>
        <li>
            <RouterLink to="/profiles/customer" :class="getLinkClass('/profiles/customer')" v-if="!isCustomer()">All Customers</RouterLink>
        </li>
        <li>
            <RouterLink :to="`/profiles/${userId}`" :class="getLinkClass(`/profiles/${userId}`)" v-if="!isSuperadmin() && userId">My Profile</RouterLink>
        </li>
        <li>
            <RouterLink to="/airplanes" :class="getLinkClass('/airplanes')">Airplanes</RouterLink>
        </li>
        <li>
            <RouterLink to="/flights" :class="getLinkClass('/flights')">Flights</RouterLink>
        </li>
        <li>
            <RouterLink to="/bookings" :class="getLinkClass('/bookings')">Flight Bookings</RouterLink>
        </li>
        <li>
            <RouterLink to="/flights/reminder" :class="getLinkClass('/flights/reminder')">Flight Reminder</RouterLink>
        </li>
        <li>
            <RouterLink to="/statistics/bookings" :class="getLinkClass('/statistics/bookings')">Booking Statistics</RouterLink>
        </li>
      </ul>
    </div>

    <div class="m1-auto">
        <div v-if="isAuthenticated()">
            <VLogoutButton />
        </div>
        <RouterLink v-else to="/login" :class="getLinkClass('/login')">
            <VButton class="bg-pink-600 hover:bg-pink-800 text-white px-4 py-2 rounded-xs">
                Login
            </VButton>
        </RouterLink>
    </div>
  </div>
</nav>

</template>