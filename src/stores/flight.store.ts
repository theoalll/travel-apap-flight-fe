import type { FlightResponseDTO, AddFlightDTO, UpdateFlightDTO } from "@/interfaces/flight.interface";
import { defineStore } from 'pinia'
import axios from "axios";
import { toast } from 'vue-sonner';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface';

const baseFlightUrl = import.meta.env.VITE_API_URL + '/flight';

export const useFlightStore = defineStore('flight', {
    state: () => ({
        flights: [] as FlightResponseDTO[],
        loading: false,
        error: null as null | string,
    }),
    actions: {
        async fetchFlights() {
            this.loading = true;
            this.error = null;

            try {
                const response = await axios.get<CommonResponseInterface<FlightResponseDTO[]>>(`${baseFlightUrl}/all`);
                this.flights = response.data.data;
                return response.data.data;
            } catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error while fetching flights: ${this.error}`);
            } finally {
                this.loading = false;
            }
        },
        async getFlightById(flightId: string) {
            this.loading = true;
            this.error = null;
            try {
                const response = await axios.get<CommonResponseInterface<FlightResponseDTO>>(`${baseFlightUrl}/${flightId}`);
                return response.data.data;
            } catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error while fetching flight: ${this.error}`);
                return null;
            } finally {
                this.loading = false;
            }
        },
        async createFlight(flightData: AddFlightDTO) {
            this.loading = true;
            this.error = null;

            try {
                const response = await axios.post<CommonResponseInterface<FlightResponseDTO>>(`${baseFlightUrl}/create`, flightData);
                if (response.status === 201) {
                    this.flights.push(response.data.data);
                    toast.success(response.data.message)
                    return response.data.data;
                }
                else {
                    toast.warning(response.data.message)
                }
            }
            catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error while creating flight: ${this.error}`);
            } finally {
                this.loading = false;
            }
        },
        async updateFlight(flightData: UpdateFlightDTO) {
            this.loading = true;
            this.error = null;

            try {
                const response = await axios.post<CommonResponseInterface<FlightResponseDTO>>(`${baseFlightUrl}/update`, flightData);
                if (response.status === 201) {
                    toast.success(response.data.message)
                    await this.fetchFlights();
                    return response.data.data;
                }
                else {
                    toast.warning(response.data.message)
                }
            }
            catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error while updating flight: ${this.error}`);
            } finally {
                this.loading = false;
            }
        },
        async deleteFlight(id: string) {
            this.loading = true;
            this.error = null;

            try {
                const response = await axios.delete<CommonResponseInterface<FlightResponseDTO>>(`${baseFlightUrl}/${id}/delete`);

                if (response.status === 200) {
                    toast.success(response.data.message)
                    await this.fetchFlights();
                    return response.data.data;
                }
                else {
                    toast.warning(response.data.message)
                }
            } catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error while deleting flight: ${this.error}`);

            } finally {
                this.loading = false;
            }
        },
    }
})