import type { Booking, BookingRequest } from '@/interfaces/booking.interface';
import { defineStore } from 'pinia'
import axios from "axios";
import { toast } from 'vue-sonner';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface';
import { useRouter } from 'vue-router';
import { getAuthToken, handleAuthError } from '@/lib/auth';
import type { ErrorResponse, ValidationError } from '@/interfaces/error.interface';

const baseBookingUrl = import.meta.env.VITE_API_URL + '/bookings';
const baseStatisticsUrl = import.meta.env.VITE_API_URL + '/booking-statistic';

export const useBookingStore = defineStore('booking', {
    state: () => ({
        bookings: [] as Booking[],
        statistics: null as any,
        loading: false,
        error: null as null | string,
        validationErrors: {} as Record<string, string>
    }),
    getters: {
        getValidationError: (state) => (fieldName: string) => {
            return state.validationErrors[fieldName] || '';
        },
        hasValidationErrors: (state) => {
            return Object.keys(state.validationErrors).length > 0;
        }
    },
    actions: {
        clearValidationErrors() {
            this.validationErrors = {};
        },
        async fetchBookings() {
            this.loading = true;
            this.error = null;
            const router = useRouter();
            const token = getAuthToken();

            try {
                const response = await axios.get<CommonResponseInterface<Booking[]>>(baseBookingUrl, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                this.bookings = response.data.data;
                // if (this.bookings.length === 0) {
                //     toast.warning('Data booking kosong')
                // }
                // else {
                //     toast.success('Data booking berhasil dimuat')
                // }
                return response.data.data;
            } catch (error) {
                if (axios.isAxiosError(error) && error.response) {
                    await handleAuthError(error.response.status, router);
                }
                
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error saat memuat booking: ${this.error}`);
            } finally {
                this.loading = false;
            }
        },

        async getBookingById(bookingId: string) {
            this.loading = true;
            this.error = null;
            const router = useRouter();
            const token = getAuthToken();

            try {
                const response = await axios.get<CommonResponseInterface<Booking>>(`${baseBookingUrl}/${bookingId}`, {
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
                toast.error(`Error saat memuat booking: ${this.error}`);
                return null;
            } finally {
                this.loading = false;
            }
        },

        async createBooking(bookingData: BookingRequest) {
            this.loading = true;
            this.error = null;
            this.clearValidationErrors();
            const router = useRouter();
            const token = getAuthToken();

            try {
                const response = await axios.post<CommonResponseInterface<Booking>>(`${baseBookingUrl}/create`, bookingData, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                if (response.status === 201) {
                    this.bookings.push(response.data.data);
                    toast.success('Booking created successfully')
                    return response.data.data;
                }
                else if (response.status === 400) {
                    toast.warning('Gagal membuat booking: Data tidak valid atau ada kesalahan pada permintaan.')
                }
            }
            catch (error) {
                if (axios.isAxiosError(error) && error.response) {
                    await handleAuthError(error.response.status, router);

                    if (error.response.status === 400) {
                        const errorData = error.response.data as ErrorResponse;

                        this.validationErrors = {};

                        // Extract validation errors from backend response
                        if (errorData.errors && Array.isArray(errorData.errors)) {
                            errorData.errors.forEach((err: ValidationError) => {
                                if (err.field) {
                                    this.validationErrors[err.field] = err.message;
                                }
                            });

                            if (errorData.message) {
                                toast.error(`Validation Error: ${errorData.message}`);
                            } else {
                                toast.error('Please check the form for errors');
                            }

                        } else if (errorData.message) {
                            this.error = errorData.message;
                            toast.error(`Error: ${errorData.message}`);
                        } else if (errorData.error) {
                            this.error = errorData.error;
                            toast.error(`Error: ${errorData.error}`);
                        }

                        return null;

                    } else if (error.response.status === 401 || error.response.status === 403) {
                        return null;
                    } else {
                        this.error = (error.response.data as ErrorResponse).message || 'Unknown server error';
                        toast.error(`Server Error: ${this.error}`);
                    }
                } else {
                    this.error = error instanceof Error ? error.message : 'Unknown error';
                    toast.error(`Error: ${this.error}`);
                }

                return null;
            } finally {
                this.loading = false;
            }
        },
        async createRoundTripBooking(roundTripData: {
            departure: BookingRequest;
            returnBooking: BookingRequest;
            contactEmail: string;
            contactPhone: string;
        }) {
            this.loading = true;
            this.error = null;
            this.clearValidationErrors();
            const router = useRouter();
            const token = getAuthToken();

            try {
                console.log("=== CREATE ROUND TRIP BOOKING ===");
                console.log("API URL:", `${baseBookingUrl}/create-round-trip`);
                console.log("Request data:", JSON.stringify(roundTripData, null, 2));

                const response = await axios.post<CommonResponseInterface<Booking[]>>(
                    `${baseBookingUrl}/create-round-trip`,
                    roundTripData
                    , {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );
                

                console.log("Response status:", response.status);
                console.log("Response data:", response.data);

                if (response.status === 201) {
                    this.bookings.push(...response.data.data);
                    toast.success('Round trip booking created successfully');
                    return response.data.data;
                } else if (response.status === 400) {
                    toast.warning('Gagal membuat booking round trip: Data tidak valid');
                }
            } catch (error) {
                if (axios.isAxiosError(error) && error.response) {
                    await handleAuthError(error.response.status, router);

                    if (error.response.status === 400) {
                        const errorData = error.response.data as ErrorResponse;

                        this.validationErrors = {};

                        // Extract validation errors from backend response
                        if (errorData.errors && Array.isArray(errorData.errors)) {
                            errorData.errors.forEach((err: ValidationError) => {
                                if (err.field) {
                                    this.validationErrors[err.field] = err.message;
                                }
                            });

                            if (errorData.message) {
                                toast.error(`Validation Error: ${errorData.message}`);
                            } else {
                                toast.error('Please check the form for errors');
                            }

                        } else if (errorData.message) {
                            this.error = errorData.message;
                            toast.error(`Error: ${errorData.message}`);
                        } else if (errorData.error) {
                            this.error = errorData.error;
                            toast.error(`Error: ${errorData.error}`);
                        }

                        return null;

                    } else if (error.response.status === 401 || error.response.status === 403) {
                        return null;
                    } else {
                        this.error = (error.response.data as ErrorResponse).message || 'Unknown server error';
                        toast.error(`Server Error: ${this.error}`);
                    }
                } else {
                    this.error = error instanceof Error ? error.message : 'Unknown error';
                    toast.error(`Error: ${this.error}`);
                }

                return null;
            } finally {
                this.loading = false;
            }
        },

        async updateBooking(bookingData: BookingRequest) {
            this.loading = true;
            this.error = null;
            this.clearValidationErrors();
            const router = useRouter();
            const token = getAuthToken();

            try {
                const response = await axios.put<CommonResponseInterface<Booking>>(`${baseBookingUrl}/${bookingData.id}/update`, bookingData, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                if (response.status === 200) {
                    toast.success('Booking updated successfully')
                    return response.data.data;
                }
                else if (response.status === 400) {
                    toast.warning('Gagal memperbarui booking: Data tidak valid atau ada kesalahan pada permintaan.')
                }
                else if (response.status === 404) {
                    toast.warning('Booking tidak ditemukan: Data booking yang akan diperbarui tidak ditemukan.')
                }
            } catch (error) {
                if (axios.isAxiosError(error) && error.response) {
                    await handleAuthError(error.response.status, router);

                    if (error.response.status === 400) {
                        const errorData = error.response.data as ErrorResponse;

                        this.validationErrors = {};

                        // Extract validation errors from backend response
                        if (errorData.errors && Array.isArray(errorData.errors)) {
                            errorData.errors.forEach((err: ValidationError) => {
                                if (err.field) {
                                    this.validationErrors[err.field] = err.message;
                                }
                            });

                            if (errorData.message) {
                                toast.error(`Validation Error: ${errorData.message}`);
                            } else {
                                toast.error('Please check the form for errors');
                            }

                        } else if (errorData.message) {
                            this.error = errorData.message;
                            toast.error(`Error: ${errorData.message}`);
                        } else if (errorData.error) {
                            this.error = errorData.error;
                            toast.error(`Error: ${errorData.error}`);
                        }

                        return null;

                    } else if (error.response.status === 401 || error.response.status === 403) {
                        return null;
                    } else {
                        this.error = (error.response.data as ErrorResponse).message || 'Unknown server error';
                        toast.error(`Server Error: ${this.error}`);
                    }
                } else {
                    this.error = error instanceof Error ? error.message : 'Unknown error';
                    toast.error(`Error: ${this.error}`);
                }

                return null;

            } finally {
                this.loading = false;
            }
        },
        async deleteBooking(bookingId: string) {
            this.loading = true;
            this.error = null;
            this.clearValidationErrors();
            const router = useRouter();
            const token = getAuthToken();

            try {
                const response = await axios.delete<CommonResponseInterface<Booking>>(`${baseBookingUrl}/${bookingId}/delete`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                if (response.status === 200) {
                    await this.fetchBookings();
                    toast.success('Booking cancelled successfully.');
                    return true;
                }
                else if (response.status === 404) {
                    toast.warning('Booking tidak ditemukan: Data booking yang akan dihapus tidak ditemukan.');
                }
            } catch (error) {
                if (axios.isAxiosError(error) && error.response) {
                    await handleAuthError(error.response.status, router);

                    if (error.response.status === 400) {
                        const errorData = error.response.data as ErrorResponse;

                        this.validationErrors = {};

                        // Extract validation errors from backend response
                        if (errorData.errors && Array.isArray(errorData.errors)) {
                            errorData.errors.forEach((err: ValidationError) => {
                                if (err.field) {
                                    this.validationErrors[err.field] = err.message;
                                }
                            });

                            if (errorData.message) {
                                toast.error(`Validation Error: ${errorData.message}`);
                            } else {
                                toast.error('Please check the form for errors');
                            }

                        } else if (errorData.message) {
                            this.error = errorData.message;
                            toast.error(`Error: ${errorData.message}`);
                        } else if (errorData.error) {
                            this.error = errorData.error;
                            toast.error(`Error: ${errorData.error}`);
                        }

                        return null;

                    } else if (error.response.status === 401 || error.response.status === 403) {
                        return null;
                    } else {
                        this.error = (error.response.data as ErrorResponse).message || 'Unknown server error';
                        toast.error(`Server Error: ${this.error}`);
                    }
                } else {
                    this.error = error instanceof Error ? error.message : 'Unknown error';
                    toast.error(`Error: ${this.error}`);
                }

                return null;
            } finally {
                this.loading = false;
            }
        },
        async searchBookings(params: {
            flightNumber?: string
            status?: number | string
            contactEmail?: string
            activeStatus?: string
            searchQuery?: string
        }) {
            this.loading = true;
            this.error = null;
            const router = useRouter();
            const token = getAuthToken();

            try {
                const queryParams = new URLSearchParams();

                if (params.flightNumber) queryParams.append('flightNumber', params.flightNumber);
                if (params.status && params.status !== '') queryParams.append('status', params.status.toString());
                if (params.contactEmail) queryParams.append('contactEmail', params.contactEmail);
                if (params.activeStatus) queryParams.append('activeStatus', params.activeStatus);
                if (params.searchQuery) queryParams.append('searchQuery', params.searchQuery);
                
                

                const url = `${baseBookingUrl}?${queryParams.toString()}`;
                const response = await axios.get<CommonResponseInterface<Booking[]>>(url, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                this.bookings = response.data.data;
                if (this.bookings.length === 0) {
                    toast.warning('Tidak ada booking yang sesuai dengan pencarian');
                } else {
                    toast.success(`Ditemukan ${this.bookings.length} flight`);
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
        async fetchBookingStatistics(filters: { month?: string; year?: string; status?: string }) {
            this.loading = true;
            this.error = null;
            const router = useRouter();
            const token = getAuthToken();

            try {
                const params: any = {}

                if (filters.month) params.month = parseInt(filters.month)
                if (filters.year) params.year = parseInt(filters.year)
                if (filters.status && filters.status !== 'all') {
                    params.status = parseInt(filters.status)
                }

                const response = await axios.get<CommonResponseInterface<any>>(baseStatisticsUrl, {
                    params,
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                this.statistics = response.data.data;
                return response.data.data;
            } catch (error) {
                if (axios.isAxiosError(error) && error.response) {
                    await handleAuthError(error.response.status, router);
                }

                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error saat memuat statistik booking: ${this.error}`);
            } finally {
                this.loading = false;
            }
        },

        async fetchBookingChartData(filters: { month?: string; year?: string; status?: string }) {
            this.loading = true;
            this.error = null;
            const router = useRouter();
            const token = getAuthToken();

            try {
                const params: any = {}

                if (filters.month) params.month = parseInt(filters.month)
                if (filters.year) params.year = parseInt(filters.year)
                if (filters.status && filters.status !== 'all') {
                    params.status = parseInt(filters.status)
                }

                const response = await axios.get<CommonResponseInterface<any>>(`${baseStatisticsUrl}/chart`, {
                    params,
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
                toast.error(`Error saat memuat data chart booking: ${this.error}`);
            } finally {
                this.loading = false;
            }
        },
    }
})