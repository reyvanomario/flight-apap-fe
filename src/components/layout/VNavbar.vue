<script setup lang="ts">
import { RouterLink, useRoute } from 'vue-router';

const route = useRoute()

const getLinkClass = (path: string) => route.path === path ? "text-blue-600" : "text-white hover:text-blue-500"
</script>

<template>
    

<nav class="bg-white border-gray-200 dark:bg-gray-900">
  <div class="max-w-7-xl flex flex-wrap items-center justify-between mx-auto p-4">
    <a href="/" class="flex items-center space-x-3 rtl:space-x-reverse">
        <span class="self-center text-2xl font-semibold whitespace-nowrap dark:text-white">Flight Management</span>
    </a>
    
    <div class="hidden w-full md:block md:w-auto" id="navbar-default">
      <ul class="font-medium flex flex-col p-4 md:p-0 mt-4 border border-gray-100 rounded-lg bg-gray-50 md:flex-row md:space-x-8 rtl:space-x-reverse md:mt-0 md:border-0 md:bg-white dark:bg-gray-800 md:dark:bg-gray-900 dark:border-gray-700">
        <li>
            <RouterLink to="/" :class="getLinkClass('/')">Home</RouterLink>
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
            <RouterLink to="/statistics/bookings" :class="getLinkClass('/statistics/bookings')">Booking Statistics</RouterLink>
        </li>
      </ul>
    </div>
  </div>
</nav>

</template>