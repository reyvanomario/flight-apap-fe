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
import { authGuard } from '@/guards/auth.guard'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
      meta: { requiresAuth: true }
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
      meta: { requiresAuth: true }
    },
    {
      path: '/airplanes/create',
      name: 'create-airplane',
      component: CreateAirplaneView,
      meta: { requiresAuth: true }
    },
    {
      path: '/airplanes/:id/edit',
      name: 'edit-airplane',
      component: EditAirplaneView,
      meta: { requiresAuth: true }
    },
    {
      path: '/flights',
      name: 'flight',
      component: FlightView,
      meta: { requiresAuth: true }
    },
    {
      path: '/flights/:id',
      name: 'detail-flight',
      component: DetailFlightView,
      meta: { requiresAuth: true }
    },
    {
      path: '/flights/create',
      name: 'create-flight',
      component: CreateFlightView,
      meta: { requiresAuth: true }
    },
    {
      path: '/flights/:id/edit',
      name: 'edit-flight',
      component: EditFlightView,
      meta: { requiresAuth: true }
    },
    {
      path: '/bookings',
      name: 'booking',
      component: BookingView,
      meta: { requiresAuth: true }
    },
    {
      path: '/bookings/:id',
      name: 'detail-booking',
      component: DetailBookingView,
      meta: { requiresAuth: true }
    },
    {
      path: '/bookings/create',
      name: 'create-booking',
      component: CreateBookingView,
      meta: { requiresAuth: true }
    },
    {
      path: '/bookings/:id/edit',
      name: 'edit-booking',
      component: EditBookingView,
      meta: { requiresAuth: true }
    },
    {
      path: '/statistics/bookings',
      name: 'statistic-booking',
      component: BookingStatisticView,
      meta: { requiresAuth: true }
    },
  ],
})


// router.beforeEach((to, from, next) => {
//   // Skip RBAC untuk public routes
//   if (to.name === 'login' || to.name === 'register') {
//     return next();
//   }

//   // ✅ RBAC rules - hanya untuk routes yang sudah ter-authentikasi
//   if (to.path === '/airplanes' && !isSuperadmin() && !isFlightAirline()) {
//     toast.error('Forbidden - Required role: SUPERADMIN or FLIGHT_AIRLINE');
//     return next('/');
//   }

//   if (to.path === '/airplanes/create' && !isSuperadmin() && !isFlightAirline()) {
//     toast.error('Forbidden - Required role: SUPERADMIN or FLIGHT_AIRLINE');
//     return next('/');
//   }

//   if (to.path === '/profiles' && !isSuperadmin()) {
//     toast.error('Forbidden - Required role: SUPERADMIN');
//     return next('/');
//   }

//   if (to.path === '/profiles/add' && !isSuperadmin()) {
//     toast.error('Forbidden - Required role: SUPERADMIN');
//     return next('/');
//   }

//   if (to.path.startsWith('/profiles/') && to.params.id && !canAccessProfile(String(to.params.id))) {
//     toast.error('Forbidden - Cannot access this profile');
//     return next('/');
//   }

//   next();
// });

export default router

// // Navigation guard for RBAC
// router.beforeEach((to, _, next) => {
//   const publicPaths = new Set(['/login', '/register'])
//   const protectedPaths = ['/airplanes',
//                           '/airplanes/create',
//                           '/airplanes/:id/edit',
//                           '/flights',
//                           '/flights/:id',
//                           '/flights/create',
//                           '/flights/:id/edit',
//                           '/bookings',
//                           '/bookings/:id',
//                           '/bookings/create',
//                           '/bookings/:id/edit',
//                           '/statistics/bookings',
//                           ];
//   const auth = isAuthenticated();

//   if (!publicPaths.has(to.path) && !auth) {
//     toast.error('Please login to access this page');

//     const authLoginUrl = 'http://localhost:5173/login';
//     const returnUrl = encodeURIComponent(window.location.origin + to.fullPath);
//     window.location.replace(`${authLoginUrl}?redirect=${returnUrl}`);
//     return; // Stop navigation
//   }

 
//   if (auth) {
//     // RBAC rules
//     if (to.path === '/airplanes' && !isSuperadmin() && !isFlightAirline()) {
//       toast.error('Forbidden - Required role: SUPERADMIN or FLIGHT_AIRLINE');
//       return next('/');
//     }

//     if (to.path === '/airplanes/create' && !isSuperadmin() && !isFlightAirline()) {
//       toast.error('Forbidden - Required role: SUPERADMIN or FLIGHT_AIRLINE');
//       return next('/');
//     }

//     if (to.path === '/profiles' && !isSuperadmin()) {
//       toast.error('Forbidden - Required role: SUPERADMIN');
//       return next('/');
//     }

//     if (to.path === '/profiles/add' && !isSuperadmin()) {
//       toast.error('Forbidden - Required role: SUPERADMIN');
//       return next('/');
//     }

//     if (to.path.startsWith('/profiles/') && to.params.id && !canAccessProfile(String(to.params.id))) {
//       toast.error('Forbidden - Cannot access this profile');
//       return next('/');
//     }
//   }

//   // ALLOW ACCESS
//   next();
// });

router.beforeEach((to, from, next) => {
  const auth = isAuthenticated();

  // Public routes
  if (to.name === 'login' || to.name === 'register') {
    return next();
  }

  // Check for authentication
  if (to.meta.requiresAuth && !auth) {
    toast.error('Please login to access this page');

    return next({
      path: '/login',
      query: { redirect: to.fullPath }
    });
  }

  // RBAC rules (only after login)
  if (auth) {
    if (to.path.startsWith('/airplanes') && !isSuperadmin() && !isFlightAirline()) {
      toast.error('Forbidden - Required role: SUPERADMIN or FLIGHT_AIRLINE');
      return next('/');
    }

    if (to.path.startsWith('/profiles') && !isSuperadmin()) {
      toast.error('Forbidden - Required role: SUPERADMIN');
      return next('/');
    }

    if (to.path.startsWith('/profiles/') && to.params.id && !canAccessProfile(String(to.params.id))) {
      toast.error('Forbidden - Cannot access this profile');
      return next('/');
    }
  }

  next();
});

