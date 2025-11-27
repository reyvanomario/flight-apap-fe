export interface Flight {
    id: string;
    airlineId: string;
    airlineName: string;
    airplaneId: string;
    originAirportCode: string;
    originAirportName: string;
    originAirportCity: string;
    destinationAirportCode: string;
    destinationAirportName: string;
    destinationAirportCity: string;
    departureTime: string;
    arrivalTime: string;
    flightDuration: string;
    terminal: string;
    gate: string;
    baggageAllowance: number;
    facilities: string;
    status: number;
    createdAt: string;
    updatedAt: string;
    classes: ClassFlight[];
    // isActive: boolean;

    remainingTime: string;
    totalPaidBookings: number;
    totalUnpaidBookings: number;
}

export interface FlightRequest {
    id?: string;
    airlineId: string;
    airplaneId: string;
    originAirportCode: string;
    destinationAirportCode: string;
    departureTime: string;
    arrivalTime: string;
    terminal: string;
    gate: string;
    baggageAllowance: number;
    facilities: string;
    status?: number;
    classFlights: ClassFlightRequest[];
}

export interface UpdateFlightRequest {
    id?: string;
    departureTime: string;
    arrivalTime: string;
    terminal: string;
    gate: string;
    baggageAllowance: number;
    facilities: string;
    status?: number;
    classFlights: ClassFlightRequest[];
}

export interface FlightOptions {
    id: string;
}

export interface ClassFlight {
    id?: number;
    flightId: string;
    classType: string;
    seatCapacity: number;
    availableSeats: number;
    bookedSeats: number;
    price: number;
    seats: Seat[]; 
}

export interface ClassFlightRequest {
    id?: number;
    classType: string;
    seatCapacity: number;
    price: number;
}

export interface Seat {
    id: number;
    classFlightId: number;
    passengerId: string | null;
    seatCode: string;
    isBooked: boolean;
}

export function isFlightRequest(model: FlightRequest | UpdateFlightRequest): model is FlightRequest {
    return 'airlineId' in model && 'airplaneId' in model && 'originAirportCode' in model && 'destinationAirportCode' in model;
}

export function isUpdateFlightRequest(model: FlightRequest | UpdateFlightRequest): model is UpdateFlightRequest {
    return !isFlightRequest(model);
}
