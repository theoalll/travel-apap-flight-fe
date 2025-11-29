import type { AirplaneResponseDTO, AirplaneRequestDTO } from "@/interfaces/airplane.interface";
import { defineStore } from 'pinia'
import backendApi from "@/api/backend.api";
import { toast } from 'vue-sonner';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface';

const baseAirplaneUrl = import.meta.env.VITE_API_URL + '/airplanes';

export interface AirplaneFilterParams {
    isActive?: string; // 'y' atau 'n'
    keyword?: string;
    airline?: string;
    model?: string;
    year?: string;
}

export const useAirplaneStore = defineStore('airplane', {
    state: () => ({
        airplanes: [] as AirplaneResponseDTO[],
        loading: false,
        error: null as null | string,
    }),
    actions: {
        /**
         * Fetch airplanes data from backend API.
         * If params.airline, params.keyword, params.model, or params.year is not null or undefined, 
         * then return filtered airplanes data.
         * Otherwise, return all airplanes data and store it in this.airplanes.
         * 
         * @param {AirplaneFilterParams} params - Filter parameters.
         * @returns {Promise<AirplaneResponseDTO[]>} - Promise containing filtered airplanes data.
         */
        async fetchAirplanes(params: AirplaneFilterParams = {}) {
            this.loading = true;
            this.error = null;

            try {
                // buat query params
                const queryParams = new URLSearchParams();
                if (params.isActive) queryParams.append('isActive', params.isActive);
                if (params.keyword) queryParams.append('keyword', params.keyword);
                if (params.airline) queryParams.append('airline', params.airline);
                if (params.model) queryParams.append('model', params.model);
                if (params.year) queryParams.append('year', params.year);

                const response = await backendApi.get<CommonResponseInterface<AirplaneResponseDTO[]>>(`${baseAirplaneUrl}/all?${queryParams.toString()}`);
                
                if (params.airline || params.keyword || params.model || params.year) {
                    return response.data.data;
                } else {
                    this.airplanes = response.data.data;
                    return response.data.data;
                }

            } catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error while fetching airplanes: ${this.error}`);
                return []; 
            } finally {
                this.loading = false;
            }
        },
        /**
         * Revive an airplane by its id.
         * 
         * @param {string} id - The id of the airplane to be revived.
         * @returns {Promise<AirplaneResponseDTO | null>} - Promise containing the revived airplane data or null if fails.
         */
        async reviveAirplane(id: string) {
            this.loading = true;
            this.error = null;

            try {
                const response = await backendApi.put<CommonResponseInterface<AirplaneResponseDTO>>(`${baseAirplaneUrl}/revive/${id}`);
                if (response.status === 201) {
                    this.airplanes.push(response.data.data);
                    toast.success(response.data.message)
                    return response.data.data;
                }
                else {
                    toast.warning(response.data.message)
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
        },
        /**
         * Create a new airplane.
         * 
         * @param {AirplaneRequestDTO} airplaneData - The new airplane data.
         * @returns {Promise<AirplaneResponseDTO | null>} - Promise containing the created airplane data or null if fails.
         */
        async createAirplane(airplaneData: AirplaneRequestDTO) {
            this.loading = true;
            this.error = null;

            try {
                const response = await backendApi.post<CommonResponseInterface<AirplaneResponseDTO>>(`${baseAirplaneUrl}/create`, airplaneData);
                if (response.status === 201) {
                    this.airplanes.push(response.data.data);
                    toast.success(response.data.message)
                    return response.data.data;
                }
                else {
                    toast.warning(response.data.message)
                }
            }
            catch (error: any) {
                const serverMessage = error.response?.data?.message;
                this.error = serverMessage || (error instanceof Error ? error.message : 'Unknown error');
                toast.error(`${this.error}`);
                return null;
            } finally {
                this.loading = false;
            }
        },
        /**
         * Delete an airplane by its id.
         * 
         * @param {string} id - The id of the airplane to be deleted.
         * @returns {Promise<AirplaneResponseDTO | null>} - Promise containing the deleted airplane data or null if fails.
         */
        async deleteAirplane(id: string) {
            this.loading = true
            this.error = null

            try {
                const response = await backendApi.delete<CommonResponseInterface<AirplaneResponseDTO>>(
                `${baseAirplaneUrl}/${id}/delete`
                )

                if (response.status === 200) {
                toast.success(response.data.message)
                await this.fetchAirplanes()
                return response.data.data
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
                this.loading = false
            }
        }

    }
})