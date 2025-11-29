import type { FlightResponseDTO, AddFlightDTO, UpdateFlightDTO, FlightScheduleReminderDTO } from "@/interfaces/flight.interface";
import { defineStore } from 'pinia'
import { toast } from 'vue-sonner';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface';
import backendApi from "@/api/backend.api";

const baseFlightUrl = import.meta.env.VITE_API_URL + '/flights';

// untuk parameter filter
export interface FlightFilterParams {
    originAirport?: string;
    destinationAirport?: string;
    airline?: string;
    status?: string;
    isInactive?: boolean;
    keyword?: string;
}

export const useFlightStore = defineStore('flight', {
    state: () => ({
        flights: [] as FlightResponseDTO[],
        loading: false,
        error: null as null | string,
    }),
    actions: {
        /**
         * Fetch flights data from backend API.
         * If params.originAirport, params.destinationAirport, params.airline, params.status, params.isInactive, or params.keyword is not null or undefined, 
         * then return filtered flights data.
         * Otherwise, return all flights data and store it in this.flights.
         * 
         * @param {FlightFilterParams} params - Filter parameters.
         * @returns {Promise<FlightResponseDTO[]>} - Promise containing filtered flights data.
         */
        async fetchFlights(params: FlightFilterParams = {}) {
            this.loading = true;
            this.error = null;
            try {
                const queryParams = new URLSearchParams();
                
                if (params.originAirport) queryParams.append('originAirport', params.originAirport);
                if (params.destinationAirport) queryParams.append('destinationAirport', params.destinationAirport);
                if (params.airline) queryParams.append('airline', params.airline);
                if (params.status) queryParams.append('status', params.status);
                if (params.keyword) queryParams.append('keyword', params.keyword);
                
                if (params.isInactive === undefined) {
                } else if (params.isInactive === true) {
                    queryParams.append('isInactive', 'true');
                }

                if (params.status === '5') {
                    queryParams.append('isInactive', 'true');
                }

                const response = await backendApi.get<CommonResponseInterface<FlightResponseDTO[]>>(`${baseFlightUrl}/all?${queryParams.toString()}`);
                
                if (response.data && response.data.status === 200) {
                    this.flights = response.data.data;
                    return response.data.data;

                } else {
                    toast.warning(response.data.message || 'No flights found matching criteria.');
                    this.flights = [];
                }
            } catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error while fetching flights: ${this.error}`);
                this.flights = [];
            } finally {
                this.loading = false;
            }
        },

        /**
         * Retrieve a flight by its ID.
         * 
         * @param flightId The ID of the flight to be retrieved.
         * @returns Promise containing FlightResponseDTO if the flight is found, otherwise null.
         */
        async getFlightById(flightId: string) {
            this.loading = true;
            this.error = null;
            try {
                // URL diperbaiki
                const response = await backendApi.get<CommonResponseInterface<FlightResponseDTO>>(`${baseFlightUrl}/${flightId}`);
                if (response.data.status === 200) {
                    return response.data.data;
                }
                toast.error(response.data.message);
                return null;
            } catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error while fetching flight: ${this.error}`);
                return null;
            } finally {
                this.loading = false;
            }
        },

        /**
         * Create a new flight.
         * 
         * @param {AddFlightDTO} flightData - The new flight data.
         * @returns {Promise<FlightResponseDTO | null>} - Promise containing the created flight data if successful, or null if not.
         */
        async createFlight(flightData: AddFlightDTO) {
            this.loading = true;
            this.error = null;
            try {
                const response = await backendApi.post<CommonResponseInterface<FlightResponseDTO>>(`${baseFlightUrl}/create`, flightData);
                if (response.data.status === 201) {
                    this.flights.push(response.data.data);
                    toast.success(response.data.message)
                    return response.data.data;
                } else {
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
         * Update a flight.
         * 
         * @param {UpdateFlightDTO} flightData - Updated flight data.
         * @returns {Promise<FlightResponseDTO | null>} - Promise containing the updated flight data if successful, or null if not.
         */
        async updateFlight(flightData: UpdateFlightDTO) {
            this.loading = true;
            this.error = null;
            try {
                const response = await backendApi.put<CommonResponseInterface<FlightResponseDTO>>(`${baseFlightUrl}/${flightData.id}/update`, flightData);
                if (response.data.status === 201) {
                    toast.success(response.data.message)
                    const index = this.flights.findIndex(f => f.flightNumber === response.data.data.flightNumber);
                    if (index !== -1) {
                        this.flights[index] = response.data.data;
                    }
                    return response.data.data;
                } else {
                    toast.warning(response.data.message)
                }
            } catch (error: any) {
                const serverMessage = error.response?.data?.message
                this.error = serverMessage || (error instanceof Error ? error.message : 'Unknown error')

                if (serverMessage?.includes('\n')) {
                    const [title, ...rest] = serverMessage.split('\n')
                    toast.error(title, { description: rest.join('\n') })
                } else {
                    toast.error(serverMessage)
                }
                if (!serverMessage) {
                    toast.error(serverMessage || `Error while deleting airplane: ${this.error}`)
                }
            } finally {
                this.loading = false;
            }
        },

        /**
         * Delete a flight by its ID.
         * 
         * @param {string} id - ID of the flight to be deleted.
         * @returns {Promise<FlightResponseDTO | null>} - Promise containing the deleted flight data if successful, or null if not.
         */
        async deleteFlight(id: string) {
            this.loading = true;
            this.error = null;
            try {
                const response = await backendApi.delete<CommonResponseInterface<FlightResponseDTO>>(`${baseFlightUrl}/${id}/delete`);
                if (response.data.status === 200) {
                    toast.success(response.data.message)
                    // Hapus dari state
                    this.flights = this.flights.filter(f => f.flightNumber !== id);
                    return response.data.data;
                } else {
                    toast.warning(response.data.message)
                }
            } catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error while deleting flight: ${this.error}`);
            } finally {
                this.loading = false;
            }
        },
        /**
         * Fetches upcoming flights based on given interval and customer ID.
         * If customerId is not provided, fetches upcoming flights for all customers.
         * 
         * @param {number} interval - Interval in hours for which upcoming flights are retrieved.
         * @param {string} [customerId] - ID of the customer for which upcoming flights are retrieved. If not provided, fetches upcoming flights for all customers.
         * @returns {Promise<FlightScheduleReminderDTO[]>} - Promise containing the upcoming flights data if successful, or an empty array if not.
         */
        async fetchFlightReminders(interval: number, customerId?: string) {
            this.loading = true;
            this.error = null;
            try {
                const queryParams = new URLSearchParams();
                queryParams.append('interval', interval.toString());
                
                if (customerId) {
                    queryParams.append('customerId', customerId);
                }

                const response = await backendApi.get<CommonResponseInterface<FlightScheduleReminderDTO[]>>(
                    `${baseFlightUrl}/reminder?${queryParams.toString()}`
                );

                if (response.data.status === 200) {
                    return response.data.data;
                }
                return [];
            } catch (error) {
                console.error("Failed to fetch flight reminders", error);
                return [];
            } finally {
                this.loading = false;
            }
        },
    }
})