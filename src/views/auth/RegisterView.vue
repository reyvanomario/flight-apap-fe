<script setup lang="ts">
import type { EndUserRequest } from '@/interfaces/profile.interface';
import { useProfileStore } from '@/stores/profile/profile.store';
import { reactive } from 'vue';
import { useRouter } from 'vue-router';
import VSelect from '@/components/common/VSelect.vue';
import VInput from '@/components/common/VInput.vue';
import VButton from '@/components/common/VButton.vue';

const router = useRouter();

const userProfileStore = useProfileStore();

const profileModel = reactive<EndUserRequest & { username: string; password: string; roleName: string }>({
    name: '',
    email: '',
    gender: true,
    username: '',
    password: '',
    roleName: '',
})

const handleRegister = async () => {
    const createProfileResponse = await userProfileStore.createProfile(profileModel)

    if (createProfileResponse) {
        router.push('/login')
    }
}
</script>

<template>
  <main class="w-full min-h-screen bg-pink-500/20 pt-24 py-10 px-4 overflow-y-auto">
    <div
      class="mx-auto w-full max-w-3xl bg-white shadow-lg rounded-2xl p-6 md:p-8 flex flex-col gap-4"
    >
      <h1 class="text-pink-600 font-bold text-xl">Register</h1>
      
      <form @submit.prevent="handleRegister" class="flex flex-col gap-6 py-4">
        <div class="grid grid-cols-2 gap-4">
          <VInput 
            v-model="profileModel.username" 
            id="username" 
            name="username" 
            label="Username" 
            required
          />
          <VInput 
            v-model="profileModel.password" 
            id="password" 
            name="password" 
            type="password" 
            label="Password" 
            required
          />
        </div>

        <div class="grid grid-cols-2 gap-4">
          <VInput v-model="profileModel.name" id="name" name="name" label="Nama" required />
          <VInput v-model="profileModel.email" id="email" name="email" type="email" label="Email" required />
        </div>

        <div class="grid grid-cols-2 gap-4">
          <VSelect id="roleName" name="roleName" label="Role" v-model="profileModel.roleName" required>
            <option value="" disabled>Select Role</option>
            <option value="ACCOMMODATION_OWNER">Accomodation Owner</option>
            <option value="FLIGHT_AIRLINE">Flight Airline</option>
            <option value="CUSTOMER">Customer</option>
            <option value="TOUR_PACKAGE_VENDOR">Tour Package Vendor</option>
            <option value="RENTAL_VENDOR">Rental Vendor</option>
          </VSelect>

          <VSelect id="gender" name="gender" label="Jenis Kelamin" v-model="profileModel.gender" required>
            <option value="">Select Gender</option>
            <option :value="true">Male</option>
            <option :value="false">Female</option>
          </VSelect>
        </div>


        <div class="flex justify-end gap-2 pt-4">
          <VButton
            @click="router.push('/login')"
            type="button"
            class="bg-slate-600 hover:bg-slate-800 text-white"
          >
            Kembali ke Login
          </VButton>
          <VButton 
            type="submit" 
            class="bg-pink-600 hover:bg-pink-800 text-white"
            :disabled="userProfileStore.loading"
          >
            {{ userProfileStore.loading ? 'Registering...' : 'Register' }}
          </VButton>
        </div>
      </form>
    </div>
  </main>
</template>


