import type { AirplaneResponseDTO, AirplaneRequestDTO } from "@/interfaces/airplane.interface";
import { defineStore } from 'pinia'
import axios from "axios";
import { toast } from 'vue-sonner';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface';

const baseAirplaneUrl = import.meta.env.VITE_API_URL + '/airplanes';

export const useAirplaneStore = defineStore('airplane', {
    state: () => ({
        airplanes: [] as AirplaneResponseDTO[],
        loading: false,
        error: null as null | string,
    }),
    actions: {
        async fetchAirplanes() {
            this.loading = true;
            this.error = null;

            try {
                const response = await axios.get<CommonResponseInterface<AirplaneResponseDTO[]>>(`${baseAirplaneUrl}/all`);
                this.airplanes = response.data.data;
                return response.data.data;
            } catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error while fetching airplanes: ${this.error}`);
            } finally {
                this.loading = false;
            }
        },
        async createAirplane(airplaneData: AirplaneRequestDTO) {
            this.loading = true;
            this.error = null;

            try {
                const response = await axios.post<CommonResponseInterface<AirplaneResponseDTO>>(`${baseAirplaneUrl}/create`, airplaneData);
                if (response.status === 201) {
                    this.airplanes.push(response.data.data);
                    toast.success(response.data.message)
                    return response.data.data;
                }
                else {
                    toast.warning(response.data.message)
                }
            }
            catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error while creating airplane: ${this.error}`);
            } finally {
                this.loading = false;
            }
        },
        async deleteAirplane(id: string) {
            this.loading = true;
            this.error = null;

            try {
                const response = await axios.delete<CommonResponseInterface<AirplaneResponseDTO>>(`${baseAirplaneUrl}/delete`);

                if (response.status === 200) {
                    toast.success(response.data.message)
                    await this.fetchAirplanes();
                    return response.data.data;
                }
                else {
                    toast.warning(response.data.message)
                }
            } catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error while deleting airplanes: ${this.error}`);

            } finally {
                this.loading = false;
            }
        },

    }
})