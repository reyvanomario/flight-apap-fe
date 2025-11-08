<script setup lang="ts">
import VButton from '../common/VButton.vue';
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { toast } from 'vue-sonner';
import { useAirplaneStore } from '@/stores/airplane/airplane.store';
import type { Airplane } from '@/interfaces/airplane.interface';


const emit = defineEmits(['deleted'])
const router = useRouter();

const airplaneStore = useAirplaneStore()

const { airplaneId, airplane } = defineProps<{
  airplaneId: string
  airplane: Airplane
}>()




const showDeleteModal = ref(false)
const airplaneToDelete = ref<Airplane | null>(null)

const openDeleteModal = (airplane: Airplane) => {
  airplaneToDelete.value = airplane
  showDeleteModal.value = true

  console.log(airplane.id)
}

const closeDeleteModal = () => {
  showDeleteModal.value = false
  airplaneToDelete.value = null
}

const confirmDelete = async () => {
  if (airplaneToDelete.value) {
    try {
      await airplaneStore.deleteAirplane(airplaneToDelete.value.id)
      await airplaneStore.fetchAirplanes()
      closeDeleteModal()
    } catch (error) {
      console.error('Error deleting airplane:', error)
    }
  }
}


const deleteAirplane = async () => {
    const deleteAirplaneResponse = await airplaneStore.deleteAirplane(airplaneId);
    
}
</script>

<template>
    <VButton @click="() => openDeleteModal(airplane)" class="del-button">
        Deactivate
    </VButton>

    <!-- Delete Modal -->
    <div v-if="showDeleteModal" class="fixed inset-0 flex items-center justify-center z-50">
      <div class="fixed inset-0 bg-transparent bg-opacity-30 backdrop-blur-[1px]" @click="closeDeleteModal"></div>
      <div class="bg-white rounded-2xl p-6 w-full max-w-md mx-4 shadow-2xl relative z-10">
        <div class="text-center">
          <div class="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
            </svg>
          </div>
          
          <h3 class="text-lg font-semibold text-gray-900 mb-2">
            Confirm Deactivation
          </h3>
          
          <div class="text-sm text-gray-600 mb-6">
            <p class="mb-4">Are you sure you want to deactivate airplane <strong>{{ airplaneToDelete?.id }}</strong>?</p>
            
            
          </div>

          <div class="flex gap-3 justify-center">
            <VButton
              @click="closeDeleteModal"
              class="px-6 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg font-medium"
            >
              Cancel
            </VButton>
            <VButton
              @click="confirmDelete"
              class="px-6 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium"
            >
              Deactivate
            </VButton>
          </div>
        </div>
      </div>
    </div>
</template>

<style scoped>
@reference "@/assets/main.css";

    .del-button {
        @apply bg-rose-600 hover:bg-rose-800 text-white
    }
</style>