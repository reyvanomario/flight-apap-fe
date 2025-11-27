import type { Airplane, AirplaneRequest } from '@/interfaces/airplane.interface';
import { defineStore } from 'pinia'
import axios from "axios";
import { toast } from 'vue-sonner';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface';
import { useRouter } from 'vue-router';
import { getAuthToken, handleAuthError } from '@/lib/auth';

const baseAirplaneUrl = import.meta.env.VITE_API_URL + '/airplanes';

export const useAirplaneStore = defineStore('airplane', {
    state: () => ({
        airplanes: [] as Airplane[],
        loading: false,
        error: null as null | string,
    }),
    actions: {
        async fetchAirplanes() {
            this.loading = true;
            this.error = null;
            const router = useRouter();
            const token = getAuthToken();

            try {
                const response = await axios.get<CommonResponseInterface<Airplane[]>>(baseAirplaneUrl, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                this.airplanes = response.data.data;
                if (this.airplanes.length === 0) {
                    toast.warning('Data airplane kosong')
                }
                // else {
                //     toast.success('Data airplane berhasil dimuat')
                // }
                return response.data.data;
            } catch (error) {
                if (axios.isAxiosError(error) && error.response) {
                    await handleAuthError(error.response.status, router);
                }
                
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error saat memuat airplane: ${this.error}`);
            } finally {
                this.loading = false;
            }
        },

        async getAirplaneById(airplaneId: string) {
            this.loading = true;
            this.error = null;
            const router = useRouter();
            const token = getAuthToken();

            try {
                const response = await axios.get<CommonResponseInterface<Airplane>>(`${baseAirplaneUrl}/${airplaneId}`, {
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
                toast.error(`Error saat memuat airplane: ${this.error}`);

            } finally {
                this.loading = false;
            }
        },

        async createAirplane(airplaneData: AirplaneRequest) {
            this.loading = true;
            this.error = null;
            const router = useRouter();
            const token = getAuthToken();

            try {
                const response = await axios.post<CommonResponseInterface<Airplane>>(`${baseAirplaneUrl}/create`, airplaneData, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                if (response.status === 201) {
                    this.airplanes.push(response.data.data);
                    toast.success('Airplane berhasil dibuat')
                    return response.data.data;
                }
                else if (response.status === 400) {
                    toast.warning('Gagal membuat airplane: Data tidak valid atau ada kesalahan pada permintaan.')
                }
            }
            catch (error) {
                if (axios.isAxiosError(error) && error.response) {
                    await handleAuthError(error.response.status, router);
                }

                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error saat membuat airplane: ${this.error}`);
            } finally {
                this.loading = false;
            }
        },

        async updateAirplane(airplaneData: AirplaneRequest) {
            this.loading = true;
            this.error = null;
            const router = useRouter();
            const token = getAuthToken();

            try {
                const response = await axios.put<CommonResponseInterface<Airplane>>(`${baseAirplaneUrl}/${airplaneData.id}/update`, airplaneData, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                if (response.status === 200) {
                    toast.success('Airplane berhasil diperbarui')
                    return response.data.data;
                }
                else if (response.status === 400) {
                    toast.warning('Gagal memperbarui airplane: Data tidak valid atau ada kesalahan pada permintaan.')
                }
                else if (response.status === 404) {
                    toast.warning('Airplane tidak ditemukan: Data airplane yang akan diperbarui tidak ditemukan.')
                }
            } catch (error) {
                if (axios.isAxiosError(error) && error.response) {
                    await handleAuthError(error.response.status, router);
                }

                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error saat memperbarui airplane: ${this.error}`);

            } finally {
                this.loading = false;
            }
        },
        async deleteAirplane(airplaneId: string) {
            this.loading = true;
            this.error = null;
            const router = useRouter();
            const token = getAuthToken();

            try {
                const response = await axios.delete<CommonResponseInterface<Airplane>>(`${baseAirplaneUrl}/${airplaneId}/delete`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                if (response.status === 200) {
                    await this.fetchAirplanes();
                    toast.success('Airplane berhasil dihapus: Data airplane telah berhasil dihapus.');
                    return true;
                }
                else if (response.status === 404) {
                    toast.warning('Airplane tidak ditemukan: Data airplane yang akan dihapus tidak ditemukan.');
                }
            } catch (error) {
                if (axios.isAxiosError(error) && error.response) {
                    await handleAuthError(error.response.status, router);
                }

                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error saat menghapus airplane: ${this.error}`);
            } finally {
                this.loading = false;
            }
        },
        async restoreAirplane(airplaneId: string) {
            this.loading = true;
            this.error = null;
            const router = useRouter();
            const token = getAuthToken();

            try {
                const response = await axios.post<CommonResponseInterface<Airplane>>(`${baseAirplaneUrl}/${airplaneId}/restore`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                if (response.status === 200) {
                    await this.fetchAirplanes();
                    toast.success('Airplane berhasil direstore: Data airplane telah berhasil direstore.');
                    return true;
                }
                else if (response.status === 404) {
                    toast.warning('Airplane tidak ditemukan: Data airplane yang akan direstore tidak ditemukan.');
                }
            } catch (error) {
                if (axios.isAxiosError(error) && error.response) {
                    await handleAuthError(error.response.status, router);
                }

                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error saat restore airplane: ${this.error}`);
            } finally {
                this.loading = false;
            }
        },
        async searchAirplane(params: {
            query?: string;
            status?: string; // 0 = active, 1 = inactive
            airline?: string;
            model?: string;
            manufactureYear?: number;
        }) {
            this.loading = true;
            this.error = null;
            const router = useRouter();
            const token = getAuthToken();

            try {
                const queryParams = new URLSearchParams();

                if (params.query) queryParams.append('query', params.query);
                if (params.status) queryParams.append('status', params.status);
                if (params.airline) queryParams.append('airline', params.airline);
                if (params.model) queryParams.append('model', params.model);
                if (params.manufactureYear) queryParams.append('manufactureYear', params.manufactureYear.toString());

                const url = `${baseAirplaneUrl}?${queryParams.toString()}`;
                const response = await axios.get<CommonResponseInterface<Airplane[]>>(url, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                this.airplanes = response.data.data;
                if (this.airplanes.length === 0) {
                    toast.warning('No airplanes found matching your criteria');
                } else {
                    toast.success(`Found ${this.airplanes.length} airplanes`);
                }
                return response.data.data;
            } catch (error) {
                if (axios.isAxiosError(error) && error.response) {
                    await handleAuthError(error.response.status, router);
                }
                
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error searching airplanes: ${this.error}`);
            } finally {
                this.loading = false;
            }
        }
        
    }
})