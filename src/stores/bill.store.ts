import { defineStore } from 'pinia'
import { toast } from 'vue-sonner'
import axios from 'axios'
import backendApi from '@/api/backend.api'
import type { CommonResponseInterface } from '@/interfaces/common.response.interface'
import type { BillResponseDTO, BillFilterParams } from '@/interfaces/bill.interface'
import { useAuthStore } from '@/stores/auth.store'

const baseBillUrl = import.meta.env.VITE_API_URL + '/bill'

export const useBillStore = defineStore('bill', {
    state: () => ({
        bills: [] as BillResponseDTO[],
        loading: false,
        error: null as string | null,
    }),
    actions: {
        async fetchBills(params: BillFilterParams = {}) {
            this.loading = true
            this.error = null
            const authStore = useAuthStore()
            const role = authStore.currentEndUser?.role

            try {
                let response;
                const queryParams = new URLSearchParams()

                if (params.status !== undefined && params.status !== -1) {
                    queryParams.append('status', params.status.toString())
                }

                // LOGIC: Endpoint berbeda untuk Customer vs Admin/Vendor
                if (role === 'CUSTOMER') {
                    // Endpoint: /api/bill/customer
                    if (params.sortBy) queryParams.append('sortBy', params.sortBy)
                    if (params.sortDirection) queryParams.append('sortDirection', params.sortDirection)
                    
                    response = await backendApi.get<CommonResponseInterface<BillResponseDTO[]>>(
                        `${baseBillUrl}/customer?${queryParams.toString()}`
                    )
                } else {
                    // Endpoint: /api/bill (Admin/Vendor)
                    if (params.serviceName && params.serviceName !== 'all') {
                        queryParams.append('serviceName', params.serviceName)
                    }
                    response = await backendApi.get<CommonResponseInterface<BillResponseDTO[]>>(
                        `${baseBillUrl}?${queryParams.toString()}`
                    )
                }

                if (response.data && response.data.status === 200) {
                    this.bills = response.data.data
                } else {
                    this.bills = []
                    // Backend terkadang return 404 jika kosong, jangan anggap error fatal
                    if(response.data.status !== 404) {
                        toast.warning(response.data.message || 'No bills found.')
                    }
                }
            } catch (error: any) {
                // Handle 404 gracefully (Data kosong)
                if (error.response && error.response.status === 404) {
                    this.bills = []
                } else {
                    this.error = error.message || 'Unknown error'
                    toast.error(`Error fetching bills: ${this.error}`)
                }
            } finally {
                this.loading = false
            }
        },

        async payBill(billId: string, couponCode: string = '') {
            this.loading = true
            try {
                const queryParams = new URLSearchParams()
                if (couponCode) queryParams.append('couponCode', couponCode)

                const response = await backendApi.post<CommonResponseInterface<BillResponseDTO>>(
                    `${baseBillUrl}/${billId}/pay?${queryParams.toString()}`
                )

                if (response.data.status === 200) {
                    toast.success(response.data.message || 'Bill paid successfully')
                    // Update local state agar status berubah tanpa refetch
                    const index = this.bills.findIndex(b => b.id === billId)
                    if (index !== -1) {
                        this.bills[index].status = 1 // Paid
                        this.bills[index].paymentTimestamp = new Date().toISOString()
                    }
                    return true
                } else {
                    toast.warning(response.data.message)
                    return false
                }
            } catch (error: any) {
                const msg = error.response?.data?.message || error.message
                toast.error(`Payment failed: ${msg}`)
                return false
            } finally {
                this.loading = false
            }
        }
    }
})