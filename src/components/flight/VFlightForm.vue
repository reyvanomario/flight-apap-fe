<script setup lang="ts">
import VInput from '../common/VInput.vue';
import VButton from '../common/VButton.vue';
import VSelect from '../common/VSelect.vue';
import { type PropType, toRefs, watch, computed, type Ref } from 'vue';
import { useRouter } from 'vue-router';
import { isFlightRequest, isUpdateFlightRequest, type Flight, type FlightRequest, type UpdateFlightRequest } from '@/interfaces/flight.interface';
import { ref, onMounted } from 'vue'
import { useAirlineStore } from '@/stores/airline/airline.store';
import { useAirplaneStore } from '@/stores/airplane/airplane.store';
import { useAirportStore } from '@/stores/airport/airport.store';

const airlineStore = useAirlineStore()
const airplaneStore = useAirplaneStore()
const airportStore = useAirportStore()

const router = useRouter();

const props = defineProps({
    action: {
        type: Function as PropType<(data: FlightRequest | UpdateFlightRequest) => Promise<void>>,
        required: true
    },
    flightModel: {
        type: Object as PropType<FlightRequest | UpdateFlightRequest>,
        required: true,
    },
    isEdit: {
        type: Boolean,
        default: false
    },
    existingFlight: {
        type: Object as PropType<Flight | null>,
        default: null
    }
})

const model = toRefs(props).flightModel as Ref<FlightRequest | UpdateFlightRequest>;


// Type-safe computed properties
const flightRequestModel = computed(() => {
  return isFlightRequest(model.value) ? model.value : null;
});

const showCreateFields = computed(() => {
  return !props.isEdit && flightRequestModel.value !== null;
});

const airlineName = computed(() => {
  if (props.existingFlight) {
    return props.existingFlight.airlineName;
  }
  if (flightRequestModel.value?.airlineId) {
    const airline = airlineStore.airlines.find(a => a.id === flightRequestModel.value!.airlineId);
    return airline?.name || 'Unknown';
  }
  return 'Unknown';
});

const airplaneInfo = computed(() => {
  if (props.existingFlight) {
    return props.existingFlight.airplaneId;
  }
  return flightRequestModel.value?.airplaneId || 'Unknown';
});

const originAirportInfo = computed(() => {
  if (props.existingFlight) {
    return `${props.existingFlight.originAirportCode} - ${props.existingFlight.originAirportName}`;
  }
  if (flightRequestModel.value?.originAirportCode) {
    const airport = airportStore.airports.find(a => a.iata === flightRequestModel.value!.originAirportCode);
    return airport ? `${airport.iata} - ${airport.name}` : 'Unknown';
  }
  return 'Unknown';
});

const destinationAirportInfo = computed(() => {
  if (props.existingFlight) {
    return `${props.existingFlight.destinationAirportCode} - ${props.existingFlight.destinationAirportName}`;
  }
  if (flightRequestModel.value?.destinationAirportCode) {
    const airport = airportStore.airports.find(a => a.iata === flightRequestModel.value!.destinationAirportCode);
    return airport ? `${airport.iata} - ${airport.name}` : 'Unknown';
  }
  return 'Unknown';
});

const filteredAirplanes = computed(() => {
    if (!flightRequestModel.value?.airlineId) {
        return [];
    }
    
    return airplaneStore.airplanes.filter(airplane => 
        airplane.airlineId === flightRequestModel.value!.airlineId
    );
});

const totalSeatCapacity = computed(() => {
    return model.value.classFlights.reduce((total, classFlight) => {
        return total + (classFlight.seatCapacity || 0);
    }, 0);
});

// Computed untuk airplane capacity
const selectedAirplaneCapacity = computed(() => {
    if (props.isEdit) return Infinity;
    if (!flightRequestModel.value?.airplaneId) return 0;
    const airplane = airplaneStore.airplanes.find(a => a.id === flightRequestModel.value!.airplaneId);
    return airplane?.seatCapacity || 0;
});

// Computed untuk cek apakah total seat melebihi capacity
const isSeatCapacityExceeded = computed(() => {
    if (props.isEdit) return false;
    return totalSeatCapacity.value > selectedAirplaneCapacity.value;
});

// Method untuk tambah class flight
const addClassFlight = () => {
    model.value.classFlights.push({
        classType: 'Economy',
        seatCapacity: 0,
        price: 0
    });
};

// Method untuk hapus class flight
const removeClassFlight = (index: number) => {
    if (model.value.classFlights.length > 1) {
        model.value.classFlights.splice(index, 1);
    }
};

// Watch hanya untuk create mode
watch(() => flightRequestModel.value?.airlineId, (newAirlineId, oldAirlineId) => {
    if (showCreateFields.value && newAirlineId !== oldAirlineId && flightRequestModel.value) {
        flightRequestModel.value.airplaneId = '';
        model.value.classFlights = [{
            classType: 'Economy',
            seatCapacity: 0,
            price: 0
        }];
    }
    emit('update:modelValue', model.value);
}, { deep: true });

watch(() => model, (newValue) => {
    emit('update:modelValue', newValue);
}, { deep: true });

const handleSubmit = async () => {
    if (isSeatCapacityExceeded.value) {
        alert(`Total seat capacity (${totalSeatCapacity.value}) exceeds airplane capacity (${selectedAirplaneCapacity.value})`);
        return;
    }
    await props.action(model.value);
}

onMounted(async () => {
    await airlineStore.fetchAirlines();
    await airplaneStore.fetchAirplanes();
    await airportStore.fetchAirports();
});

const emit = defineEmits(['update:modelValue']);

// Inisialisasi classFlights jika kosong - pindah ke watch atau mounted
onMounted(() => {
    if (model.value.classFlights.length === 0) {
        model.value.classFlights.push({
            classType: 'Economy',
            seatCapacity: 0,
            price: 0
        });
    }
});
</script>

<template>
    <form @submit.prevent="handleSubmit" class="flex flex-col gap-6 py-4">
        <div v-if="isEdit" class="bg-gray-50 p-4 rounded-lg border">
            <h3 class="text-lg font-semibold text-gray-800 mb-4">Flight Information (Read Only)</h3>
            <div class="grid grid-cols-2 gap-4">
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">Airline</label>
                    <div class="p-2 bg-white border border-gray-300 rounded-md text-gray-900">
                        {{ airlineName }}
                    </div>
                </div>
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">Airplane</label>
                    <div class="p-2 bg-white border border-gray-300 rounded-md text-gray-900">
                        {{ airplaneInfo }}
                    </div>
                </div>
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">Origin Airport</label>
                    <div class="p-2 bg-white border border-gray-300 rounded-md text-gray-900">
                        {{ originAirportInfo }}
                    </div>
                </div>
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">Destination Airport</label>
                    <div class="p-2 bg-white border border-gray-300 rounded-md text-gray-900">
                        {{ destinationAirportInfo }}
                    </div>
                </div>
            </div>
        </div>

        <!-- Field untuk Create Mode saja -->
        <template v-if="showCreateFields">
            <div class="grid grid-cols-2 gap-4">
                <VSelect 
                    id="airlineId" 
                    name="airlineId" 
                    label="Airline" 
                    v-model="flightRequestModel!.airlineId"
                >
                    <Option value="" disabled>Select an airline</Option>
                    <Option v-for="a in airlineStore.airlines" :key="a.id" :value="a.id">{{ a.name }}</Option>   
                </VSelect>
            </div>

            <div class="grid grid-cols-2 gap-4">
                <VSelect 
                    id="airplaneId" 
                    name="airplaneId" 
                    label="Airplane" 
                    v-model="flightRequestModel!.airplaneId" 
                    :disabled="!flightRequestModel!.airlineId"
                >
                    <Option value="" disabled>Select an airplane</Option>
                    <Option v-for="a in filteredAirplanes" :key="a.id" :value="a.id">{{ a.id }}</Option>   
                </VSelect>
            </div>

            <div class="grid grid-cols-2 gap-4">
                <VSelect 
                    id="originAirportCode" 
                    name="originAirportCode" 
                    label="Origin Airport" 
                    v-model="flightRequestModel!.originAirportCode"
                >
                    <Option value="" disabled>Select Origin Airport</Option>
                    <Option v-for="a in airportStore.airports" :key="a.iata" :value="a.iata">{{ a.name }}</Option>   
                </VSelect>
            </div>

            <div class="grid grid-cols-2 gap-4">
                <VSelect 
                    id="destinationAirportCode" 
                    name="destinationAirportCode" 
                    label="Destination Airport" 
                    v-model="flightRequestModel!.destinationAirportCode"
                >
                    <Option value="" disabled>Select Destination Airport</Option>
                    <Option v-for="a in airportStore.airports" :key="a.iata" :value="a.iata">{{ a.name }}</Option>   
                </VSelect>
            </div>
        </template>

        <!-- Field yang bisa diubah di kedua mode -->
        <VInput v-model="model.terminal" id="terminal" name="terminal" label="Terminal" />
        <VInput v-model="model.gate" id="gate" name="gate" label="Gate" />
        <VInput v-model="model.baggageAllowance" id="baggageAllowance" name="baggageAllowance" label="Baggage Allowance (kg)" type="number" />
        <VInput v-model="model.facilities" id="facilities" name="facilities" label="Facilities" />

        <VInput v-model="model.departureTime" id="departureTime" name="departureTime" label="Departure Time" type="datetime-local"/>
        <VInput v-model="model.arrivalTime" id="arrivalTime" name="arrivalTime" label="Arrival Time" type="datetime-local"/>

        <!-- Class Flights Section -->
        <div class="border-t pt-6 mt-4">
            <div class="flex justify-between items-center mb-4">
                <h3 class="text-lg font-semibold text-gray-800">Class Flights</h3>
                <VButton 
                    type="button" 
                    @click="addClassFlight"
                    class="bg-green-600 hover:bg-green-700 text-white px-4 py-2"
                >
                    + Add Class
                </VButton>
            </div>

            <div 
                v-for="(classFlight, index) in model.classFlights" 
                :key="index"
                class="border border-gray-200 rounded-lg p-4 mb-4 bg-white"
            >
                <div class="flex justify-between items-center mb-3">
                    <h4 class="font-medium text-gray-700">Class {{ index + 1 }}</h4>
                    <VButton 
                        type="button" 
                        @click="removeClassFlight(index)"
                        class="bg-red-600 hover:bg-red-700 text-white px-3 py-1 text-sm"
                        :disabled="model.classFlights.length <= 1"
                    >
                        Remove
                    </VButton>
                </div>

                <div class="grid grid-cols-3 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">Class Type</label>
                        <select 
                            v-model="classFlight.classType"
                            class="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="Economy">Economy</option>
                            <option value="Business">Business</option>
                            <option value="First">First Class</option>
                        </select>
                    </div>

                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">Seat Capacity</label>
                        <VInput id="seatCapacity"
                            type="number" 
                            v-model.number="classFlight.seatCapacity"
                            min="0"
                            :max="selectedAirplaneCapacity"
                        />
                    </div>

                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">Price (IDR)</label>
                        <VInput id="price"
                            type="number" 
                            v-model.number="classFlight.price"
                            min="0"
                        />
                    </div>
                </div>
            </div>
        </div>

        <div class="flex justify-end gap-2 pt-4">
            <VButton @click="router.back()" type="button" class="w-fit p-4 bg-slate-600 hover:bg-slate-800 text-white">Cancel</VButton>
            <VButton type="submit" class="w-fit p-4 bg-pink-600 hover:bg-pink-800 text-white">
                {{ isEdit ? 'Update Flight' : 'Create Flight' }}
            </VButton>
        </div>
    </form>
</template>

<style scoped>
@reference "@/assets/main.css";
/* Style untuk disabled fields */
input:disabled, select:disabled {
    @apply bg-gray-100 text-gray-500 cursor-not-allowed;
}
</style>