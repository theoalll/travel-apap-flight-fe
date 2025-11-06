import { defineStore } from 'pinia';
import axios from 'axios';
import { toast } from 'vue-sonner';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface';
import type { AirportDTO } from '@/interfaces/helper/airport.interface';

// Sesuai FlightController.java
const flightApiUrl = import.meta.env.VITE_API_URL + '/flights';

export const useAirportStore = defineStore('airport', {
    state: () => ({
        airports: [] as AirportDTO[],
        loading: false,
    }),
    actions: {
        async fetchAirports() {
            if (this.airports.length > 0) return this.airports;
            
            this.loading = true;
            try {
                const response = await axios.get<CommonResponseInterface<AirportDTO[]>>(`${flightApiUrl}/airports`);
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