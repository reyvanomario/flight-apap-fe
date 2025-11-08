import type { Airplane, AirplaneRequest } from "@/interfaces/airplane.interface";
import { v4 as uuidv4 } from "uuid";
import { ref } from "vue";

const airplanes = ref<Airplane[]>([
    {
        id: uuidv4(),
        airlineId: "GA",
        model: "New model",
        seatCapacity: 100,
        manufactureYear: 2000,
        createdAt: new Date(),
        updatedAt: new Date(),
    },
    {
        id: uuidv4(),
        airlineId: "JT",
        model: "New model",
        seatCapacity: 100,
        manufactureYear: 2000,
        createdAt: new Date(),
        updatedAt: new Date(),
    }
]);

export class AirplaneService {
    private static instance: AirplaneService;

    public static getInstance(): AirplaneService {
        if (!AirplaneService.instance) {
            AirplaneService.instance = new AirplaneService();
        }
        return AirplaneService.instance;
    }

    getAllAirplanes(): Airplane[] {
        return airplanes.value;
    }

    getAirplane(id: string): Airplane | undefined {
        return airplanes.value.find((airplane) => airplane.id === id);
    }
}

export const airplaneService = AirplaneService.getInstance()