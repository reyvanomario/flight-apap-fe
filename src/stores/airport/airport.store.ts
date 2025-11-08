import type { Airport } from '@/interfaces/airport.interface';
import { defineStore } from 'pinia'
import axios from "axios";
import { toast } from 'vue-sonner';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface';

const baseAirportUrl = import.meta.env.VITE_API_URL + '/airports';

export const useAirportStore = defineStore('airport', {
    state: () => ({
        airports: [] as Airport[],
        loading: false,
        error: null as null | string,
    }),
    actions: {
        async fetchAirports() {
            this.loading = true;
            this.error = null;

            try {
                const response = await axios.get<CommonResponseInterface<Airport[]>>(baseAirportUrl);
                this.airports = response.data.data;
                if (this.airports.length === 0) {
                    toast.warning('Data airport kosong')
                }
                else {
                    toast.success('Data airport berhasil dimuat')
                }
                return response.data.data;
            } catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error saat memuat airport: ${this.error}`);
            } finally {
                this.loading = false;
            }
        },

        async getAirportById(airportId: string) {
            this.loading = true;
            this.error = null;
            try {
                const response = await axios.get<CommonResponseInterface<Airport>>(`${baseAirportUrl}/${airportId}`);
                return response.data.data;
            } catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error saat memuat airport: ${this.error}`);
                return null;
            } finally {
                this.loading = false;
            }
        }

    }
})