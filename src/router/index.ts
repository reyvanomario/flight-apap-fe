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
import { canAccessProfile, isSuperadmin, isAuthenticated, isFlightAirline, getCurrentUser, isAccomodationOwner, isRentalVendor, isTourPackageVendor, isCustomer } from '@/lib/rbac';
import { toast } from 'vue-sonner'
import { authGuard } from '@/guards/auth.guard'
import EndUserView from '@/views/profile/EndUserView.vue'
import DetailEndUserView from '@/views/profile/DetailEndUserView.vue'
import EditEndUserView from '@/views/profile/EditEndUserView.vue'
import CustomerView from '@/views/profile/CustomerView.vue'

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
    {
      path: '/profiles',
      name: 'profile',
      component: EndUserView,
      meta: { requiresAuth: true }
    },
    {
      path: '/profiles/:id',
      name: 'detail-profile',
      component: DetailEndUserView,
      meta: { requiresAuth: true }
    },
    {
      path: '/profiles/:id/edit',
      name: 'edit-profile',
      component: EditEndUserView,
      meta: { requiresAuth: true }
    },
    {
      path: '/profiles/customer',
      name: 'customer',
      component: CustomerView,
      meta: { requiresAuth: true }
    },
  ],
})

router.beforeEach((to, from, next) => {
  const auth = isAuthenticated();
  const currentUser = getCurrentUser();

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
    // base url blom tau siapa yg boleh akses
    // if (to.path == '/' && !isSuperadmin() && !isFlightAirline()) {
    //   toast.error('Forbidden - Required role: SUPERADMIN or FLIGHT_AIRLINE');
    //   return next('/');
    // }

    if (!isAuthenticated() && to.path !== "/login") {
      return next('/login');
    }

    

    // rbac bagian profile

    if (to.path === '/profiles' && !isSuperadmin()) {
      toast.error('You are not authorized to view this page - Required role: SUPERADMIN');
      return next('/');
    }

    if (to.path === '/profiles/customer' &&
      !(
        isSuperadmin() ||
        isFlightAirline() ||
        isAccomodationOwner() ||
        isRentalVendor() ||
        isTourPackageVendor()
      )
    ) {
      toast.error("Forbidden - You don't have access to customer list");
      return next('/');
    }

    if (to.path === '/profiles/customer' && !isSuperadmin() && !isFlightAirline() && !isAccomodationOwner() && !isRentalVendor() && !isTourPackageVendor()) {
      toast.error('Forbidden - Required role: SUPERADMIN or FLIGHT_AIRLINE or ACCOMODATION_OWNER or RENTAL_VENDOR or TOUR_PACKAGE_VENDOR');
      return next('/');
    }

    if (to.path.startsWith('/profiles/') && to.params.id) {
      const profileId = String(to.params.id);

      // superadmin punya full access
      if (isSuperadmin()) return next();

      // user biasa hanya boleh akses profil dirinya
      if (currentUser && currentUser.id === profileId) {
        return next();
      }

      toast.error("Forbidden - You are not authorized to access this profile");
      return next('/');
    }

    // rbac bagian airplane
    if (to.path.startsWith('/airplanes') && !isSuperadmin() && !isFlightAirline()) {
      toast.error('Forbidden - Required role: SUPERADMIN or FLIGHT_AIRLINE');
      return next('/');
    }

    // rbac bagian flight
    
    if (to.path === '/flights' && !isSuperadmin() && !isFlightAirline() && !isCustomer()) {
      toast.error('Forbidden - Required role: SUPERADMIN or FLIGHT_AIRLINE or CUSTOMER');
      return next('/');
    }

    if (to.path === '/flights/create') {
      if (!isSuperadmin() && !isFlightAirline()) {
        toast.error("Forbidden - Only SUPERADMIN or FLIGHT_AIRLINE can create flights");
        return next('/');
      }
    }

    if (to.path.startsWith('/flights/') && to.path.endsWith('/edit')) {
      if (!isSuperadmin() && !isFlightAirline()) {
        toast.error("Forbidden - Only SUPERADMIN or FLIGHT_AIRLINE can edit flights");
        return next('/');
      }
    }

    if (to.path.startsWith('/flights/') && !to.path.endsWith('/edit') && !to.path.endsWith('/create')) {
      if (!isSuperadmin() && !isFlightAirline() && !isCustomer()) {
        toast.error("Forbidden - Required role: SUPERADMIN, FLIGHT_AIRLINE, or CUSTOMER");
        return next('/');
      }
    }

    // rbac bagian booking
    if (to.path === '/bookings' && !isSuperadmin() && !isFlightAirline() && !isCustomer()) {
      toast.error('Forbidden - Required role: SUPERADMIN or FLIGHT_AIRLINE or CUSTOMER');
      return next('/');
    }

    if (to.path.startsWith('/bookings/create')) {
      if (!isCustomer() && !isSuperadmin()) {
        toast.error("Forbidden - Only CUSTOMER or SUPERADMIN can book flights");
        return next('/');
      }
    }

    if (to.path.startsWith('/bookings/') && to.path.endsWith('/edit') ) {
      if (!isCustomer() && !isSuperadmin()) {
        toast.error("Forbidden - Only CUSTOMER or SUPERADMIN can edit bookings");
        return next('/');
      }
    }

    if (to.path.startsWith('/bookings/') && !to.path.endsWith('/edit') && !to.path.endsWith('/create')) {
      if (!isCustomer() && !isSuperadmin()) {
        toast.error("Forbidden - Only CUSTOMER or SUPERADMIN view booking details");
        return next('/');
      }
    }

    // if (to.path.startsWith('/profiles/') && to.params.id && !canAccessProfile(String(to.params.id))) {
    //   toast.error('Forbidden - Cannot access this profile');
    //   return next('/');
    // }
  }

  next();
});

export default router

