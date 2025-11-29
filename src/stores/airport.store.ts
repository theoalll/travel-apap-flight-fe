import { defineStore } from 'pinia';
import { toast } from 'vue-sonner';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface';
import type { AirportDTO } from '@/interfaces/helper/airport.interface';
import backendApi from '@/api/backend.api';

// Sesuai FlightController.java
const flightApiUrl = import.meta.env.VITE_API_URL + '/flights';

export const useAirportStore = defineStore('airport', {
    state: () => ({
        airports: [] as AirportDTO[],
        loading: false,
    }),
    actions: {
        /**
         * Fetch airport list data from API.
         * If the airport list has already been fetched, return the cached list.
         * Otherwise, fetch the list from API and cache it.
         * @returns {Promise<AirportDTO[]>} List of airports.
         */
        async fetchAirports() {
            if (this.airports.length > 0) return this.airports;
            
            this.loading = true;
            try {
                const response = await backendApi.get<CommonResponseInterface<AirportDTO[]>>(`${flightApiUrl}/airports`);
                if (response.data && response.data.status === 200) {
                    this.airports = response.data.data;
                    return this.airports;
                }
            } catch (error) {
                toast.error('Failed to fetch airport list.');
                return [];
            } finally {
                this.loading = false;
            }
        }
    }
})