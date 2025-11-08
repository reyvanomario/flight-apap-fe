<script setup lang="ts">

import VInput from '../common/VInput.vue';
import VButton from '../common/VButton.vue';
import VSelect from '../common/VSelect.vue';
import { computed, type PropType, toRefs, watch } from 'vue';
import { useRouter } from 'vue-router';
import type { AirplaneRequest } from '@/interfaces/airplane.interface';
import { ref, onMounted } from 'vue'
import { useAirlineStore } from '@/stores/airline/airline.store';


const airlineStore = useAirlineStore()
const router = useRouter();

const props = defineProps({
    action: {
        type: Function as PropType<(data: AirplaneRequest) => 
        Promise<void>>,
        required: true
    },
    airplaneModel: {
        type: Object as PropType<AirplaneRequest>,
        required: true,
    }, 
    isEditing: {
        type: Boolean,
        default: false
    },
})




const model = ref<AirplaneRequest>({ ...props.airplaneModel });

watch(() => props.airplaneModel, (newValue) => {
    model.value = { ...newValue };
}, { deep: true, immediate: true });

const handleSubmit = async () => await props.action(model.value)


onMounted(async () => {
    await airlineStore.fetchAirlines()
})
</script>

<template>
    <form @submit.prevent="handleSubmit" class="flex flex-col gap-6 py-4">
        <div class="grid grid-cols-2 gap-4">
            <VSelect id="airlineId" name="airlineId" label="Airline" v-model="model.airlineId" :disabled="isEditing">
                <Option value="" disabled>Select an airline</Option>
                <Option v-for="a in airlineStore.airlines" :key="a.id" :value="a.id">{{a.name}}</Option>   
            </VSelect>
        </div>

        <VInput v-model="model.model" id="model" name="model" label="Aircraft Model" />
        <VInput v-model="model.seatCapacity" id="seatCapacity" name="seatCapacity" label="Seat Capacity" />
        <VInput v-model="model.manufactureYear" id="manufactureYear" name="manufactureYear" label="Manufacture Year" />

        <div class="flex justify-end gap-2 pt-4">
            <VButton @click="router.back()" type="button" class="w-fit p-4 bg-slate-600 hover:bg-slate-800 text-white">Cancel</VButton>
            <VButton type="submit" class="w-fit p-4 bg-pink-600 hover:bg-pink-800 text-white">{{ isEditing ? 'Update Airplane' : 'Register Airplane' }}</VButton>
        </div>
    </form>
</template>

<style scoped>
</style>
