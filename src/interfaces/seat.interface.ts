export interface SeatResponseDTO {
    id: number | null;
    classFlightId: number;
    passengerId: string | null;
    seatCode: string;
    booked: boolean;
    createdAt: string;
    updatedAt: string;
    message: string;
}

export interface SeatRequestDTO {
    id?: number;
    classflightId: number;
    passengerId?: string | null;
}
