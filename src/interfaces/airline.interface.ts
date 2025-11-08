export interface Airline {
    id: string;
    name: string;
    country: string;
    createdAt: Date;
    updatedAt: Date;
    // isActive: boolean;
}

export interface AirlineRequest {
    id?: string;
    name: string;
    country: string;
}

export interface AirlineOptions {
    id: string;
    name?: string;
}