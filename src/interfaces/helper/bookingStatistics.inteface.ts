export interface BookingChartItemDTO {
    flightId: string;
    airlineName: string;
    origin: string;
    destination: string;
    totalBookings: number;
    totalRevenue: number;
}

export interface BookingChartResponseDTO {
    flights: BookingChartItemDTO[];
    summaryTotalBookings: number;
    summaryTotalRevenue: number;
    topPerformer: string;
}