<script setup lang="ts">
import VInput from '../common/VInput.vue';
import VButton from '../common/VButton.vue';
import VSelect from '../common/VSelect.vue';
import { computed, type PropType, toRefs, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ref, onMounted } from 'vue'
import { useFlightStore } from '@/stores/flight/flight.store';
import type { BookingRequest, RoundTripBookingRequest } from '@/interfaces/booking.interface';
import { usePassengerStore } from '@/stores/passenger/passenger.store';
import type { Flight, ClassFlight } from '@/interfaces/flight.interface';
import { useBookingStore } from '@/stores/booking/booking.store';

const flightStore = useFlightStore()
const passengerStore = usePassengerStore()
const bookingStore = useBookingStore()
const route = useRoute();
const router = useRouter();

const props = defineProps({
    action: {
        type: Function as PropType<(data: BookingRequest) => Promise<void>>,
        required: false
    },
    roundTripAction: {
        type: Function as PropType<(data: RoundTripBookingRequest) => Promise<void>>,
        required: false
    },
    bookingModel: {
        type: Object as PropType<BookingRequest>,
        required: true,
    },
    isEditing: {
        type: Boolean,
        default: false
    },
    originalBooking: {
        type: Object as PropType<any>,
        required: false
    }
})

const isRoundTrip = computed(() => route.query.tripType === 'round-trip');

const submitButtonText = computed(() => {
    if (isRoundTrip.value) {
        return props.isEditing ? 'Update Round Trip Booking' : 'Create Round Trip Booking'
    }
    return props.isEditing ? 'Update Booking' : 'Create Booking'
})

// Model untuk one-way
const model = ref<BookingRequest>({ 
    ...props.bookingModel,
    flightId: route.query.flightId as string || props.bookingModel.flightId
});

// Model untuk round trip
const roundTripModel = ref<RoundTripBookingRequest>({
    departure: {
        flightId: route.query.departureFlightId as string || '',
        classFlightId: 0,
        contactEmail: '',
        contactPhone: '',
        passengerCount: 0,
        passengers: []
    },
    returnBooking: {
        flightId: route.query.returnBookingFlightId as string || '',
        classFlightId: 0,
        contactEmail: '',
        contactPhone: '',
        passengerCount: 0,
        passengers: []
    },
    contactEmail: '',
    contactPhone: ''
});

const selectedDepartureFlight = ref<Flight | null>(null);
const selectedReturnFlight = ref<Flight | null>(null);
const selectedDepartureClass = ref<string>('');
const selectedReturnClass = ref<string>('');

const selectOneWayClass = (classType: string) => {
    const classData = availableDepartureClasses.value.find(c => c.classType === classType)
    if (classData?.id) {
        model.value.classFlightId = classData.id;
    }
    model.value.passengers.forEach(passenger => {
        passenger.seatId = 0;
    });
};


const selectedOneWayClassData = computed(() => {
    if (!model.value.classFlightId) return null;
    return availableDepartureClasses.value.find(c => c.id === model.value.classFlightId);
});


const availableOneWaySeats = computed(() => {
    return selectedOneWayClassData.value?.seats?.filter(seat => !seat.isBooked) || [];
});

// Computed properties untuk departure flight
const availableDepartureClasses = computed(() => {
    return selectedDepartureFlight.value?.classes || [];
});

const selectedDepartureClassData = computed(() => {
    return availableDepartureClasses.value.find(c => c.classType === selectedDepartureClass.value);
});

const availableDepartureSeats = computed(() => {
    return selectedDepartureClassData.value?.seats?.filter(seat => !seat.isBooked) || [];
});

// Computed properties untuk return flight
const availableReturnClasses = computed(() => {
    return selectedReturnFlight.value?.classes || [];
});

const selectedReturnClassData = computed(() => {
    return availableReturnClasses.value.find(c => c.classType === selectedReturnClass.value);
});

const availableReturnSeats = computed(() => {
    return selectedReturnClassData.value?.seats?.filter(seat => !seat.isBooked) || [];
});

// Flight information
const departureFlightInfo = computed(() => {
    if (!selectedDepartureFlight.value) return null;
    
    const flight = selectedDepartureFlight.value;
    return {
        id: flight.id,
        airline: flight.airlineName,
        origin: `${flight.originAirportCode} - ${flight.originAirportName}`,
        destination: `${flight.destinationAirportCode} - ${flight.destinationAirportName}`,
        departure: flight.departureTime,
        arrival: flight.arrivalTime,
        duration: flight.flightDuration
    };
});

const returnFlightInfo = computed(() => {
    if (!selectedReturnFlight.value) return null;
    
    const flight = selectedReturnFlight.value;
    return {
        id: flight.id,
        airline: flight.airlineName,
        origin: `${flight.originAirportCode} - ${flight.originAirportName}`,
        destination: `${flight.destinationAirportCode} - ${flight.destinationAirportName}`,
        departure: flight.departureTime,
        arrival: flight.arrivalTime,
        duration: flight.flightDuration
    };
});

// Method untuk memilih class
const selectDepartureClass = (classType: string) => {
    selectedDepartureClass.value = classType;
    const classData = availableDepartureClasses.value.find(c => c.classType === classType)
    if (classData?.id) {
        roundTripModel.value.departure.classFlightId = classData.id;
    }
    // Reset seat selection ketika ganti class
    roundTripModel.value.departure.passengers.forEach(passenger => {
        passenger.seatId = 0;
    });
};

const selectReturnClass = (classType: string) => {
    selectedReturnClass.value = classType;
    const classData = availableReturnClasses.value.find(c => c.classType === classType)
    if (classData?.id) {
        roundTripModel.value.returnBooking.classFlightId = classData.id;
    }
    // Reset seat selection ketika ganti class
    roundTripModel.value.returnBooking.passengers.forEach(passenger => {
        passenger.seatId = 0;
    });
};

watch(() => model.value.passengerCount, (newCount, oldCount) => {
  if (newCount > 10) {
    model.value.passengerCount = 10;
    newCount = 10;
  }

  const currentPassengers = model.value.passengers.length;
  
  if (newCount > currentPassengers) {
    for (let i = currentPassengers; i < newCount; i++) {
      model.value.passengers.push({
        passengerId: '',
        seatId: 0
      });
    }
  } else if (newCount < currentPassengers) {
    model.value.passengers.splice(newCount);
  }
}, { immediate: true });


watch(() => roundTripModel.value.departure.passengerCount, (newCount, oldCount) => {
    if (newCount > 10) {
        roundTripModel.value.departure.passengerCount = 10;
        newCount = 10;
    }

    const currentPassengers = roundTripModel.value.departure.passengers.length;
    
    if (newCount > currentPassengers) {
        for (let i = currentPassengers; i < newCount; i++) {
            roundTripModel.value.departure.passengers.push({
                passengerId: '',
                seatId: 0
            });
            roundTripModel.value.returnBooking.passengers.push({
                passengerId: '',
                seatId: 0
            });
        }
    } else if (newCount < currentPassengers) {
        roundTripModel.value.departure.passengers.splice(newCount);
        roundTripModel.value.returnBooking.passengers.splice(newCount);
    }
    
    // Update return passenger count juga
    roundTripModel.value.returnBooking.passengerCount = newCount;
}, { immediate: true });

// Sync contact information
watch([() => roundTripModel.value.contactEmail, () => roundTripModel.value.contactPhone], 
([email, phone]) => {
    roundTripModel.value.departure.contactEmail = email;
    roundTripModel.value.departure.contactPhone = phone;
    roundTripModel.value.returnBooking.contactEmail = email;
    roundTripModel.value.returnBooking.contactPhone = phone;
});

// Method untuk menambah passenger manual
const addPassenger = () => {
    roundTripModel.value.departure.passengers.push({
        passengerId: '',
        seatId: 0
    });
    roundTripModel.value.returnBooking.passengers.push({
        passengerId: '',
        seatId: 0
    });
    roundTripModel.value.departure.passengerCount = roundTripModel.value.departure.passengers.length;
    roundTripModel.value.returnBooking.passengerCount = roundTripModel.value.returnBooking.passengers.length;
};

// Method untuk menghapus passenger
const removePassenger = (index: number) => {
    if (roundTripModel.value.departure.passengers.length > 1) {
        roundTripModel.value.departure.passengers.splice(index, 1);
        roundTripModel.value.returnBooking.passengers.splice(index, 1);
        roundTripModel.value.departure.passengerCount = roundTripModel.value.departure.passengers.length;
        roundTripModel.value.returnBooking.passengerCount = roundTripModel.value.returnBooking.passengers.length;
    }
};

// Validasi form
const isOneWayFormValid = computed(() => {
    return !!model.value.flightId &&
           model.value.classFlightId > 0 &&
           !!model.value.contactEmail &&
           !!model.value.contactPhone &&
           model.value.passengerCount > 0 &&
           model.value.passengers.every(p => p.passengerId && p.seatId > 0);
});

const isRoundTripFormValid = computed(() => {
    return !!roundTripModel.value.departure.flightId &&
           roundTripModel.value.departure.classFlightId > 0 &&
           !!roundTripModel.value.returnBooking.flightId &&
           roundTripModel.value.returnBooking.classFlightId > 0 &&
           !!roundTripModel.value.contactEmail &&
           !!roundTripModel.value.contactPhone &&
           roundTripModel.value.departure.passengerCount > 0 &&
           roundTripModel.value.departure.passengers.every(p => p.passengerId && p.seatId > 0) &&
           roundTripModel.value.returnBooking.passengers.every(p => p.passengerId && p.seatId > 0);
});

const emit = defineEmits(['update:modelValue']);

watch(model, (newValue) => {
    emit('update:modelValue', newValue);
}, { deep: true });

const handleSubmit = async () => {
    console.log("Tes")
    if (isRoundTrip.value) {
        if (!isRoundTripFormValid.value) {
            alert('Please fill all required fields for both flights');
            return;
        }
        if (props.roundTripAction) {
            console.log("masuk")
            await props.roundTripAction(roundTripModel.value);
        } else {
            console.log("sini")
            await bookingStore.createRoundTripBooking(roundTripModel.value);
        }
    } else {
        if (!isOneWayFormValid.value) {
            alert('Please fill all required fields');
            return;
        }
        if (props.action) {
            await props.action(model.value);
        } else {
            await bookingStore.createBooking(model.value);
        }
    }
}

const syncPassengerId = (index: number, passengerId: string) => {
    if (roundTripModel.value.departure.passengers[index]) {
        roundTripModel.value.departure.passengers[index].passengerId = passengerId;
    }
    
    if (roundTripModel.value.returnBooking.passengers[index]) {
        roundTripModel.value.returnBooking.passengers[index].passengerId = passengerId;
    }
};

onMounted(async () => {
    await flightStore.fetchFlights();
    await passengerStore.fetchPassengers();

    if (isRoundTrip.value) {
        // Setup round trip
        const departureFlightId = route.query.departureFlightId as string;
        const returnFlightId = route.query.returnFlightId as string;

        if (departureFlightId) {
            selectedDepartureFlight.value = flightStore.flights.find(f => f.id === departureFlightId) || null;
            roundTripModel.value.departure.flightId = departureFlightId;
            
            if (selectedDepartureFlight.value?.classes && selectedDepartureFlight.value.classes.length > 0) {
                const firstClass = selectedDepartureFlight.value.classes[0];
                if (firstClass) {
                    selectDepartureClass(firstClass.classType);
                }
            }
        }

        if (returnFlightId) {
            selectedReturnFlight.value = flightStore.flights.find(f => f.id === returnFlightId) || null;
            roundTripModel.value.returnBooking.flightId = returnFlightId;
            
            if (selectedReturnFlight.value?.classes && selectedReturnFlight.value.classes.length > 0) {
                const firstClass = selectedReturnFlight.value.classes[0];
                if (firstClass) {
                    selectReturnClass(firstClass.classType);
                }
            }
        }

        // Initialize passengers
        if (roundTripModel.value.departure.passengers.length === 0 && roundTripModel.value.departure.passengerCount > 0) {
            for (let i = 0; i < roundTripModel.value.departure.passengerCount; i++) {
                roundTripModel.value.departure.passengers.push({
                    passengerId: '',
                    seatId: 0
                });
                roundTripModel.value.returnBooking.passengers.push({
                    passengerId: '',
                    seatId: 0
                });
            }
        }
    } else {
        // Setup one-way
        if (model.value.flightId) {
            selectedDepartureFlight.value = flightStore.flights.find(f => f.id === model.value.flightId) || null;
            if (selectedDepartureFlight.value?.classes && selectedDepartureFlight.value.classes.length > 0) {
                const firstClass = selectedDepartureFlight.value.classes[0];
                if (firstClass) {
                    model.value.classFlightId = firstClass.id!;
                }
            }
        }

        if (model.value.passengers.length === 0 && model.value.passengerCount > 0) {
            for (let i = 0; i < model.value.passengerCount; i++) {
                model.value.passengers.push({
                    passengerId: '',
                    seatId: 0
                });
            }
        }
    }
});
</script>

<template>
    <form @submit.prevent="handleSubmit" class="flex flex-col gap-6 py-4">
        <!-- Round Trip Header -->
        <div v-if="isRoundTrip" class="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div class="flex items-center gap-2 text-blue-800">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"/>
                </svg>
                <span class="font-semibold">Round Trip Booking</span>
            </div>
        </div>

        <!-- One-Way Flight Information -->
        <div v-if="!isRoundTrip && departureFlightInfo" class="bg-white rounded-lg shadow-md p-6">
            <h2 class="text-xl font-bold mb-4">Flight Information</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">Flight Number</label>
                    <div class="p-2 bg-gray-50 rounded border text-gray-800">
                        {{ departureFlightInfo.id }}
                    </div>
                </div>
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">Airline</label>
                    <div class="p-2 bg-gray-50 rounded border text-gray-800">
                        {{ departureFlightInfo.airline }}
                    </div>
                </div>
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">Origin</label>
                    <div class="p-2 bg-gray-50 rounded border text-gray-800">
                        {{ departureFlightInfo.origin }}
                    </div>
                </div>
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">Destination</label>
                    <div class="p-2 bg-gray-50 rounded border text-gray-800">
                        {{ departureFlightInfo.destination }}
                    </div>
                </div>
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">Departure</label>
                    <div class="p-2 bg-gray-50 rounded border text-gray-800">
                        {{ departureFlightInfo.departure }}
                    </div>
                </div>
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">Arrival</label>
                    <div class="p-2 bg-gray-50 rounded border text-gray-800">
                        {{ departureFlightInfo.arrival }}
                    </div>
                </div>
            </div>
        </div>

        <!-- Round Trip Flight Information -->
        <div v-if="isRoundTrip" class="space-y-6">
            <!-- Departure Flight -->
            <div class="bg-white rounded-lg shadow-md p-6 border-2 border-blue-200">
                <h2 class="text-xl font-bold mb-4 flex items-center gap-2">
                    <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18"/>
                    </svg>
                    Departure Flight
                </h2>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">Flight Number</label>
                        <div class="p-2 bg-gray-50 rounded border text-gray-800">
                            {{ departureFlightInfo?.id }}
                        </div>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">Airline</label>
                        <div class="p-2 bg-gray-50 rounded border text-gray-800">
                            {{ departureFlightInfo?.airline }}
                        </div>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">Route</label>
                        <div class="p-2 bg-gray-50 rounded border text-gray-800">
                            {{ departureFlightInfo?.origin }} → {{ departureFlightInfo?.destination }}
                        </div>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">Departure</label>
                        <div class="p-2 bg-gray-50 rounded border text-gray-800">
                            {{ departureFlightInfo?.departure }}
                        </div>
                    </div>
                </div>
            </div>

            <!-- Return Flight -->
            <div class="bg-white rounded-lg shadow-md p-6 border-2 border-green-200">
                <h2 class="text-xl font-bold mb-4 flex items-center gap-2">
                    <svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"/>
                    </svg>
                    Return Flight
                </h2>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">Flight Number</label>
                        <div class="p-2 bg-gray-50 rounded border text-gray-800">
                            {{ returnFlightInfo?.id }}
                        </div>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">Airline</label>
                        <div class="p-2 bg-gray-50 rounded border text-gray-800">
                            {{ returnFlightInfo?.airline }}
                        </div>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">Route</label>
                        <div class="p-2 bg-gray-50 rounded border text-gray-800">
                            {{ returnFlightInfo?.origin }} → {{ returnFlightInfo?.destination }}
                        </div>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">Departure</label>
                        <div class="p-2 bg-gray-50 rounded border text-gray-800">
                            {{ returnFlightInfo?.departure }}
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Flight Class Selection - One Way -->
        <div v-if="!isRoundTrip && selectedDepartureFlight && availableDepartureClasses.length > 0" class="bg-white rounded-lg shadow-md p-6">
            <h2 class="text-xl font-bold mb-4">Select Flight Class *</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div 
                    v-for="classFlight in availableDepartureClasses" 
                    :key="classFlight.id"
                    class="border-2 rounded-lg p-4 cursor-pointer transition-all"
                    :class="model.classFlightId === classFlight.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'"
                    @click="model.classFlightId = classFlight.id!"
                >
                    <div class="flex justify-between items-start mb-3">
                        <h3 class="text-lg font-semibold">{{ classFlight.classType }}</h3>
                        <div 
                            class="w-6 h-6 rounded-full border-2 flex items-center justify-center"
                            :class="model.classFlightId === classFlight.id ? 'border-blue-500 bg-blue-500' : 'border-gray-300'"
                        >
                            <div v-if="model.classFlightId === classFlight.id" class="w-2 h-2 bg-white rounded-full"></div>
                        </div>
                    </div>
                    <div class="space-y-2">
                        <div class="text-sm text-gray-600">
                            {{ classFlight.availableSeats }} seats available
                        </div>
                        <div class="text-xl font-bold text-green-600">
                            Rp {{ classFlight.price?.toLocaleString() || '0' }}
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Flight Class Selection - Round Trip -->
        <div v-if="isRoundTrip" class="space-y-6">
            <!-- Departure Class Selection -->
            <div v-if="selectedDepartureFlight && availableDepartureClasses.length > 0" class="bg-white rounded-lg shadow-md p-6 border-2 border-blue-200">
                <h2 class="text-xl font-bold mb-4">Select Departure Flight Class *</h2>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div 
                        v-for="classFlight in availableDepartureClasses" 
                        :key="classFlight.id"
                        class="border-2 rounded-lg p-4 cursor-pointer transition-all"
                        :class="selectedDepartureClass === classFlight.classType ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'"
                        @click="selectDepartureClass(classFlight.classType)"
                    >
                        <div class="flex justify-between items-start mb-3">
                            <h3 class="text-lg font-semibold">{{ classFlight.classType }}</h3>
                            <div 
                                class="w-6 h-6 rounded-full border-2 flex items-center justify-center"
                                :class="selectedDepartureClass === classFlight.classType ? 'border-blue-500 bg-blue-500' : 'border-gray-300'"
                            >
                                <div v-if="selectedDepartureClass === classFlight.classType" class="w-2 h-2 bg-white rounded-full"></div>
                            </div>
                        </div>
                        <div class="space-y-2">
                            <div class="text-sm text-gray-600">
                                {{ classFlight.availableSeats }} seats available
                            </div>
                            <div class="text-xl font-bold text-green-600">
                                Rp {{ classFlight.price?.toLocaleString() || '0' }}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Return Class Selection -->
            <div v-if="selectedReturnFlight && availableReturnClasses.length > 0" class="bg-white rounded-lg shadow-md p-6 border-2 border-green-200">
                <h2 class="text-xl font-bold mb-4">Select Return Flight Class *</h2>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div 
                        v-for="classFlight in availableReturnClasses" 
                        :key="classFlight.id"
                        class="border-2 rounded-lg p-4 cursor-pointer transition-all"
                        :class="selectedReturnClass === classFlight.classType ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-gray-300'"
                        @click="selectReturnClass(classFlight.classType)"
                    >
                        <div class="flex justify-between items-start mb-3">
                            <h3 class="text-lg font-semibold">{{ classFlight.classType }}</h3>
                            <div 
                                class="w-6 h-6 rounded-full border-2 flex items-center justify-center"
                                :class="selectedReturnClass === classFlight.classType ? 'border-green-500 bg-green-500' : 'border-gray-300'"
                            >
                                <div v-if="selectedReturnClass === classFlight.classType" class="w-2 h-2 bg-white rounded-full"></div>
                            </div>
                        </div>
                        <div class="space-y-2">
                            <div class="text-sm text-gray-600">
                                {{ classFlight.availableSeats }} seats available
                            </div>
                            <div class="text-xl font-bold text-green-600">
                                Rp {{ classFlight.price?.toLocaleString() || '0' }}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Contact Information -->
        <div class="bg-white rounded-lg shadow-md p-6">
            <h2 class="text-xl font-bold mb-4">Contact Information</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <VInput 
                    v-if="isRoundTrip"
                    v-model="roundTripModel.contactEmail" 
                    id="contactEmail" 
                    name="contactEmail" 
                    label="Contact Email *" 
                    type="email"
                    placeholder="your.email@example.com"
                    required
                />
                <VInput 
                    v-else
                    v-model="model.contactEmail" 
                    id="contactEmail" 
                    name="contactEmail" 
                    label="Contact Email *" 
                    type="email"
                    placeholder="your.email@example.com"
                    required
                />
                <VInput 
                    v-if="isRoundTrip"
                    v-model="roundTripModel.contactPhone" 
                    id="contactPhone" 
                    name="contactPhone" 
                    label="Contact Phone *" 
                    type="tel"
                    placeholder="+62 812-3456-7890"
                    required
                />
                <VInput 
                    v-else
                    v-model="model.contactPhone" 
                    id="contactPhone" 
                    name="contactPhone" 
                    label="Contact Phone *" 
                    type="tel"
                    placeholder="+62 812-3456-7890"
                    required
                />
            </div>
        </div>

        <!-- Passenger Count -->
        <div class="bg-white rounded-lg shadow-md p-6">
            <h2 class="text-xl font-bold mb-4">Passenger Information</h2>
            <VInput 
                v-if="isRoundTrip"
                v-model="roundTripModel.departure.passengerCount" 
                id="passengerCount" 
                name="passengerCount" 
                label="Number of Passengers *" 
                type="number"
                min="1"
                max="10"
                required
            />
            <VInput 
                v-else
                v-model="model.passengerCount" 
                id="passengerCount" 
                name="passengerCount" 
                label="Number of Passengers *" 
                type="number"
                min="1"
                max="10"
                required
            />
        </div>

        <!-- Passenger Details - One Way -->
        <div v-if="!isRoundTrip && model.classFlightId > 0" class="bg-white rounded-lg shadow-md overflow-hidden">
            <div class="px-6 py-4 border-b">
                <h2 class="text-xl font-bold">Passenger Details</h2>
            </div>
            <div class="p-6">
                <div 
                    v-for="(passenger, index) in model.passengers" 
                    :key="index"
                    class="border border-gray-200 rounded-lg p-4 mb-4 bg-white"
                >
                    <!-- ... existing one-way passenger form ... -->
                     <div class="flex justify-between items-center mb-3">
                        <h4 class="font-medium text-gray-700">Passenger {{ index + 1 }}</h4>
                        <VButton 
                            type="button" 
                            @click="removePassenger(index)"
                            class="bg-red-600 hover:bg-red-700 text-white px-3 py-1 text-sm"
                            :disabled="model.passengers.length <= 1"
                        >
                            Remove
                        </VButton>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">Select Passenger *</label>
                            <VSelect 
                                id="passengerId" 
                                name="passengerId" 
                                v-model="passenger.passengerId"
                                required
                            >
                                <Option value="" disabled>Select a passenger</Option>
                                <Option 
                                    v-for="p in passengerStore.passengers" 
                                    :key="p.id" 
                                    :value="p.id"
                                >
                                    {{ p.fullName }} ({{ p.gender }})
                                </Option> 
                            </VSelect>
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">Select Seat *</label>
                            <VSelect 
                                id="seatId" 
                                name="seatId" 
                                :modelValue="passenger.seatId.toString()"
                                @update:modelValue="(val) => passenger.seatId = parseInt(val)"
                                :disabled="!passenger.passengerId"
                                required
                            >
                                <Option value="" disabled>Select a seat</Option>
                                <Option 
                                    v-for="seat in availableOneWaySeats" 
                                    :key="seat.id" 
                                    :value="seat.id"
                                >
                                    {{ seat.seatCode }}
                                </Option> 
                            </VSelect>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Passenger Details - Round Trip -->
        <div v-if="isRoundTrip && selectedDepartureClass && selectedReturnClass" class="bg-white rounded-lg shadow-md overflow-hidden">
            <div class="px-6 py-4">
                <h2 class="text-xl font-bold">Passenger Details</h2>
            </div>

            <div class="p-6">
                <div 
                    v-for="(passenger, index) in roundTripModel.departure.passengers" 
                    :key="index"
                    class="border border-gray-200 rounded-lg p-4 mb-6 bg-white"
                >
                    <div class="flex justify-between items-center mb-4">
                        <h4 class="font-medium text-gray-700 text-lg">Passenger {{ index + 1 }}</h4>
                        <VButton 
                            type="button" 
                            @click="removePassenger(index)"
                            class="bg-red-600 hover:bg-red-700 text-white px-3 py-1 text-sm"
                            :disabled="roundTripModel.departure.passengers.length <= 1"
                        >
                            Remove
                        </VButton>
                    </div>

                    <!-- Passenger Selection -->
                    <div class="mb-4">
                        <label class="block text-sm font-medium text-gray-700 mb-2">Select Passenger *</label>
                        <VSelect 
                            id="passengerId" 
                            name="passengerId" 
                            :modelValue="passenger.passengerId"
                            @update:modelValue="(val) => syncPassengerId(index, val)"
                            required
                        >
                            <Option value="" disabled>Select a passenger</Option>
                            <Option 
                                v-for="p in passengerStore.passengers" 
                                :key="p.id" 
                                :value="p.id"
                            >
                                {{ p.fullName }} ({{ p.gender }})
                            </Option> 
                        </VSelect>
                    </div>

                    <!-- Seat Selection Grid -->
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <!-- Departure Seat -->
                        <div class="border-2 border-blue-200 rounded-lg p-4 bg-blue-50">
                            <h5 class="font-semibold text-blue-800 mb-3 flex items-center gap-2">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18"/>
                                </svg>
                                Departure Seat
                            </h5>
                            <VSelect 
                                id="departureSeatId" 
                                name="departureSeatId" 
                                :modelValue="passenger.seatId.toString()"
                                @update:modelValue="(val) => passenger.seatId = parseInt(val)"
                                :disabled="!passenger.passengerId"
                                required
                            >
                                <Option value="" disabled>Select departure seat</Option>
                                <Option 
                                    v-for="seat in availableDepartureSeats" 
                                    :key="seat.id" 
                                    :value="seat.id"
                                >
                                    {{ seat.seatCode }} - {{ selectedDepartureClass }}
                                </Option> 
                            </VSelect>
                        </div>

                        <!-- Return Seat -->
                        <div class="border-2 border-green-200 rounded-lg p-4 bg-green-50">
                            <h5 class="font-semibold text-green-800 mb-3 flex items-center gap-2">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"/>
                                </svg>
                                Return Seat
                            </h5>
                            <VSelect 
                                id="returnSeatId" 
                                name="returnSeatId" 
                                :modelValue="(roundTripModel.returnBooking.passengers[index]?.seatId || 0).toString()"
                                @update:modelValue="(val) => {
                                    if (roundTripModel.returnBooking.passengers[index]) {
                                        roundTripModel.returnBooking.passengers[index].seatId = parseInt(val)
                                    }
                                }"
                                :disabled="!passenger.passengerId"
                                required
                            >
                                <Option value="" disabled>Select return seat</Option>
                                <Option 
                                    v-for="seat in availableReturnSeats" 
                                    :key="seat.id" 
                                    :value="seat.id"
                                >
                                    {{ seat.seatCode }} - {{ selectedReturnClass }}
                                </Option> 
                            </VSelect>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- No Seats Available Messages -->
        <div v-if="isRoundTrip && selectedDepartureClass && availableDepartureSeats.length === 0" 
             class="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
            <h3 class="text-lg font-semibold text-yellow-800 mb-2">No Departure Seats Available</h3>
            <p class="text-yellow-700">There are no available seats in {{ selectedDepartureClass }} class for departure flight. Please select a different class.</p>
        </div>

        <div v-if="isRoundTrip && selectedReturnClass && availableReturnSeats.length === 0" 
             class="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
            <h3 class="text-lg font-semibold text-yellow-800 mb-2">No Return Seats Available</h3>
            <p class="text-yellow-700">There are no available seats in {{ selectedReturnClass }} class for return flight. Please select a different class.</p>
        </div>

        <!-- Action Buttons -->
        <div class="flex justify-end gap-2 pt-4">
            <VButton 
                @click="router.back()" 
                type="button" 
                class="w-fit p-4 bg-slate-600 hover:bg-slate-800 text-white"
            >
                Cancel
            </VButton>
            <VButton 
                type="submit" 
                class="w-fit p-4 bg-pink-600 hover:bg-pink-800 text-white"
                :disabled="isRoundTrip ? !isRoundTripFormValid : !isOneWayFormValid"
            >
                {{ isEditing ? 'Update Booking' : 'Create Booking' }}
            </VButton>
        </div>
    </form>
</template>

<style scoped>
.cursor-pointer {
    cursor: pointer;
}

.transition-all {
    transition: all 0.2s ease-in-out;
}

.bg-blue-50 {
    background-color: rgba(59, 130, 246, 0.05);
}

.bg-green-50 {
    background-color: rgba(34, 197, 94, 0.05);
}
</style>