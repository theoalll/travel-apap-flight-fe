<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label' // Pastikan Label diimport
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select'
import type { RegisterRequestDto } from '@/interfaces/auth/auth.interface.ts'
import { authService } from '@/services/auth/auth.service.ts'
import { toast } from 'vue-sonner'
import { useRouter } from 'vue-router'

const router = useRouter()

const registerRequestDto = ref<RegisterRequestDto>({
  email: '',
  password: '',
  username: '',
  name: '',
  gender: '',
  role: '',
});
const confirmPassword = ref('');

const emailErrors = ref<string[]>([]);
const passwordErrors = ref<string[]>([]);
const confirmPasswordErrors = ref<string[]>([]);
const usernameErrors = ref<string[]>([]);
const nameErrors = ref<string[]>([]);

// --- Logic Validasi Terpisah agar bisa dipanggil manual ---
const validateEmail = () => {
  const val = registerRequestDto.value.email;
  emailErrors.value = [];
  if (!val) return emailErrors.value.push("Email is required!");
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(val)) emailErrors.value.push("Email format is invalid!");
}

const validatePassword = () => {
  const val = registerRequestDto.value.password;
  passwordErrors.value = [];
  if (!val) return passwordErrors.value.push("Password is required!");
  if (val.length < 8) passwordErrors.value.push("Password must have at least 8 characters");
  if (val.length > 20) passwordErrors.value.push("Password must have at most 20 characters");
  if (!/[a-z]/.test(val)) passwordErrors.value.push("At least one lowercase letter");
  if (!/[A-Z]/.test(val)) passwordErrors.value.push("At least one uppercase letter");
  if (!/\d/.test(val)) passwordErrors.value.push("At least one number");
}

const validateConfirmPassword = () => {
  confirmPasswordErrors.value = [];
  if (confirmPassword.value !== registerRequestDto.value.password) {
    confirmPasswordErrors.value.push("Passwords do not match!");
  }
}

const validateUsername = () => {
  const val = registerRequestDto.value.username;
  usernameErrors.value = [];
  if (!val) return usernameErrors.value.push("Username is required!");
  if (val.length < 6) usernameErrors.value.push("Min 6 characters");
  if (val.length > 20) usernameErrors.value.push("Max 20 characters");
  if (!/^[a-z.]+$/.test(val)) usernameErrors.value.push("Only lowercase letters and dots allowed");
}

const validateName = () => {
  const val = registerRequestDto.value.name;
  nameErrors.value = [];
  if (!val) return nameErrors.value.push("Name is required!");
  if (val.length < 3) nameErrors.value.push("Min 3 characters");
  if (val.length > 30) nameErrors.value.push("Max 30 characters");
  if (!/^[a-zA-Z ]+$/.test(val)) nameErrors.value.push("Only alphabets and spaces allowed");
}

// --- Computed ---
const passwordStrength = computed(() => {
  const pwd = registerRequestDto.value.password;
  if (!pwd) return null;
  let score = 0;
  if (pwd.length >= 8) score++;
  if (pwd.length >= 12) score++;
  if (/[a-z]/.test(pwd)) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/\d/.test(pwd)) score++;
  if (/[@$!%*?&.]/.test(pwd)) score++;

  if (score <= 2) return { label: "Weak", color: "text-red-500" };
  if (score <= 4) return { label: "Medium", color: "text-yellow-500" };
  return { label: "Strong", color: "text-green-600" };
});

// --- Watchers ---
watch(() => registerRequestDto.value.email, validateEmail);
watch(() => registerRequestDto.value.password, () => {
  validatePassword();
  if (confirmPassword.value) validateConfirmPassword();
});
watch(confirmPassword, validateConfirmPassword);
watch(() => registerRequestDto.value.username, validateUsername);
watch(() => registerRequestDto.value.name, validateName);

// --- Handlers ---
const handleRegister = async () => {
  // 1. Trigger semua validasi secara manual untuk memastikan input tidak kosong
  validateEmail();
  validatePassword();
  validateConfirmPassword();
  validateUsername();
  validateName();

  // 2. Cek apakah ada error
  if (
    emailErrors.value.length ||
    passwordErrors.value.length ||
    confirmPasswordErrors.value.length ||
    usernameErrors.value.length ||
    nameErrors.value.length
  ) {
    toast.error("Please fix the errors before registering!");
    return;
  }

  // 3. Validasi Role dan Gender (karena Select mungkin belum terpilih)
  if (!registerRequestDto.value.gender) {
    toast.error("Please select a gender!");
    return;
  }
  if (!registerRequestDto.value.role) {
    toast.error("Please select a role!");
    return;
  }

  // 4. Submit
  try {
    const res = await authService.register(registerRequestDto.value);
    // Periksa properti dari respons service Anda (sesuaikan dengan interface AuthResponse)
    // Asumsi di sini res memiliki success boolean atau langsung data
    if (res) { 
       // Jika authService mengembalikan object response murni
       // Sesuaikan kondisi ini dengan format return service Anda
       toast.success("Registration successful!");
       await router.replace('/login');
    }
  } catch (error: any) {
    toast.error(error.message || "Registration failed");
  }
}
</script>

<template>
  <main class="min-h-screen bg-gray-50 flex items-center justify-center px-6 py-12">
    <section class="w-full max-w-md bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
      <header class="text-center py-6 px-4">
        <h1 class="text-2xl font-semibold tracking-wide">Create an Account</h1>
        <p class="text-sm opacity-90 mt-1">Join us and get started today</p>
      </header>

      <div class="p-8">
        <form @submit.prevent="handleRegister" class="flex flex-col gap-8">

          <div>
            <h2 class="text-lg font-semibold text-gray-700 mb-3">Credentials</h2>
            <div class="flex flex-col gap-5">
              
              <div class="grid w-full items-center gap-1.5">
                <Label for="email">Email *</Label>
                <Input
                  id="email"
                  placeholder="e.g., superadmin@apap.com" 
                  v-model="registerRequestDto.email"
                />
                <p v-if="emailErrors.length" class="text-xs text-red-600">{{ emailErrors[0] }}</p>
              </div>

              <div class="grid w-full items-center gap-1.5">
                <Label for="password">Password *</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter password" 
                  v-model="registerRequestDto.password"
                />
                <div class="flex justify-between items-center">
                   <p v-if="passwordErrors.length" class="text-xs text-red-600">{{ passwordErrors[0] }}</p>
                   <p v-else-if="passwordStrength" class="text-xs font-medium" :class="passwordStrength.color">
                    Strength: {{ passwordStrength.label }}
                  </p>
                </div>
              </div>

              <div class="grid w-full items-center gap-1.5">
                <Label for="confirm-password">Confirm Password *</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  placeholder="Confirm password" 
                  v-model="confirmPassword"
                />
                <p v-if="confirmPasswordErrors.length" class="text-xs text-red-600">{{ confirmPasswordErrors[0] }}</p>
              </div>
            </div>
          </div>

          <hr class="border-gray-200" />

          <div>
            <h2 class="text-lg font-semibold text-gray-700 mb-3">
              Additional Information
            </h2>
            <div class="flex flex-col gap-5">
              
              <div class="grid w-full items-center gap-1.5">
                <Label for="username">Username *</Label>
                <Input
                  id="username"
                  v-model="registerRequestDto.username"
                  placeholder="Enter username" 
                />
                <p v-if="usernameErrors.length" class="text-xs text-red-600">{{ usernameErrors[0] }}</p>
              </div>

              <div class="grid w-full items-center gap-1.5">
                <Label for="name">Name *</Label>
                <Input
                  id="name"
                  placeholder="Enter name" 
                  v-model="registerRequestDto.name"
                />
                <p v-if="nameErrors.length" class="text-xs text-red-600">{{ nameErrors[0] }}</p>
              </div>

              <div class="grid w-full items-center gap-1.5">
                <Label>Gender *</Label>
                <Select v-model="registerRequestDto.gender">
                  <SelectTrigger>
                    <SelectValue placeholder="Select a gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MALE">Male</SelectItem>
                    <SelectItem value="FEMALE">Female</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div class="grid w-full items-center gap-1.5">
                <Label>Role *</Label>
                <Select v-model="registerRequestDto.role">
                  <SelectTrigger>
                    <SelectValue placeholder="Select a role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CUSTOMER">Customer</SelectItem>
                    <SelectItem value="TOUR_PACKAGE_VENDOR">Tour Package Vendor</SelectItem>
                    <SelectItem value="FLIGHT_AIRLINE">Flight Airline</SelectItem>
                    <SelectItem value="ACCOMMODATION_OWNER">Accommodation Owner</SelectItem>
                    <SelectItem value="RENTAL_VENDOR">Rental Vendor</SelectItem>
                    <SelectItem value="INSURANCE_PROVIDER">Insurance Provider</SelectItem>
                  </SelectContent>
                </Select>
              </div>

            </div>
          </div>

          <Button type="submit" class="w-full mt-2">
            Register
          </Button>
        </form>

        <div class="mt-6 text-center text-sm text-gray-600">
          Already have an account?
          <router-link
            to="/login"
            class="font-medium hover:underline"
          >
            Login here
          </router-link>
        </div>
      </div>
    </section>
  </main>
</template>