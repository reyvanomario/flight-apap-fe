import type { UUIDTypes } from "uuid";

export interface Passenger {
    id: UUIDTypes;
    fullName: string;
    birthdate: string;
    gender: string;
    idPassport: string;
}


export interface PassengerOptions {
    id: string;
    fullName?: string;
}