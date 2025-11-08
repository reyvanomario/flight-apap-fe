export interface Booking {
    id: string;
    flightId: string;
    classFlightId: number;
    contactEmail: string;
    contactPhone: string;
    passengerCount: number;
    status: number;
    totalPrice: number;
    flightInfo: BookedFlightInfo;
    passengers: BookedPassengerInfo[];
    createdAt: string;
}

export interface RoundTripBookingRequest {
    departure: BookingRequest;
    returnBooking: BookingRequest;
    contactEmail: string;
    contactPhone: string;
}

export interface BookingRequest {
    id?: string;
    flightId: string;
    classFlightId: number;
    contactEmail: string;
    contactPhone: string;
    passengerCount: number;
    passengers: PassengerSeatChoice[];
}

export interface BookingOptions {
    id?: string;
    flightId?: string;
    contactEmail?: string;
    status?: number;
}


export interface PassengerSeatChoice {
    passengerId: string;
    seatId: number;
}

export interface BookedPassengerInfo {
    passengerId: string;
    fullName: string;
    idPassport: string;
    seatCode: string;
}

export interface BookedFlightInfo {
    flightId: string;
    airlineName: string;
    originAirportCode: string;
    destinationAirportCode: string;
    departureTime: string;
    arrivalTime: string;
    classType: string;
}

export interface BookingSearchParams {
    flightNumber?: string;
    status?: number;
    contactEmail?: string;
    showInactive?: boolean;
    searchQuery?: string;
}