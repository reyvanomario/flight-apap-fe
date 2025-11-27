<script setup lang="ts">
import { reactive, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useProfileStore } from '@/stores/profile/profile.store'
import { useAuthStore } from '@/stores/auth/auth.store'
import type { EndUserRequest } from '@/interfaces/profile.interface'
import VSelect from '@/components/common/VSelect.vue'
import VInput from '@/components/common/VInput.vue'
import { isSuperadmin } from '@/lib/rbac'

const route = useRoute()
const router = useRouter()
const profileStore = useProfileStore()
const authStore = useAuthStore()

const id = route.params.id as string

const profileModel = reactive<EndUserRequest & { 
  username: string; 
  password: string; 
  roleName: string;
  saldo?: number;
  phone?: string;
  listOfLocations?: string[];
}>({
  name: '',
  email: '',
  gender: true,
  username: '',
  password: '',
  roleName: '',
  saldo: 0,
  phone: '',
  listOfLocations: ['']
})


const isOwnProfile = computed(() => authStore.user?.id === id)

onMounted(async () => {
  const existingUser = await profileStore.getProfileById(id)

  if (!existingUser) {
    router.replace('/profiles')
    return
  }

  // Map data dari response ke form model
  profileModel.name = existingUser.name || ''
  profileModel.username = existingUser.username || ''
  profileModel.email = existingUser.email || ''
  profileModel.roleName = existingUser.roleName || ''
  profileModel.gender = existingUser.gender === 'MALE' ? true : false
  
  // Hanya set saldo jika user adalah customer dan tersedia
  if (existingUser.roleName === 'CUSTOMER' && existingUser.saldo !== undefined) {
    profileModel.saldo = existingUser.saldo
  }

  if (existingUser.roleName === 'RENTAL_VENDOR' && existingUser.phone !== undefined && existingUser.listOfLocations !== undefined) {
    profileModel.phone = existingUser.phone
    profileModel.listOfLocations = existingUser.listOfLocations
  }
})

const updateProfile = async () => {
  // Siapkan payload dari profileModel
  const bodyRequest = {
    id: id,
    name: profileModel.name,
    email: profileModel.email,
    gender: profileModel.gender,
    username: profileModel.username,
    roleName: profileModel.roleName,
    // Password hanya dikirim jika diisi dan user adalah pemilik
    password: isOwnProfile.value && profileModel.password ? profileModel.password : undefined,
    // Saldo hanya dikirim jika superadmin dan user adalah customer
    saldo: isSuperadmin() && profileModel.roleName === 'CUSTOMER' ? profileModel.saldo : undefined,
    phone: profileModel.roleName === 'RENTAL_VENDOR' ? profileModel.phone : undefined,
    listOfLocations: profileModel.roleName === 'RENTAL_VENDOR' ? profileModel.listOfLocations : undefined
  }

  const result = await profileStore.updateProfile(bodyRequest)

  if (result) {
    router.push(`/profiles/${id}`)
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
            Update User Profile
          </h1>
          <form @submit.prevent="updateProfile" class="space-y-4 md:space-y-6" action="#">
            <!-- Form fields tetap sama -->
            <div>
              <label for="username" class="block mb-2 text-sm font-medium text-gray-900">Username</label>
              <VInput 
                v-model="profileModel.username" 
                id="username" 
                name="username" 
                required
                :disabled="!isSuperadmin && !isOwnProfile"
              />
            </div>

            <div>
              <label for="name" class="block mb-2 text-sm font-medium text-gray-900">Name</label>
              <VInput 
                v-model="profileModel.name" 
                id="name" 
                name="name" 
                required
                :disabled="!isSuperadmin && !isOwnProfile"
              />
            </div>
            
            <div>
              <label for="email" class="block mb-2 text-sm font-medium text-gray-900">Email</label>
              <VInput 
                v-model="profileModel.email" 
                id="email" 
                name="email" 
                type="email" 
                required
                :disabled="!isSuperadmin && !isOwnProfile"
              />
            </div>

            <!-- Password Field - Hanya untuk pemilik -->
            <div v-if="isOwnProfile">
              <label for="password" class="block mb-2 text-sm font-medium text-gray-900">
                New Password (optional)
              </label>
              <VInput 
                v-model="profileModel.password" 
                id="password" 
                name="password" 
                type="password" 
                placeholder="Leave empty to keep current password"
              />
              <p class="text-sm text-gray-500 mt-1">
                Only you can change your password
              </p>
            </div>

            
            <div>
              <label class="block mb-2 text-sm font-medium text-gray-900">Current Role</label>
              <div class="bg-gray-100 px-3 py-2 rounded-lg text-gray-700">
                {{ profileModel.roleName }}
              </div>
            </div>

            <!-- Saldo Field - Hanya untuk customer dan superadmin -->
            <div v-if="profileModel.roleName === 'CUSTOMER' && isSuperadmin()">
              <label for="saldo" class="block mb-2 text-sm font-medium text-gray-900">Saldo</label>
              <VInput 
                v-model="profileModel.saldo!" 
                id="saldo" 
                name="saldo" 
                type="number" 
                min="0"
                required
              />
              <p class="text-sm text-gray-500 mt-1">
                Only superadmin can update saldo
              </p>
            </div>

            <div v-if="profileModel.roleName === 'RENTAL_VENDOR'">
              <label for="saldo" class="block mb-2 text-sm font-medium text-gray-900">Phone</label>
              <VInput 
                v-model="profileModel.phone!" 
                id="phone" 
                name="phone" 
                type="string" 
              />
            </div>

            <!-- Field List of Locations -->
                <div v-if="profileModel.roleName === 'RENTAL_VENDOR'">
                  <label class="block mb-2 text-sm font-medium text-gray-900">List of Locations</label>

                  <div v-for="(loc, index) in profileModel.listOfLocations" :key="index" class="flex items-center gap-2 mb-2">
                    <VInput
                      id="listOfLocations"
                      v-model="profileModel.listOfLocations![index]!"
                      placeholder="Enter a location"
                      required
                    />

                    <!-- Remove field button -->
                    <button
                      type="button"
                      class="text-red-600"
                      @click="profileModel.listOfLocations!.splice(index, 1)"
                      v-if="profileModel.listOfLocations!.length > 1"
                    >
                      ×
                    </button>
                  </div>

                  <!-- Add field button -->
                  <button
                    type="button"
                    class="px-2 py-1 text-sm bg-gray-200 rounded"
                    @click="profileModel.listOfLocations!.push('')"
                  >
                    + Add Location
                  </button>
                </div>

            <div>
              <label for="gender" class="block mb-2 text-sm font-medium text-gray-900">Gender</label>
              <VSelect id="gender" name="gender" v-model="profileModel.gender" required>
                <option value="">Select Gender</option>
                <option :value="true">Male</option>
                <option :value="false">Female</option>
              </VSelect>
            </div>
            
            <button 
              type="submit" 
              class="w-full text-white bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center" 
              :disabled="profileStore.loading"
            >
              <span v-if="profileStore.loading">Updating...</span>
              <span v-else>Update Profile</span>
            </button>
            
            <p class="text-sm font-light text-gray-500">
              <RouterLink
                to="/profiles"
                class="font-medium text-blue-600 hover:underline"
              >
                Back to profiles
              </RouterLink>
            </p>
          </form>
        </div>
      </div>
    </div>
  </section>
</template>