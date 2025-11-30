import { useAuthStore } from '@/stores/auth/auth.store';


export function navigateToService(serviceUrl: string, path: string = '') {
    const authStore = useAuthStore();

    if (!authStore.isAuthenticated) {
        const currentUrl = encodeURIComponent(`${serviceUrl}${path}`);
        const loginUrl = `${import.meta.env.VITE_AUTH_APP_URL}/login?redirect=${currentUrl}`;
        window.location.href = loginUrl;
        return;
    }

    authStore.navigateToService(serviceUrl, path);
}

export function hasValidAuth(): boolean {
    const authStore = useAuthStore();
    return authStore.isAuthenticated;
}

export function getAuthHeaders(): { Authorization: string } | null {
    const authStore = useAuthStore();
    if (!authStore.token) return null;

    return {
        Authorization: `Bearer ${authStore.token}`
    };
}