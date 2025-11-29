import type { HomeDTO } from "@/interfaces/helper/home.interface";
import { defineStore } from 'pinia'
import { toast } from 'vue-sonner';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface';
import backendApi from "@/api/backend.api";

const baseHomeUrl = import.meta.env.VITE_API_URL;

export const useHomeStore = defineStore('home', {
    state: () => ({
        data: null as null | HomeDTO,
        loading: false,
        error: null as null | string,
    }),
    actions: {
        /**
         * Fetch home data from API.
         * 
         * @returns {Promise<HomeDTO | null>} - Promise containing the home data if successful, or null if not.
         */
        async fetchData() {
            this.loading = true;
            this.error = null;

            try {
                const response = await backendApi.get<CommonResponseInterface<HomeDTO>>(`${baseHomeUrl}`);
                this.data = response.data.data;
                return response.data.data;
            } catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error while fetching data: ${this.error}`);
            } finally {
                this.loading = false;
            }
        }
    }
})
