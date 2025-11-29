import { defineStore } from 'pinia'
import { toast } from 'vue-sonner'
import backendApi from '@/api/backend.api'
import type { CommonResponseInterface } from '@/interfaces/common.response.interface'
import type { BillResponseDTO, BillFilterParams } from '@/interfaces/bill.interface'
import { useAuthStore } from '@/stores/auth.store'

const baseBillUrl = import.meta.env.VITE_API_URL + '/bill'

export const useBillStore = defineStore('bill', {
    state: () => ({
        bills: [] as BillResponseDTO[],
        currentBill: null as BillResponseDTO | null, // Untuk detail page
        loading: false,
        error: null as string | null,
    }),
    actions: {
        /**
         * Fetches all bills based on the given parameters.
         * 
         * If the user is a customer, it will fetch all bills with the given status, sorted by, and sorted in the given direction.
         * If the user is a superadmin, it will fetch all bills with the given customer ID, service name, and status.
         * If the user is a provider, it will fetch all bills with the given customer ID, service name, and status, filtered by the provider's service name.
         * 
         * @param {BillFilterParams} params - The parameters to filter the bills by.
         * @return {Promise<void>} - A promise that resolves when the bills have been fetched.
         */
        async fetchBills(params: BillFilterParams = {}) {
            this.loading = true
            this.error = null
            const authStore = useAuthStore()
            const role = authStore.currentEndUser?.role

            try {
                let response;
                const queryParams = new URLSearchParams()

                // Common params
                if (params.status !== undefined && params.status !== -1) {
                    queryParams.append('status', params.status.toString())
                }

                if (role === 'CUSTOMER') {
                    // --- CUSTOMER LOGIC ---
                    if (params.sortBy) queryParams.append('sortBy', params.sortBy)
                    if (params.sortDirection) queryParams.append('sortDirection', params.sortDirection)
                    
                    response = await backendApi.get<CommonResponseInterface<BillResponseDTO[]>>(
                        `${baseBillUrl}/customer?${queryParams.toString()}`
                    )
                } else if (role === 'SUPERADMIN') {
                    // Filter by Customer ID
                    if (params.customerId) {
                        queryParams.append('customerId', params.customerId)
                    }
                    // Filter by Service Name (Superadmin only usually, provider filtered by BE logic)
                    if (params.serviceName && params.serviceName !== 'all') {
                        queryParams.append('serviceName', params.serviceName)
                    }

                    response = await backendApi.get<CommonResponseInterface<BillResponseDTO[]>>(
                        `${baseBillUrl}?${queryParams.toString()}`
                    )

                } else {
                    // Filter by Customer ID
                    if (params.customerId) {
                        queryParams.append('customerId', params.customerId)
                    }

                    var url = `${baseBillUrl}`
                    if (role === "FLIGHT_AIRLINE") {
                        url += "/Flight" 
                    } else if (role == "ACCOMODATION_OWNER") {
                        url += "/Accommodation"
                    } else if (role == "RENTAL_VENDOR") {
                        url += "/VehicleRental"
                    } else if (role == "INSURANCE_PROVIDER") {
                        url += "/Insurance"
                    } else if (role == "TOUR_PACKAGE_VENDOR") {
                        url += "/TourPackage"
                    }

                    response = await backendApi.get<CommonResponseInterface<BillResponseDTO[]>>(
                        url + `?${queryParams.toString()}`
                    )
                }

                if (response.data && response.data.status === 200) {
                    this.bills = response.data.data
                } else {
                    this.bills = []
                    // Graceful handling for 404/Empty
                    if(response.data.status !== 404) {
                        toast.info(response.data.message || 'No bills found.')
                    }
                }
            } catch (error: any) {
                // Error Handling & Feedback Message
                if (error.response?.status === 404) {
                    this.bills = []
                } else {
                    this.error = error.response?.data?.message || error.message || 'Unknown error'
                    toast.error(`Failed to fetch bills: ${this.error}`)
                }
            } finally {
                this.loading = false
            }
        },

        /**
         * Retrieves the detail of a bill by its ID.
         * 
         * @param {string} id the ID of the bill to retrieve
         * 
         * @returns {Promise<BillResponseDTO>} a promise containing the bill's detail
         */
        async getBillById(id: string) {
            this.loading = true
            this.error = null
            try {
                const response = await backendApi.get<CommonResponseInterface<BillResponseDTO>>(
                    `${baseBillUrl}/details/${id}`
                )
                if (response.data.status === 200) {
                    this.currentBill = response.data.data
                    return response.data.data
                }
            } catch (error: any) {
                this.error = error.response?.data?.message || 'Failed to fetch bill detail'
                toast.error(this.error ?? 'Failed to fetch bill detail')
            } finally {
                this.loading = false
            }
        },

        /**
         * Pays a bill by its ID, and an optional coupon code.
         * 
         * @param {string} billId the ID of the bill to pay
         * @param {string} couponCode the coupon code to use when paying the bill
         * 
         * @returns {Promise<boolean>} a promise containing whether the payment was successful or not
         */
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
                    // Update list locally
                    const index = this.bills.findIndex(b => b.id === billId)
                    if (index !== -1) {
                        this.bills[index].status = 1
                        this.bills[index].paymentTimestamp = new Date().toISOString()
                    }
                    // Update current detail if open
                    if (this.currentBill && this.currentBill.id === billId) {
                        this.currentBill.status = 1
                        this.currentBill.paymentTimestamp = new Date().toISOString()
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