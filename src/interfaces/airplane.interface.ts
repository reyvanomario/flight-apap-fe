export interface Airplane {
    id: string;
    airlineId: string;
    airlineName: string;
    model: string;
    seatCapacity: number;
    manufactureYear: number;
    status: string;
    createdAt: string;
    updatedAt: string;
}

export interface AirplaneRequest {
    id?: string;
    airlineId: string;
    model: string;
    seatCapacity: number;
    manufactureYear: number;
}

export interface AirplaneOptions {
    id: string;
    airlineId: string;
    model: string;
}