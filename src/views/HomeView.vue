<script setup lang="ts">
import { RouterLink } from 'vue-router';
import VButton from '@/components/common/VButton.vue';
import { useFlightStore } from '@/stores/flight/flight.store';
import { onMounted } from 'vue';
import { useBookingStore } from '@/stores/booking/booking.store';
import { useAirlineStore } from '@/stores/airline/airline.store';
import { isFlightAirline, isSuperadmin } from '@/lib/rbac';
import VFlightReminder from '@/components/flight/VFlightReminder.vue';

const airlineStore = useAirlineStore()
const flightStore = useFlightStore()
const bookingStore = useBookingStore()

const showReminder = isSuperadmin() || isFlightAirline()


onMounted(async () => {
  await airlineStore.fetchAirlines()
  await flightStore.fetchFlights()
  await bookingStore.fetchBookings()
})


</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Main Content -->
    <main class="pt-20 pb-8 px-50">
      <div class="max-w-7xl mx-auto">
        <!-- Page Header -->
        <div class="mb-8">
          <h1 class="text-3xl font-bold text-gray-900 mb-2">Flight Management System</h1>
          <p class="text-gray-600">Real-time flight operations and booking management dashboard</p>
        </div>

        <!-- Stats Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <div class="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
            <div class="flex items-center justify-between">
              <div>
                <div class="p-3 bg-blue-100 rounded-lg w-12 h-12 mb-4">
                  <svg viewBox="0 0 24 24" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" fill="#000000"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <title>flight_takeoff_fill</title> <g id="页面-1" stroke="none" stroke-width="1" fill="none" fill-rule="evenodd"> <g id="Transport" transform="translate(-624.000000, -48.000000)" fill-rule="nonzero"> <g id="flight_takeoff_fill" transform="translate(624.000000, 48.000000)"> <path d="M24,0 L24,24 L0,24 L0,0 L24,0 Z M12.5934901,23.257841 L12.5819402,23.2595131 L12.5108777,23.2950439 L12.4918791,23.2987469 L12.4918791,23.2987469 L12.4767152,23.2950439 L12.4056548,23.2595131 C12.3958229,23.2563662 12.3870493,23.2590235 12.3821421,23.2649074 L12.3780323,23.275831 L12.360941,23.7031097 L12.3658947,23.7234994 L12.3769048,23.7357139 L12.4804777,23.8096931 L12.4953491,23.8136134 L12.4953491,23.8136134 L12.5071152,23.8096931 L12.6106902,23.7357139 L12.6232938,23.7196733 L12.6232938,23.7196733 L12.6266527,23.7031097 L12.609561,23.275831 C12.6075724,23.2657013 12.6010112,23.2592993 12.5934901,23.257841 L12.5934901,23.257841 Z M12.8583906,23.1452862 L12.8445485,23.1473072 L12.6598443,23.2396597 L12.6498822,23.2499052 L12.6498822,23.2499052 L12.6471943,23.2611114 L12.6650943,23.6906389 L12.6699349,23.7034178 L12.6699349,23.7034178 L12.678386,23.7104931 L12.8793402,23.8032389 C12.8914285,23.8068999 12.9022333,23.8029875 12.9078286,23.7952264 L12.9118235,23.7811639 L12.8776777,23.1665331 C12.8752882,23.1545897 12.8674102,23.1470016 12.8583906,23.1452862 L12.8583906,23.1452862 Z M12.1430473,23.1473072 C12.1332178,23.1423925 12.1221763,23.1452606 12.1156365,23.1525954 L12.1099173,23.1665331 L12.0757714,23.7811639 C12.0751323,23.7926639 12.0828099,23.8018602 12.0926481,23.8045676 L12.108256,23.8032389 L12.3092106,23.7104931 L12.3186497,23.7024347 L12.3186497,23.7024347 L12.3225043,23.6906389 L12.340401,23.2611114 L12.337245,23.2485176 L12.337245,23.2485176 L12.3277531,23.2396597 L12.1430473,23.1473072 Z" id="MingCute" fill-rule="nonzero"> </path> <path d="M21.0001,20 C21.5524,20 22.0001,20.4477 22.0001,21 C22.0001,21.51285 21.614073,21.9355092 21.1167239,21.9932725 L21.0001,22 L3.00008,22 C2.44779,22 2.00008,21.5523 2.00008,21 C2.00008,20.48715 2.38611566,20.0644908 2.8834579,20.0067275 L3.00008,20 L21.0001,20 Z M7.93041,4.17678 L14.492975,9.53711375 L14.492975,9.53711375 L19.0655,8.68222 C20.1891,8.47192 21.3346,8.91842 22.0194,9.83365 L22.1805778,10.0527357 C22.3605123,10.3095728 22.4965889,10.5770333 22.4262,10.9212 C22.205,12.002 21.3922,12.8651 20.3266,13.1506 L5.20745,17.2017 C4.59963,17.3646 3.95476,17.1308 3.59258,16.6162 L0.929819,12.8329 C0.72978,12.5486 0.873576,12.1521 1.20929,12.0621 L2.83331,11.627 C3.31775,11.4972 3.83501,11.6181 4.21174,11.9491 L4.95832,12.6052 L4.96856,12.607 L4.96856,12.607 L9.16743,10.9666 C9.17376,10.9641 9.17583,10.9562 9.17152,10.9509 L4.44679,5.19599 C4.21618,4.9151 4.35278,4.48982 4.70382,4.39576 L6.59315,3.88951 C7.05916,3.76464 7.55679,3.87154 7.93041,4.17678 Z" id="形状" fill="#09244B"> </path> </g> </g> </g> </g></svg>
                </div>
                <p class="text-sm font-medium text-gray-600">ACTIVE FLIGHTS TODAY</p>
                <p class="text-2xl font-bold text-gray-900">{{ flightStore.flights.length }}</p>
              </div>
            </div>
            <p class="text-xs text-gray-500 mt-2">Scheduled & In Flight</p>
          </div>

          <div class="bg-white rounded-lg shadow p-6 border-l-4 border-purple-500">
            <div class="flex items-center justify-between">
              <div>
                <div class="p-3 bg-purple-100 rounded-lg w-12 h-12 mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 0 1 0 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a2.999 2.999 0 0 1 0-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375Z" />
                  </svg>
                </div>
                <p class="text-sm font-medium text-gray-600">BOOKINGS TODAY</p>
                <p class="text-2xl font-bold text-gray-900">{{ bookingStore.bookings.length }}</p>
              </div>
            </div>
            <p class="text-xs text-gray-500 mt-2">New reservations made</p>
          </div>

          <div class="bg-white rounded-lg shadow p-6 border-l-4 border-orange-500">
            <div class="flex items-center justify-between">
              <div>
                <div class="p-3 bg-orange-100 rounded-lg w-12 h-12 mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21" />
                  </svg>
                </div>
                <p class="text-sm font-medium text-gray-600">TOTAL AIRLINES</p>
                <p class="text-2xl font-bold text-gray-900">{{ airlineStore.airlines.length }}</p>
              </div>
            </div>
            <p class="text-xs text-gray-500 mt-2">Registered carriers</p>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div class="lg:col-span-4 space-y-8">
            <!-- Quick Actions -->
            <div class="bg-white rounded-lg shadow">
              <div class="p-6 border-b border-gray-200">
                <h2 class="text-xl font-semibold text-gray-800">Quick Actions</h2>
              </div>
              <div class="p-6">
                <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <RouterLink :to="'/airplanes'">
                    <div class="border border-gray-200 rounded-lg p-4 hover:border-blue-300 hover:bg-blue-50 transition-colors cursor-pointer">
                      <div class="flex items-center gap-3">
                        <div class="p-2 bg-blue-100 rounded-lg">
                          <svg class="w-6 h-6 text-blue-600" fill="currentColor" stroke="currentColor" viewBox="0 0 32 32" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:sketch="http://www.bohemiancoding.com/sketch/ns"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <title>airplane</title> <desc>Created with Sketch Beta.</desc> <defs> </defs> <g id="Page-1" stroke="none" stroke-width="1" fill="none" fill-rule="evenodd" sketch:type="MSPage"> <g id="Icon-Set-Filled" sketch:type="MSLayerGroup" transform="translate(-310.000000, -309.000000)" fill="#000000"> <path d="M341.207,309.82 C339.961,308.57 337.771,308.863 336.518,310.119 L330.141,316.481 L318.313,312.061 C317.18,311.768 316.039,311.389 314.634,312.798 C313.917,313.516 312.427,315.01 314.634,317.221 L322.744,323.861 L317.467,329.127 L312.543,327.896 C311.813,327.708 311.321,327.855 310.946,328.269 C310.757,328.505 309.386,329.521 310.342,330.479 L316.067,334.933 L320.521,340.658 C321.213,341.352 321.856,340.919 322.735,340.084 C323.292,339.526 323.172,339.239 323.004,338.426 L321.892,333.536 L327.133,328.277 L333.763,336.389 C335.969,338.6 337.46,337.105 338.177,336.389 C339.583,334.979 339.205,333.837 338.912,332.702 L334.529,320.854 L340.88,314.481 C342.133,313.226 342.454,311.069 341.207,309.82" id="airplane" sketch:type="MSShapeGroup"> </path> </g> </g> </g></svg>
                        </div>
                        <div>
                          <h3 class="font-semibold text-gray-800">Manage Airplanes</h3>
                          <p class="text-sm text-gray-600">View and manage aircraft fleet</p>
                        </div>
                      </div>
                    </div>
                  </RouterLink>

                  <RouterLink :to="'/airplanes/create'">
                    <div class="border border-gray-200 rounded-lg p-4 hover:border-green-300 hover:bg-green-50 transition-colors cursor-pointer">
                      <div class="flex items-center gap-3">
                        <div class="p-2 bg-green-100 rounded-lg">
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6 text-green-600">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                          </svg>
                        </div>
                        <div>
                          <h3 class="font-semibold text-gray-800">Register Airplane</h3>
                          <p class="text-sm text-gray-600">Add new aircraft to fleet</p>
                        </div>
                      </div>
                    </div>
                  </RouterLink>
                  

                  <RouterLink :to="'/flights'">
                    <div class="border border-gray-200 rounded-lg p-4 hover:border-blue-300 hover:bg-blue-50 transition-colors cursor-pointer">
                      <div class="flex items-center gap-3">
                        <div class="p-2 bg-blue-100 rounded-lg">
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6 text-blue-600">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5m-9-6h.008v.008H12v-.008ZM12 15h.008v.008H12V15Zm0 2.25h.008v.008H12v-.008ZM9.75 15h.008v.008H9.75V15Zm0 2.25h.008v.008H9.75v-.008ZM7.5 15h.008v.008H7.5V15Zm0 2.25h.008v.008H7.5v-.008Zm6.75-4.5h.008v.008h-.008v-.008Zm0 2.25h.008v.008h-.008V15Zm0 2.25h.008v.008h-.008v-.008Zm2.25-4.5h.008v.008H16.5v-.008Zm0 2.25h.008v.008H16.5V15Z" />
                          </svg>
                        </div>
                        <div>
                          <h3 class="font-semibold text-gray-800">Manage Flights</h3>
                          <p class="text-sm text-gray-600">Flight management and schedulling</p>
                        </div>
                      </div>
                    </div>
                  </RouterLink>
                  
                  <RouterLink :to="'/bookings'">
                    <div class="border border-gray-200 rounded-lg p-4 hover:border-blue-300 hover:bg-blue-50 transition-colors cursor-pointer">
                      <div class="flex items-center gap-3">
                        <div class="p-2 bg-blue-100 rounded-lg">
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6 text-blue-600">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z" />
                          </svg>
                        </div>
                        <div>
                          <h3 class="font-semibold text-gray-800">View Bookings</h3>
                          <p class="text-sm text-gray-600">Manage and view all flight bookings</p>
                        </div>
                      </div>
                    </div>
                  </RouterLink>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="showReminder" class="mt-12">
        <VFlightReminder 
          :compact="false"
          :show-title="true"
          :auto-load="true"
        />
      </div>
    </main>
  </div>
</template>
