import type { Airline, AirlineRequest } from '@/interfaces/airline.interface';
import { defineStore } from 'pinia'
import axios from "axios";
import { toast } from 'vue-sonner';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface';
import { handleAuthError, getAuthToken } from '@/lib/auth';
import { useRouter } from 'vue-router';

const baseAirlineUrl = import.meta.env.VITE_API_URL + '/airline';

export const useAirlineStore = defineStore('airline', {
    state: () => ({
        airlines: [] as Airline[],
        loading: false,
        error: null as null | string,
    }),
    actions: {
        async fetchAirlines() {
            this.loading = true;
            this.error = null;
            const router = useRouter();
            const token = getAuthToken();

            try {
                const response = await axios.get<CommonResponseInterface<Airline[]>>(baseAirlineUrl, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                this.airlines = response.data.data;
                if (this.airlines.length === 0) {
                    toast.warning('Data airline kosong')
                }
                // else {
                //     toast.success('Data airline berhasil dimuat')
                // }
                return response.data.data;
            } catch (error) {
                if (axios.isAxiosError(error) && error.response) {
                    await handleAuthError(error.response.status, router);
                }

                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error saat memuat profil: ${this.error}`);
            } finally {
                this.loading = false;
            }
        },

        async getAirlineById(airlineId: string) {
            this.loading = true;
            this.error = null;
            try {
                const response = await axios.get<CommonResponseInterface<Airline>>(`${baseAirlineUrl}/${airlineId}`);
                return response.data.data;
            } catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error saat memuat airline: ${this.error}`);
                return null;
            } finally {
                this.loading = false;
            }
        }

    }
})