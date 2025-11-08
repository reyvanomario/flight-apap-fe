export interface Airport {
    iata: string;
    name: string;
    city: string;
    countryName: string;
}


export interface AirportOptions {
    iata: string;
    name?: string;
}