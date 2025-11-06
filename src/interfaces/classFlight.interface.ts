export interface ClassFlightResponseDTO {
    id: number | null;
    classType: string;
    seatCapacity: number;
    availableSeats: number;
    price: number;
    message: string;
}

export interface ClassFlightRequestDTO {
    id?: number;
    flightId: string;
    classType: string;
    seatCapacity: number;
    availableSeats: number
    price: number;
}
