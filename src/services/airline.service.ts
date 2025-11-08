import type { Airline, AirlineRequest } from "@/interfaces/airline.interface";
import { v4 as uuidv4 } from "uuid";

const airlines: Airline[] = [
    {
        id: "JT",
        name: "Lyon Air",
        country: "Konohagakure",
        createdAt: new Date(),
        updatedAt: new Date(),
    },
    {
        id: "GA",
        name: "Garda",
        country: "Konohagakure",
        createdAt: new Date(),
        updatedAt: new Date(),
    },
]

export class AirlineService {
    private static instance: AirlineService;

    public static getInstance(): AirlineService {
        if (!AirlineService.instance) {
            AirlineService.instance = new AirlineService();
        }
        return AirlineService.instance;
    }


    getAllAirlines(): Airline[] {
        return airlines;
    }

    getAirline(id: string): Airline | undefined {
        return airlines.find((airline) => airline.id === id);
    }

    // deletAirline(id: string): boolean {
    //     const index = airlines.findIndex((airline) => airline.id === id);
    //     if (index != -1) {
    //         airlines.splice(index, 1);
    //         return true;
    //     }
    //     return false;
    // }

}

export const airlineService = AirlineService.getInstance();