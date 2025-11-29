import { defineStore } from 'pinia';
import { toast } from 'vue-sonner';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface';
import type { ClassFlightRequestDTO, ClassFlightResponseDTO } from '@/interfaces/classFlight.interface';
import backendApi from '@/api/backend.api';

// Sesuai ClassFlightController.java
const baseClassFlightUrl = import.meta.env.VITE_API_URL + '/class-flight';

export const useClassFlightStore = defineStore('classFlight', {
    state: () => ({
        loading: false,
        error: null as null | string,
    }),
    actions: {
        /**
         * Creates a new class flight.
         * 
         * @param {ClassFlightRequestDTO} data - The new class flight data.
         * @returns {Promise<ClassFlightResponseDTO | null>} - Promise containing the created class flight data if successful, or null if not.
         */
        async createClassFlight(data: ClassFlightRequestDTO) {
            this.loading = true;
            try {
                const response = await backendApi.post<CommonResponseInterface<ClassFlightResponseDTO>>(`${baseClassFlightUrl}/create`, data);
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
         * Updates an existing class flight.
         * 
         * @param {ClassFlightRequestDTO} data - The updated class flight data.
         * @returns {Promise<ClassFlightResponseDTO | null>} - Promise containing the updated class flight data if successful, or null if not.
         * 
         * If the class flight is not found, a message indicating that the class flight with id {flightId} is not found will be returned.
         * 
         * If the seat capacity is not enough for booked seat, a message indicating that the seat capacity is not enough for booked seat will be returned.
         * 
         * If the seat capacity is exceeded airplane seat, a message indicating that the seat capacity is exceeded airplane seat will be returned.
         * 
         * If the update is successful, a message indicating that the class flight with id {flightId} is updated successfully will be returned.
         */
        async updateClassFlight(data: ClassFlightRequestDTO) {
            this.loading = true;
            this.error = null;
            try {
                const response = await backendApi.put<CommonResponseInterface<ClassFlightResponseDTO>>(`${baseClassFlightUrl}/update`, data);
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
         * Deletes a class flight by ID.
         * 
         * @param {number} id - ID of the class flight to be deleted
         * @returns {Promise<boolean>} - Promise containing true if the class flight is deleted successfully, or false otherwise
         */
        async deleteClassFlight(id: number) {
            this.loading = true;
            try {
                const response = await backendApi.delete<CommonResponseInterface<ClassFlightResponseDTO>>(`${baseClassFlightUrl}/delete/${id}`);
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