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

const profileModel = reactive<EndUserRequest & { username: string; password: string; roleName: string; phone: string;listOfLocations: string[]; }>({
    name: '',
    email: '',
    gender: true,
    username: '',
    password: '',
    roleName: '',
    phone: '',
    listOfLocations: ['']

})

const handleRegister = async () => {
    const createProfileResponse = await userProfileStore.createProfile(profileModel)

    if (createProfileResponse) {
        router.push('/login')
    }
}
</script>

<template>
  <section class="bg-gray-50 mt-6">
  <div class="flex flex-col items-center justify-center px-6 py-8 mx-auto md:h-screen lg:py-0">
      <a href="#" class="flex items-center mb-6 text-2xl font-semibold text-gray-900">
          TravelAPAP    
      </a>
      <div class="w-full bg-white rounded-lg shadow md:mt-0 sm:max-w-md xl:p-0">
          <div class="p-6 space-y-4 md:space-y-6 sm:p-8">
              <h1 class="text-xl font-bold leading-tight tracking-tight text-gray-900 md:text-2xl">
                  Create an account
              </h1>
              <form @submit.prevent="handleRegister" class="space-y-4 md:space-y-6" action="#">
                <div>
                  <label for="username" class="block mb-2 text-sm font-medium text-gray-900">Your username</label>
                  <VInput 
                    v-model="profileModel.username" 
                    id="username" 
                    name="username" 
                    required
                  />
                </div>

                <div>
                  <label for="username" class="block mb-2 text-sm font-medium text-gray-900">Your name</label>
                  <VInput v-model="profileModel.name" id="name" name="name" required />
                </div>
                
                <div>
                    <label for="email" class="block mb-2 text-sm font-medium text-gray-900">Your email</label>
                    <VInput v-model="profileModel.email" id="email" name="email" type="email" required />
                </div>
                <div>
                    <label for="password" class="block mb-2 text-sm font-medium text-gray-900">Password</label>
                    <VInput 
                      v-model="profileModel.password" 
                      id="password" 
                      name="password" 
                      type="password" 
                      required
                    />
                </div>

                <div>
                    <label for="role" class="block mb-2 text-sm font-medium text-gray-900">Select Role</label>
                    <VSelect id="roleName" name="roleName" v-model="profileModel.roleName" required>
                      <option value="" disabled>Select Role</option>
                      <option value="ACCOMMODATION_OWNER">Accomodation Owner</option>
                      <option value="FLIGHT_AIRLINE">Flight Airline</option>
                      <option value="CUSTOMER">Customer</option>
                      <option value="TOUR_PACKAGE_VENDOR">Tour Package Vendor</option>
                      <option value="RENTAL_VENDOR">Rental Vendor</option>
                    </VSelect>
                </div>

                <!-- Field Phone -->
                <div v-if="profileModel.roleName === 'RENTAL_VENDOR'">
                  <label class="block mb-2 text-sm font-medium text-gray-900">Phone</label>
                  <VInput
                    id="phone"
                    v-model="profileModel.phone"
                    placeholder="Phone number"
                    required
                  />
                </div>

                <!-- Field List of Locations -->
                <div v-if="profileModel.roleName === 'RENTAL_VENDOR'">
                  <label class="block mb-2 text-sm font-medium text-gray-900">List of Locations</label>

                  <div v-for="(loc, index) in profileModel.listOfLocations" :key="index" class="flex items-center gap-2 mb-2">
                    <VInput
                      id="listOfLocations"
                      v-model="profileModel.listOfLocations[index]!"
                      placeholder="Enter a location"
                      required
                    />

                    <!-- Remove field button -->
                    <button
                      type="button"
                      class="text-red-600"
                      @click="profileModel.listOfLocations.splice(index, 1)"
                      v-if="profileModel.listOfLocations.length > 1"
                    >
                      ×
                    </button>
                  </div>

                  <!-- Add field button -->
                  <button
                    type="button"
                    class="px-2 py-1 text-sm bg-gray-200 rounded"
                    @click="profileModel.listOfLocations.push('')"
                  >
                    + Add Location
                  </button>
                </div>


                <div>
                    <label for="gender" class="block mb-2 text-sm font-medium text-gray-900">Select Gender</label>
                    <VSelect id="gender" name="gender" v-model="profileModel.gender" required>
                      <option value="">Select Gender</option>
                      <option :value="true">Male</option>
                      <option :value="false">Female</option>
                    </VSelect>
                </div>
                
                
                <button type="submit" class="w-full text-white bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center" :disabled="userProfileStore.loading">
            
                  Create an account
                </button>
                <p class="text-sm font-light text-gray-500">
                  Already have an account?
                  <RouterLink
                    to="/login"
                    class="font-medium text-blue-600 hover:underline"
                  >
                    Login here
                  </RouterLink>
                </p>
              </form>
          </div>
      </div>
  </div>
</section>
</template>


