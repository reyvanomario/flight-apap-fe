import type { Flight, FlightRequest, ClassFlightRequest, UpdateFlightRequest } from '@/interfaces/flight.interface';
import { defineStore } from 'pinia'
import axios from "axios";
import { toast } from 'vue-sonner';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface';
import { useRouter } from 'vue-router';
import { getAuthToken, handleAuthError } from '@/lib/auth';

const baseFlightUrl = import.meta.env.VITE_API_URL + '/flights';

export const useFlightStore = defineStore('flight', {
    state: () => ({
        flights: [] as Flight[],
        loading: false,
        error: null as null | string,
    }),
    actions: {
        async fetchFlights() {
            this.loading = true;
            this.error = null;
            const router = useRouter();
            const token = getAuthToken();

            try {
                const response = await axios.get<CommonResponseInterface<Flight[]>>(baseFlightUrl, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                this.flights = response.data.data;
                // if (this.flights.length === 0) {
                //     toast.warning('Data flight kosong')
                // }
                // else {
                //     toast.success('Data flight berhasil dimuat')
                // }
                return response.data.data;
            } catch (error) {
                if (axios.isAxiosError(error) && error.response) {
                    await handleAuthError(error.response.status, router);
                }
                
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error saat memuat flight: ${this.error}`);
            } finally {
                this.loading = false;
            }
        },

        async getFlightById(flightId: string) {
            this.loading = true;
            this.error = null;
            const router = useRouter();
            const token = getAuthToken();

            try {
                const response = await axios.get<CommonResponseInterface<Flight>>(`${baseFlightUrl}/${flightId}`, {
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
                toast.error(`Error saat memuat flight: ${this.error}`);
                return null;
            } finally {
                this.loading = false;
            }
        },

        async createFlight(flightData: FlightRequest) {
            this.loading = true;
            this.error = null;
            const router = useRouter();
            const token = getAuthToken();

            try {
                console.log('🚀 Sending to backend:', flightData)
                const response = await axios.post<CommonResponseInterface<Flight>>(`${baseFlightUrl}/create`, flightData, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                console.log('Backend response:', response.data)
                if (response.status === 201) {
                    this.flights.push(response.data.data);
                    toast.success('Flight berhasil dibuat')
                    return response.data.data;
                }
                
                else if (response.status === 400) {
                    toast.warning('Gagal membuat flight: Data tidak valid atau ada kesalahan pada permintaan.')
                }
            }
            catch (error) {
                if (axios.isAxiosError(error) && error.response) {
                    await handleAuthError(error.response.status, router);
                }

                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error saat membuat flight: ${this.error}`);
            } finally {
                this.loading = false;
            }
        },

        async updateFlight(flightData: UpdateFlightRequest) {
            this.loading = true;
            this.error = null;
            const router = useRouter();
            const token = getAuthToken();

            try {
                const response = await axios.put<CommonResponseInterface<Flight>>(`${baseFlightUrl}/${flightData.id}/update`, flightData, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                if (response.status === 200) {
                    toast.success('Flight berhasil diperbarui')
                    return response.data.data;
                }
                else if (response.status === 400) {
                    toast.warning('Gagal memperbarui flight: Data tidak valid atau ada kesalahan pada permintaan.')
                }
                else if (response.status === 404) {
                    toast.warning('Flight tidak ditemukan: Data flight yang akan diperbarui tidak ditemukan.')
                }
            } catch (error) {
                if (axios.isAxiosError(error) && error.response) {
                    await handleAuthError(error.response.status, router);
                }

                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error saat memperbarui flight: ${this.error}`);

            } finally {
                this.loading = false;
            }
        },
        async deleteFlight(flightId: string) {
            this.loading = true;
            this.error = null;
            const router = useRouter();
            const token = getAuthToken();

            try {
                const response = await axios.delete<CommonResponseInterface<Flight>>(`${baseFlightUrl}/${flightId}/delete`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                if (response.status === 200) {
                    await this.fetchFlights();
                    toast.success('Flight berhasil dihapus: Data flight telah berhasil dihapus.');
                    return true;
                }
                else if (response.status === 404) {
                    toast.warning('Flight tidak ditemukan: Data flight yang akan dihapus tidak ditemukan.');
                }
            } catch (error) {
                if (axios.isAxiosError(error) && error.response) {
                    await handleAuthError(error.response.status, router);
                }

                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error saat menghapus flight: ${this.error}`);
            } finally {
                this.loading = false;
            }
        },
        async searchFlights(params: {
            origin?: string;
            destination?: string;
            airline?: string;
            status?: string | number;
            activeStatus?: string;
            flightNumber?: string;
        }) {
            this.loading = true;
            this.error = null;
            const router = useRouter();
            const token = getAuthToken();

            try {
                const queryParams = new URLSearchParams();

                if (params.origin) queryParams.append('origin', params.origin);
                if (params.destination) queryParams.append('destination', params.destination);
                if (params.airline) queryParams.append('airline', params.airline);
                if (params.status && params.status !== 'all') queryParams.append('status', params.status.toString());
                if (params.activeStatus) queryParams.append('activeStatus', params.activeStatus);
                if (params.flightNumber) queryParams.append('flightNumber', params.flightNumber);

                const url = `${baseFlightUrl}?${queryParams.toString()}`;
                const response = await axios.get<CommonResponseInterface<Flight[]>>(url, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                this.flights = response.data.data;
                if (this.flights.length === 0) {
                    toast.warning('Tidak ada flight yang sesuai dengan pencarian');
                } else {
                    toast.success(`Ditemukan ${this.flights.length} flight`);
                }
                return response.data.data;
            } catch (error) {
                if (axios.isAxiosError(error) && error.response) {
                    await handleAuthError(error.response.status, router);
                }

                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error saat mencari flight: ${this.error}`);
            } finally {
                this.loading = false;
            }
        },
        async fetchFlightReminder(interval: number, customerId?: string) {
            this.loading = true;
            this.error = null;
            const router = useRouter();
            const token = getAuthToken();

            try {
                const params: any = { interval };
                if (customerId) {
                    params.customerId = customerId;
                }

                const response = await axios.get<CommonResponseInterface<Flight[]>>(`${baseFlightUrl}/reminder`, {
                    params,
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                this.flights = response.data.data;
                if (this.flights.length === 0) {
                    toast.warning('No upcoming flights found.');
                } else {
                    toast.success(`Found ${this.flights.length} upcoming flights`);
                }
                return response.data.data;
            } catch (error) {
                if (axios.isAxiosError(error) && error.response) {
                    await handleAuthError(error.response.status, router);
                }

                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error fetching flight reminders: ${this.error}`);
            } finally {
                this.loading = false;
            }
        },
    }
})