<script setup lang="ts">
import VButton from '../common/VButton.vue';
import { useAirplaneStore } from '@/stores/airplane/airplane.store';
import { useRouter } from 'vue-router';
import { toast } from 'vue-sonner';

const emit = defineEmits(['restored'])
const router = useRouter();

const airplaneStore = useAirplaneStore()

const { airplaneId } = defineProps({
    airplaneId: {
        type: String,
        required: true,
    }
})

const restoreAirplane = async () => {
    const restoreAirplaneResponse = await airplaneStore.restoreAirplane(airplaneId);
    
}
</script>

<template>
    <VButton @click="restoreAirplane" class="restore-button">
        Restore
    </VButton>
</template>

<style scoped>
@reference "@/assets/main.css";

    .restore-button {
        @apply bg-green-600 hover:bg-green-800 text-white
    }
</style>