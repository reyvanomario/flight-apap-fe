// stores/auth/auth.store.ts (AUTH SERVICE)
import type { LoginRequest } from "@/interfaces/auth.interface";
import type { CommonResponseInterface } from "@/interfaces/common.response.interface";
import type { CurrentUser } from "@/interfaces/profile.interface";
import { defineStore } from "pinia";
import axios from 'axios';
import { toast } from "vue-sonner";

import {
    setLocalStorage,
    clearLocalStorage,
    getAuthToken,
    getCurrentUser,
    setAuthToken,
    setUserData
} from '@/lib/auth';

const basePostUrl = import.meta.env.VITE_API_URL + '/auth';

export const useAuthStore = defineStore('auth', {
    state: () => ({
        user: null as CurrentUser | null,
        token: getAuthToken() as string | null,
        loading: false,
        error: null as string | null,
        initialized: false,
    }),

    getters: {
        isAuthenticated: (state) => !!state.token && !!state.user,
        authDataForSharing: (state) => ({
            token: state.token,
            user: state.user
        })
    },

    actions: {
        async initialize() {
            if (this.initialized) return;

            const urlParams = new URLSearchParams(window.location.search);
            const tokenFromUrl = urlParams.get('token');
            const userFromUrl = urlParams.get('user');

            if (tokenFromUrl && userFromUrl) {
                try {
                    this.token = decodeURIComponent(tokenFromUrl);
                    this.user = JSON.parse(decodeURIComponent(userFromUrl));

                    setAuthToken(this.token);
                    if (this.user) {
                        setUserData(this.user);
                    }

                    this.cleanUrlParameters();
                    console.log('✅ Auth initialized from URL parameters');
                } catch (error) {
                    console.error('❌ Failed to parse auth data from URL:', error);
                    this.token = getAuthToken();
                    this.user = getCurrentUser();
                }
            } else {
                this.token = getAuthToken();
                this.user = getCurrentUser();
            }

            this.initialized = true;
        },

        cleanUrlParameters() {
            const cleanUrl = window.location.pathname + window.location.hash;
            window.history.replaceState({}, '', cleanUrl);
        },

        async login(payload: LoginRequest, redirectUrl?: string) {
            try {
                this.loading = true;
                this.error = null;

                const response = await axios.post<
                    CommonResponseInterface<{ token: string } & CurrentUser>
                >(`${basePostUrl}/login`, payload);

                const respData = response.data.data;

                this.token = respData.token;
                const { token, ...userFields } = respData;
                this.user = userFields as CurrentUser;

                toast.success(response.data.message || 'Login successful');
                this.error = null;

                setAuthToken(this.token);
                setUserData(this.user);

                this.initialized = true;

                // Handle redirect setelah login
                await this.handlePostLoginRedirect(redirectUrl);

            } catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error';
                console.log("error ", this.error)
                toast.error('Invalid credentials or user not found.');
            } finally {
                this.loading = false;
            }
        },

        async handlePostLoginRedirect(redirectUrl?: string) {
            // Jika ada redirectUrl dari parameter, gunakan itu
            if (redirectUrl) {
                this.redirectToService(redirectUrl);
                return;
            }

            // Jika tidak ada, cek URL search parameters
            const urlParams = new URLSearchParams(window.location.search);
            const redirectFromUrl = urlParams.get('redirect');

            if (redirectFromUrl && typeof redirectFromUrl === 'string') {
                try {
                    const decodedUrl = decodeURIComponent(redirectFromUrl);
                    this.redirectToService(decodedUrl);
                } catch (error) {
                    console.error('Invalid redirect URL:', error);
                    this.redirectToDashboard();
                }
            } else {
                this.redirectToDashboard();
            }
        },

        redirectToService(targetUrl: string) {
            if (!this.token || !this.user) {
                console.error('No auth data available for redirect');
                this.redirectToDashboard();
                return;
            }

            try {
                const url = new URL(targetUrl);

                url.searchParams.set('token', encodeURIComponent(this.token));
                url.searchParams.set('user', encodeURIComponent(JSON.stringify(this.user)));
                url.searchParams.set('source', 'auth_service');
                url.searchParams.set('timestamp', Date.now().toString());

                console.log('🔄 Redirecting to service:', targetUrl);
                window.location.href = url.toString();

            } catch (error) {
                console.error('Invalid target URL:', error);
                this.redirectToDashboard();
            }
        },

        redirectToDashboard() {
            window.location.href = '/';
        },

        navigateToService(serviceUrl: string, path: string = '') {
            if (!this.isAuthenticated) {
                toast.error('Please login first');
                return;
            }

            const fullUrl = `${serviceUrl}${path}`;
            this.redirectToService(fullUrl);
        },

        async logout() {
            try {
                this.loading = true;

                clearLocalStorage();
                this.user = null;
                this.token = null;
                this.initialized = false;

                toast.success('Logout successful');

                // Redirect ke auth service login
                window.location.href = '/login';

            } catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error during logout: ${this.error}`);
            } finally {
                this.loading = false;
            }
        }
    }
})