import type { SeatResponseDTO } from "@/interfaces/seat.interface";
import { defineStore } from 'pinia'
import { toast } from 'vue-sonner';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface';
import backendApi from "@/api/backend.api";

const baseSeatUrl = import.meta.env.VITE_API_URL + '/seat';

export const useSeatStore = defineStore('seat', {
    state: () => ({
        seats: [] as SeatResponseDTO[],
        loading: false,
        error: null as null | string,
    }),
    actions: {
        /**
         * Fetches a list of seats for a given flight ID from the backend API.
         * 
         * @param {string} flightId - The ID of the flight to retrieve seats for.
         * @returns {Promise<SeatResponseDTO[]>} - Promise containing the list of seats or an empty array if the request fails.
         */
        async fetchSeatsByFlight(flightId: string) {
            this.loading = true;
            this.error = null;
            try {
                const response = await backendApi.get<CommonResponseInterface<SeatResponseDTO[]>>(`${baseSeatUrl}/${flightId}`);
                if (response.data && response.data.status === 200) {
                    this.seats = response.data.data;
                    return response.data.data;
                } else {
                    toast.warning(response.data.message || 'Could not fetch seats.');
                    return [];
                }
            } catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error while fetching seats: ${this.error}`);
                return [];
            } finally {
                this.loading = false;
            }
        },
        /**
         * Fetches a list of active seats for a given flight ID from the backend API.
         * 
         * @param {string} flightId - The ID of the flight to retrieve active seats for.
         * @returns {Promise<SeatResponseDTO[]>} - Promise containing the list of active seats or an empty array if the request fails.
         */
        async fetchSeatsByFlightActive(flightId: string) {
            this.loading = true;
            this.error = null;
            try {
                const response = await backendApi.get<CommonResponseInterface<SeatResponseDTO[]>>(`${baseSeatUrl}/${flightId}?isActive=true`);
                if (response.data && response.data.status === 200) {
                    this.seats = response.data.data;
                    return response.data.data;
                } else {
                    toast.warning(response.data.message || 'Could not fetch seats.');
                    return [];
                }
            } catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error while fetching seats: ${this.error}`);
                return [];
            } finally {
                this.loading = false;
            }
        },
    }
})