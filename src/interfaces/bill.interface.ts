export interface BillResponseDTO {
    id: string;
    customerId: string;
    serviceName: string; // 'Flight', 'Accommodation', etc.
    serviceReferenceId: string;
    description: string;
    amount: number;
    /**
     * 0: unpaid
     * 1: paid
     */
    status: number;
    createdDate: string;
    updatedDate: string;
    paymentTimestamp: string | null;
    message: string;
}

export interface BillFilterParams {
    status?: number; // 0 or 1
    serviceName?: string;
    // Khusus Customer
    sortBy?: string; // 'createdDate', 'amount'
    sortDirection?: string; // 'asc', 'desc'
}