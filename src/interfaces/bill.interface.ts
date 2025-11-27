export interface BillResponseDTO {
    id: string;
    customerId: string;
    serviceName: string; 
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
    status?: number; // 0, 1
    serviceName?: string;
    customerId?: string; // Filter khusus Admin/Provider
    keyword?: string; // General search
    
    // Sorting (Khusus Customer)
    sortBy?: 'createdDate' | 'serviceName' | 'amount'; 
    sortDirection?: 'asc' | 'desc';
}