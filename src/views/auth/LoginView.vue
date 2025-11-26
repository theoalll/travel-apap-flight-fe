<script setup lang="ts">
import { ref } from "vue";
import { useRouter, RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store.ts'
import { toast } from 'vue-sonner'

// Components
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Loader2 } from 'lucide-vue-next'

// Types
import type { LoginRequestDto } from "@/interfaces/auth/auth.interface.ts";

const loginRequestDto = ref<LoginRequestDto>({
  email: "",
  password: "",
});

const router = useRouter();
const authStore = useAuthStore();
const isLoading = ref(false);

const handleLogin = async () => {
  // Basic validation
  if (!loginRequestDto.value.email || !loginRequestDto.value.password) {
    toast.error("Please enter both email and password.");
    return;
  }

  isLoading.value = true;
  try {
    await authStore.login(loginRequestDto.value);
    
    // Cek state error di store setelah login attempt
    if (!authStore.error) {
      await router.replace("/");
    } else {
        // Jika store tidak otomatis menampilkan toast error, kita bisa tampilkan di sini
        // toast.error(authStore.error); 
    }
  } catch (error) {
    console.error("Login error:", error);
  } finally {
    isLoading.value = false;
  }
};
</script>

<template>
  <main class="min-h-screen bg-gray-50 flex items-center justify-center px-6 py-12">
    <section class="w-full max-w-md bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
      
      <header class="text-center py-6 px-4">
        <h1 class="text-2xl font-semibold tracking-wide">Welcome Back</h1>
        <p class="text-sm opacity-90 mt-1">Login to access your dashboard</p>
      </header>

      <div class="p-8">
        <form @submit.prevent="handleLogin" class="flex flex-col gap-6">
          
          <div class="grid w-full items-center gap-1.5">
            <Label for="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="name@example.com"
              v-model="loginRequestDto.email"
              :disabled="isLoading"
            />
          </div>

          <div class="grid w-full items-center gap-1.5">
            <Label for="password">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="Enter your password"
              v-model="loginRequestDto.password"
              :disabled="isLoading"
            />
          </div>

          <Button type="submit" class="w-full mt-2" :disabled="isLoading">
            <Loader2 v-if="isLoading" class="mr-2 h-4 w-4 animate-spin" />
            {{ isLoading ? 'Logging in...' : 'Login' }}
          </Button>
        </form>

        <div class="mt-6 text-center text-sm text-gray-600">
          Don't have an account?
          <RouterLink 
            to="/register" 
            class="font-medium hover:underline"
          >
            Register here
          </RouterLink>
        </div>
      </div>
    </section>
  </main>
</template>