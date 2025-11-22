// guards/auth.guard.ts di setiap FE service (vehicle, flight, dll)
import type { NavigationGuardNext, RouteLocationNormalized } from 'vue-router';
import { getLocalStorage } from '@/lib/auth';

export const authGuard = (
    to: RouteLocationNormalized,
    from: RouteLocationNormalized,
    next: NavigationGuardNext
) => {
    const token = getLocalStorage('token');

    if (!token) {
        // Redirect ke Auth FE login page dengan return URL (masukin url auth fe ke gitlab ci/cd)
        // const authLoginUrl = import.meta.env.VITE_AUTH_FE_URL + '/login';
        const authLoginUrl = 'http://localhost:5173/login';
        const returnUrl = encodeURIComponent(window.location.origin + to.fullPath);
        const redirectUrl = `${authLoginUrl}?redirect=${returnUrl}`;
        window.location.replace(redirectUrl);
        return;
    }

    // Token ada, lanjutkan navigasi
    next();
};