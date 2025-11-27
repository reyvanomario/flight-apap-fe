import type { Passenger } from '@/interfaces/passenger.interface';
import { defineStore } from 'pinia'
import axios from "axios";
import { toast } from 'vue-sonner';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface';
import type { UUIDTypes } from 'uuid';
import { useRouter } from 'vue-router';
import { getAuthToken, handleAuthError } from '@/lib/auth';

const basePassengerUrl = import.meta.env.VITE_API_URL + '/passengers';

export const usePassengerStore = defineStore('passenger', {
    state: () => ({
        passengers: [] as Passenger[],
        loading: false,
        error: null as null | string,
    }),
    actions: {
        async fetchPassengers() {
            this.loading = true;
            this.error = null;
            const router = useRouter();
            const token = getAuthToken();

            try {
                const response = await axios.get<CommonResponseInterface<Passenger[]>>(basePassengerUrl, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                this.passengers = response.data.data;
                if (this.passengers.length === 0) {
                    toast.warning('Data passenger kosong')
                }
                // else {
                //     toast.success('Data passenger berhasil dimuat')
                // }
                return response.data.data;
            } catch (error) {
                if (axios.isAxiosError(error) && error.response) {
                    await handleAuthError(error.response.status, router);
                }
                
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error saat memuat passenger: ${this.error}`);
            } finally {
                this.loading = false;
            }
        },

        async getPassengerById(passengerId: UUIDTypes) {
            this.loading = true;
            this.error = null;
            const router = useRouter();
            const token = getAuthToken();
            
            try {
                const response = await axios.get<CommonResponseInterface<Passenger>>(`${basePassengerUrl}/${passengerId}`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                return response.data.data;
            } catch (error) {
                if (axios.isAxiosError(error) && error.response) {
                    await handleAuthError(error.response.status, router);
                }

                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error saat memuat passenger: ${this.error}`);
                return null;
            } finally {
                this.loading = false;
            }
        }

    }
})