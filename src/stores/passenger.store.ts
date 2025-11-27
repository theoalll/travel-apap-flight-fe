import { defineStore } from 'pinia'
import { toast } from 'vue-sonner'
import type { CommonResponseInterface } from '@/interfaces/common.response.interface'
import type { PassengerRequestDTO, PassengerResponseDTO } from '@/interfaces/passenger.interface'
import backendApi from '@/api/backend.api'

const basePassengerUrl = import.meta.env.VITE_API_URL + '/passenger';

export const usePassengerStore = defineStore('passenger', {
    state: () => ({
        passengers: [] as PassengerResponseDTO[],
        loading: false,
        error: null as string | null,
    }),
    actions: {
        async fetchPassengers() {
            this.loading = true
            this.error = null
            try {
                const response = await backendApi.get<CommonResponseInterface<PassengerResponseDTO[]>>(
                    `${basePassengerUrl}/all`
                )
                if (response.data && response.data.status === 200) {
                    this.passengers = response.data.data
                    return this.passengers
                } else {
                    toast.warning(response.data.message || 'Could not fetch passengers.')
                }
            } catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error'
                toast.error(`Error while fetching passengers: ${this.error}`)
            } finally {
                this.loading = false
            }
        },

        async createPassenger(passengerData: PassengerRequestDTO) {
            this.loading = true
            this.error = null
            try {
                const response = await backendApi.post<CommonResponseInterface<PassengerResponseDTO>>(
                    `${basePassengerUrl}/create`, 
                    passengerData
                )
                if (response.data && response.data.status === 201) { // Sesuai controller, 201
                    toast.success(response.data.message || 'Passenger created successfully!')
                    this.passengers.push(response.data.data) // Tambahkan ke state
                    return response.data.data
                } else {
                    toast.warning(response.data.message)
                }
            } catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error'
                toast.error(`Error while creating passenger: ${this.error}`)
            } finally {
                this.loading = false
            }
        },

        async updatePassenger(passengerData: PassengerRequestDTO) {
            this.loading = true
            this.error = null
            try {
                const response = await backendApi.put<CommonResponseInterface<PassengerResponseDTO>>(
                    `${basePassengerUrl}/update`, 
                    passengerData
                )
                if (response.data && response.data.status === 201) { // Sesuai controller, 201
                    toast.success(response.data.message || 'Passenger updated successfully!')
                    // Refresh data
                    await this.fetchPassengers()
                    return response.data.data
                } else {
                    toast.warning(response.data.message)
                }
            } catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error'
                toast.error(`Error while updating passenger: ${this.error}`)
            } finally {
                this.loading = false
            }
        },

        async deletePassenger(id: string) {
            this.loading = true
            this.error = null
            try {
                const response = await backendApi.delete<CommonResponseInterface<PassengerResponseDTO>>(
                    `${basePassengerUrl}/${id}/delete`
                )
                if (response.data && response.data.status === 200) {
                    toast.success(response.data.message || 'Passenger deleted successfully!')
                    // Refresh data
                    await this.fetchPassengers()
                    return true
                } else {
                    toast.warning(response.data.message)
                    return false
                }
            } catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error'
                toast.error(`Error while deleting passenger: ${this.error}`)
                return false
            } finally {
                this.loading = false
            }
        }
    }
})