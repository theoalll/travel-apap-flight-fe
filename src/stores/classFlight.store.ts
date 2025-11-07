import { defineStore } from 'pinia';
import axios from 'axios';
import { toast } from 'vue-sonner';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface';
import type { ClassFlightRequestDTO, ClassFlightResponseDTO } from '@/interfaces/classFlight.interface';

// Sesuai ClassFlightController.java
const baseClassFlightUrl = import.meta.env.VITE_API_URL + '/class-flight';

export const useClassFlightStore = defineStore('classFlight', {
    state: () => ({
        loading: false,
        error: null as null | string,
    }),
    actions: {
        /**
         * Create ClassFlight
         *
         */
        async createClassFlight(data: ClassFlightRequestDTO) {
            this.loading = true;
            try {
                const response = await axios.post<CommonResponseInterface<ClassFlightResponseDTO>>(`${baseClassFlightUrl}/create`, data);
                if (response.data.status === 201) {
                    toast.success(`Class ${data.classType} created.`);
                    return response.data.data;
                } else {
                    toast.error(`Failed to create class: ${response.data.message}`);
                    return null;
                }
            } catch (error) {
                toast.error('Error in ClassFlight creation.');
                return null;
            } finally {
                this.loading = false;
            }
        },

        /**
         * Update ClassFlight
         *
         */
        async updateClassFlight(data: ClassFlightRequestDTO) {
            this.loading = true;
            this.error = null;
            try {
                const response = await axios.put<CommonResponseInterface<ClassFlightResponseDTO>>(`${baseClassFlightUrl}/update`, data);
                if (response.data.status === 201) { // Backend mengembalikan 201 untuk update
                    toast.success(`Class ${data.classType} updated.`);
                    return response.data.data;
                } else {
                    toast.error(`Failed to update class: ${response.data.message}`);
                    return null;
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
                return null
            } finally {
                this.loading = false;
            }
        },

        /**
         * Delete ClassFlight
         *
         */
        async deleteClassFlight(id: number) {
            this.loading = true;
            try {
                const response = await axios.delete<CommonResponseInterface<ClassFlightResponseDTO>>(`${baseClassFlightUrl}/delete/${id}`);
                if (response.data.status === 200) {
                    toast.success(response.data.message);
                    return true;
                } else {
                    toast.error(`Failed to delete class: ${response.data.message}`);
                    return false;
                }
            } catch (error) {
                toast.error('Error in ClassFlight deletion.');
                return false;
            } finally {
                this.loading = false;
            }
        },
    }
})