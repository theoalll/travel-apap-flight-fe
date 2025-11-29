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
        /**
         * Fetch bookings data from backend API.
         * If params.flightNumber, params.status, params.contactEmail, params.isActive, or params.keyword is not null or undefined, 
         * then return filtered bookings data.
         * Otherwise, return all bookings data and store it in this.bookings.
         * 
         * @param {BookingFilterParams} params - Filter parameters.
         * @returns {Promise<BookingResponseDTO[]>} - Promise containing filtered bookings data.
         */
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
        /**
         * Fetch bookings data for a given flight number from backend API.
         * 
         * @param {string} flightNumber - Flight number to fetch bookings for.
         * @returns {Promise<BookingResponseDTO[]>} - Promise containing bookings data for the given flight number.
         */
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
        /**
         * Create a new booking.
         * 
         * @param {BookingRequestDTO} bookingData - Booking request DTO containing required information for creating a new booking.
         * @returns {Promise<BookingResponseDTO | null>} - Promise containing the created booking data if successful, or null if not.
         */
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
        /**
         * Get a booking by ID.
         * 
         * @param {string} bookingId - ID of the booking to be retrieved.
         * @returns {Promise<BookingResponseDTO | null>} - Promise containing the booking data if successful, or null if not.
         */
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
        /**
         * Update a booking.
         * 
         * @param {BookingRequestDTO} bookingData - Updated booking data
         * @returns {Promise<BookingResponseDTO | null>} - Promise containing the updated booking data if successful, or null if not.
         */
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
        /**
         * Delete a booking by its ID.
         * 
         * @param {string} id - ID of the booking to be deleted.
         * @returns {Promise<BookingResponseDTO | null>} - Promise containing the deleted booking data if successful, or null if not.
         */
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
        /**
         * Retrieves chart statistics for a given month and year.
         * 
         * @param {number} month - Month of the year (1-12)
         * @param {number} year - Year of the statistics (2000-2100)
         * @returns {Promise<BookingChartResponseDTO | null>} - Promise containing the chart statistics data if successful, or null if not.
         */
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