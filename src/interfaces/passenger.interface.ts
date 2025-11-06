export interface PassengerResponseDTO {
    id: string;
    fullName: string;
    birthDate: string;
    /**
     * 1: male
     * 2: female
     * 3: other
     */
    gender: number;
    idPassport: string;
    listSeatId: number[];
    listSeatCode: string[];
    createdAt: string;
    updatedAt: string;
    message: string;
}

export interface PassengerRequestDTO {
    id?: string;
    fullName: string;
    birthDate: string;
    gender: number;
    idPassport: string;
}
