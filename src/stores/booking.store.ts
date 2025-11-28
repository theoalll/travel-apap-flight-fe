import type { BookingResponseDTO, BookingRequestDTO } from "@/interfaces/booking.interface";
import type { BookingChartResponseDTO } from "@/interfaces/helper/bookingStatistics.inteface";
import { defineStore } from 'pinia'
import { toast } from 'vue-sonner';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface';
import backendApi from "@/api/backend.api";

const baseBookingUrl = import.meta.env.VITE_API_URL + '/bookings';

export interface BookingFilterParams {
    flightNumber?: string;
    status?: number;
    contactEmail?: string;
    isActive?: string; // 'y' atau 'n'
    keyword?: string;
}

export const useBookingStore = defineStore('booking', {
    state: () => ({
        bookings: [] as BookingResponseDTO[],
        flightBookings: [] as BookingResponseDTO[],
        loading: false,
        error: null as null | string,
    }),
    actions: {
        async fetchBookings(params: BookingFilterParams = {}) {
            this.loading = true;
            this.error = null;

            try {
                const queryParams = new URLSearchParams();
                if (params.flightNumber) queryParams.append('flightNumber', params.flightNumber);
                if (params.status) queryParams.append('status', params.status.toString());
                if (params.contactEmail) queryParams.append('contactEmail', params.contactEmail);
                if (params.isActive) queryParams.append('isActive', params.isActive);
                if (params.keyword) queryParams.append('keyword', params.keyword);

                const response = await backendApi.get<CommonResponseInterface<BookingResponseDTO[]>>(`${baseBookingUrl}?${queryParams.toString()}`);
                
                if (response.data && response.data.status === 200) {
                    this.bookings = response.data.data; 
                    return response.data.data;
                } else {
                    toast.warning(response.data.message || 'No bookings found.');
                    this.bookings = [];
                }
            } catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error while fetching bookings: ${this.error}`);
            } finally {
                this.loading = false;
            }
        },
        async fetchBookingsByFlight(flightNumber: string) {
            this.loading = true;
            this.error = null;
            try {
                const response = await backendApi.get<CommonResponseInterface<BookingResponseDTO[]>>(`${baseBookingUrl}?flightNumber=${flightNumber}`);
                
                if (response.data && response.data.status === 200) {
                    this.flightBookings = response.data.data; 
                    return response.data.data;
                } else {
                    toast.warning(response.data.message || 'Could not fetch bookings for this flight.');
                    this.flightBookings = [];
                    return [];
                }
            } catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error while fetching flight bookings: ${this.error}`);
                this.flightBookings = [];
                return [];
            } finally {
                this.loading = false;
            }
        },
        async createBooking(bookingData: BookingRequestDTO) {
            this.loading = true;
            this.error = null;

            try {
                const response = await backendApi.post<CommonResponseInterface<BookingResponseDTO>>(`${baseBookingUrl}/create`, bookingData);
                if (response.status === 201) {
                    this.bookings.push(response.data.data);
                    toast.success(response.data.message)
                    return response.data.data;
                }
                else {
                    toast.warning(response.data.message)
                }
            }
            catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error while creating booking: ${this.error}`);
            } finally {
                this.loading = false;
            }
        },
        async getBookingById(bookingId: string) {
            this.loading = true;
            this.error = null;
            try {
                const response = await backendApi.get<CommonResponseInterface<BookingResponseDTO>>(`${baseBookingUrl}/${bookingId}`);
                return response.data.data;
            } catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error while fetching booking: ${this.error}`);
                return null;
            } finally {
                this.loading = false;
            }
        },
        async updateBooking(bookingData: BookingRequestDTO) {
            this.loading = true;
            this.error = null;

            try {
                const response = await backendApi.put<CommonResponseInterface<BookingResponseDTO>>(
                    `${baseBookingUrl}/${bookingData.id}/update`, 
                    bookingData
                );
                
                if (response.data && response.data.status === 201) {
                    toast.success(response.data.message || 'Booking updated successfully!');
                    const index = this.bookings.findIndex(b => b.id === bookingData.id);
                    if (index !== -1) {
                        this.bookings[index] = { ...this.bookings[index], ...response.data.data };
                    }
                    return response.data.data;
                } else {
                    toast.warning(response.data.message || 'Failed to update booking.');
                    return null;
                }
            }
            catch (error: any) {
                const serverMessage = error.response?.data?.message;
                this.error = serverMessage || (error instanceof Error ? error.message : 'Unknown error');
                
                if (serverMessage) {
                    toast.error("Update Failed", { description: serverMessage });
                } else {
                    toast.error(`Error while updating booking: ${this.error}`);
                }
                return null;
            } finally {
                this.loading = false;
            }
        },
        async deleteBooking(id: string) {
            this.loading = true;
            this.error = null;

            try {
                const response = await backendApi.delete<CommonResponseInterface<BookingResponseDTO>>(`${baseBookingUrl}/${id}/delete`);

                if (response.status === 200) {
                    toast.success(response.data.message)
                    await this.fetchBookings();
                    return response.data.data;
                }
                else {
                    toast.warning(response.data.message)
                }
            } catch (error: any) {
                const serverMessage = error.response?.data?.message;
                this.error = serverMessage || (error instanceof Error ? error.message : 'Unknown error');
                toast.error(`${this.error}`);
                return null;
            } finally {
                this.loading = false;
            }
        },
        async getChartStatistics(month: number, year: number) { 
            this.loading = true;
            this.error = null;

            try {
                const response = await backendApi.get<CommonResponseInterface<BookingChartResponseDTO>>(
                    `${baseBookingUrl}/statistics?month=${month}&year=${year}`
                );

                console.log(response);
                
                if (response.data && response.data.status === 200) {
                    toast.success(response.data.message);
                    return response.data.data;
                } else {
                    toast.warning(response.data.message || 'Failed to fetch statistics.');
                    return null;
                }
            }
            catch (error: any) {
                const serverMessage = error.response?.data?.message;
                this.error = serverMessage || (error instanceof Error ? error.message : 'Unknown error');
                toast.error(`Error while fetching statistics: ${this.error}`);
                return null;
            } finally {
                this.loading = false;
            }
        }
    }
})