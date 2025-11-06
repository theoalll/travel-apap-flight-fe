export interface AirplaneResponseDTO {
    id: string;
    airlineId: string;
    airlineName: string;
    model: string;
    seatCapacity: number;
    manufactureYear: number;
    createdAt: string;
    updatedAt: string;
    status: string;
    message: string;
}

export interface AirplaneRequestDTO {
    id?: string;
    airlineId: string;
    model: string;
    seatCapacity: number;
    manufactureYear: number
}

