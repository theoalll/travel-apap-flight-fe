import type { AirlineResponseDTO, AirlineRequestDTO } from "@/interfaces/airline.interface";
import { defineStore } from 'pinia'
import backendApi from "@/api/backend.api";
import { toast } from 'vue-sonner';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface';

const baseAirlineUrl = import.meta.env.VITE_API_URL + '/airline';

export const useAirlineStore = defineStore('airline', {
    state: () => ({
        airlines: [] as AirlineResponseDTO[],
        loading: false,
        error: null as null | string,
    }),
    actions: {
        /**
         * Fetch all airlines data.
         * 
         * @returns Promise containing CommonResponseInterface with list of AirlineResponseDTO
         */
        async fetchAirlines() {
            this.loading = true
            this.error = null

            try {
                const response = await backendApi.get<CommonResponseInterface<AirlineResponseDTO[]>>(
                `${baseAirlineUrl}`
                )

                this.airlines = response.data.data
                return response.data.data
            } catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error'
                toast.error(`Error while fetching airlines: ${this.error}`)
            } finally {
                this.loading = false
            }
        }
    }
})