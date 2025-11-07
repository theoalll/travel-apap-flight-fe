import type { PassengerSeatDTO } from './helper/passengerSeat.interface'; // pastikan path sesuai
import type { PassengerResponseDTO } from './passenger.interface'; // pastikan path sesuai

export interface BookingResponseDTO {
    id: string;
    flightId: string;
    originAirportCode: string;
    destinationAirportCode: string;
    departureTime: string;
    arrivalTime: string;
    terminal: string;
    gate: string;
    classFlight: string;
    contactEmail: string;
    contactPhone: string;
    passengerCount: number;

    /**
     * 1: unpaid
     * 2: paid
     * 3: cancelled
     * 4: rescheduled
     */
    status: number;

    totalPrice: number;
    passengerList: PassengerResponseDTO[];
    createdAt: string;
    updatedAt: string;
    isDeleted: boolean;
    message: string;
}

export interface BookingRequestDTO {
    id?: string;
    flightId?: string;
    classFlightId: number;
    passangerSeatList: PassengerSeatDTO[];
    contactEmail: string;
    contactPhone: string;
    passengerCount: number;
}
