import type { AirportDTO } from './helper/airport.interface';
import type { ClassFlightResponseDTO } from './classFlight.interface'

export interface FlightResponseDTO {
    flightNumber: string;
    airlineId: string;
    airlineName: string;
    airplaneId: string;
    airplaneModel: string;
    originAirport: AirportDTO;
    destinationAirport: AirportDTO;
    departureTime: string;
    arrivalTime: string;
    terminal: string;
    gate: string;
    baggageAllowance: number;
    facilities: string;
    status: string;
    classes: ClassFlightResponseDTO[];
    createdAt: string;
    updatedAt: string;
    inactive: boolean;
    message: string;
    duration?: string;
}

export interface AddFlightDTO {
    airlineId: string;
    airplaneId: string;
    originAirportCode: string;
    originAirportName: string;
    originAirportCountry: string;
    originAirportCity: string;
    destinationAirportCode: string;
    destinationAirportName: string;
    destinationAirportCity: string;
    destinationAirportCountry: string;
    departureTime: string;
    arrivalTime: string;
    terminal: string;
    gate: string;
    baggageAllowance: number;
    facilities: string;
    status: number;
}

export interface UpdateFlightDTO {
    id: string;
    departureTime: string;
    arrivalTime: string;
    terminal: string;
    gate: string;
    baggageAllowance: number;
    facilities: string;
}

export interface FlightScheduleReminderDTO {
    flightNumber: string;
    airlineName: string;
    origin: string;
    destination: string;
    departureTime: string;
    remainingTime: string;
    status: number;
    totalPaidBookings: number;
    totalUnpaidBookings: number;
}