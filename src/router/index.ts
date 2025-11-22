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
import LoginView from '@/views/auth/LoginView.vue'
import RegisterView from '@/views/auth/RegisterView.vue'
import { canAccessProfile, isSuperadmin, isAuthenticated, isFlightAirline } from '@/lib/rbac';
import { toast } from 'vue-sonner'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/login',
      name: 'login',
      component: LoginView,
    },
    {
      path: '/register',
      name: 'register',
      component: RegisterView,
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

// Navigation guard for RBAC
router.beforeEach((to, _, next) => {
  const publicPaths = new Set(['/', '/login', '/register'])
  const protectedPaths = ['/airplanes',
                          '/airplanes/create',
                          '/airplanes/:id/edit',
                          '/flights',
                          '/flights/:id',
                          '/flights/create',
                          '/flights/:id/edit',
                          '/bookings',
                          '/bookings/:id',
                          '/bookings/create',
                          '/bookings/:id/edit',
                          '/statistics/bookings',
                          ];
  const auth = isAuthenticated();

  // Redirect unauthorized users trying to access protected routes
  if (!auth && protectedPaths.some(p => to.path.startsWith(p)) && !publicPaths.has(to.path)) {
    toast.error('Token expired, please log in again');
    return next('/login');
  }

  // Allow public routes
  if (publicPaths.has(to.path)) return next();

  // RBAC rules
  if (to.path === '/airplanes' && !isSuperadmin() && !isFlightAirline()) {
    toast.error('Forbidden');
    return next('/');
  }

  if (to.path === '/airplanes/create' && !isSuperadmin() && !isFlightAirline()) {
    toast.error('Forbidden');
    return next('/');
  }

  if (to.path === '/profiles' && !isSuperadmin()) {
    toast.error('Forbidden');
    return next('/');
  }

  if (to.path === '/profiles/add' && !isSuperadmin()) {
    toast.error('Forbidden');
    return next('/');
  }

  if (to.path.startsWith('/profiles/') && to.params.id && !canAccessProfile(String(to.params.id))) {
    toast.error('Forbidden');
    return next('/');
  }

  // Default allow
  next();
});
