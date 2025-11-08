import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import CreateAirplaneView from '@/views/airplane/CreateAirplaneView.vue'
import AirplaneView from '@/views/airplane/AirplaneView.vue'
import EditAirplaneView from '@/views/airplane/EditAirplaneView.vue'
import CreateFlightView from '@/views/flight/CreateFlightView.vue'
import FlightView from '@/views/flight/FlightView.vue'
import EditFlightView from '@/views/flight/EditFlightView.vue'
import DetailFlightView from '@/views/flight/DetailFlightView.vue'
import CreateBookingView from '@/views/booking/CreateBookingView.vue'
import BookingView from '@/views/booking/BookingView.vue'
import DetailBookingView from '@/views/booking/DetailBookingView.vue'
import EditBookingView from '@/views/booking/EditBookingView.vue'
import BookingStatisticView from '@/views/statistic/BookingStatisticView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/airplanes',
      name: 'airplane',
      component: AirplaneView,
    },
    {
      path: '/airplanes/create',
      name: 'create-airplane',
      component: CreateAirplaneView,
    },
    {
      path: '/airplanes/:id/edit',
      name: 'edit-airplane',
      component: EditAirplaneView,
    },
    {
      path: '/flights',
      name: 'flight',
      component: FlightView,
    },
    {
      path: '/flights/:id',
      name: 'detail-flight',
      component: DetailFlightView,
    },
    {
      path: '/flights/create',
      name: 'create-flight',
      component: CreateFlightView,
    },
    {
      path: '/flights/:id/edit',
      name: 'edit-flight',
      component: EditFlightView,
    },
    {
      path: '/bookings',
      name: 'booking',
      component: BookingView,
    },
    {
      path: '/bookings/:id',
      name: 'detail-booking',
      component: DetailBookingView,
    },
    {
      path: '/bookings/create',
      name: 'create-booking',
      component: CreateBookingView,
    },
    {
      path: '/bookings/:id/edit',
      name: 'edit-booking',
      component: EditBookingView,
    },
    {
      path: '/statistics/bookings',
      name: 'statistic-booking',
      component: BookingStatisticView,
    },
  ],
})

export default router
