<template>
  <header class="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
    <div class="container flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
      
      <div class="flex items-center gap-6">
        <RouterLink to="/" class="flex items-center gap-2">
          <Plane class="h-6 w-6 text-primary" />
          <span class="font-bold text-lg hidden sm:inline-block">Flight Management</span>
        </RouterLink>

        <NavigationMenu class="hidden md:flex" v-if="isLoggedIn">
          <NavigationMenuList>
            <NavigationMenuItem v-for="link in navigationLinks" :key="link.name">
              <NavigationMenuLink asChild>
                <RouterLink
                  :to="link.href"
                  :active-class="'text-primary font-medium'"
                  class="px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-primary"
                >
                  {{ link.name }}
                </RouterLink>
              </NavigationMenuLink>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      </div>

      <div class="flex items-center gap-4">
        
        <div class="hidden md:flex items-center gap-4">
          <template v-if="isLoggedIn">
            <div class="text-sm font-medium">
              Hi, {{ authStore.currentEndUser?.username }}
            </div>
            <Button variant="destructive" size="sm" @click="handleLogout">
              <LogOut class="h-4 w-4 mr-2" />
              Logout
            </Button>
          </template>
          <template v-else>
            <Button asChild variant="ghost" size="sm">
              <RouterLink to="/login">Login</RouterLink>
            </Button>
            <Button asChild size="sm">
              <RouterLink to="/register">Register</RouterLink>
            </Button>
          </template>
        </div>

        <div class="md:hidden">
          <Sheet v-model:open="isSheetOpen">
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu class="h-5 w-5" />
                <span class="sr-only">Toggle Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" class="w-[300px] sm:w-[400px]">
              <SheetHeader class="mb-6">
                <SheetTitle>
                  <span class="flex items-center gap-2 text-lg">
                    <Plane class="h-6 w-6 text-primary" />
                    Flight Management
                  </span>
                </SheetTitle>
              </SheetHeader>
              
              <nav class="flex flex-col gap-3">
                <template v-if="isLoggedIn">
                  <div class="px-3 py-2 text-sm font-medium text-muted-foreground border-b mb-2">
                    Signed in as: <span class="text-foreground">{{ authStore.currentEndUser?.username }}</span>
                  </div>
                  
                  <RouterLink
                    v-for="link in navigationLinks"
                    :key="`mobile-${link.name}`"
                    :to="link.href"
                    :active-class="'text-primary font-medium bg-secondary rounded-md'"
                    class="px-3 py-2 text-lg text-muted-foreground transition-colors hover:text-primary"
                    @click="isSheetOpen = false"
                  >
                    {{ link.name }}
                  </RouterLink>

                  <Button variant="destructive" class="mt-4 w-full justify-start" @click="handleLogout">
                    <LogOut class="h-4 w-4 mr-2" />
                    Logout
                  </Button>
                </template>

                <template v-else>
                  <Button asChild variant="outline" class="w-full justify-start" @click="isSheetOpen = false">
                    <RouterLink to="/login">Login</RouterLink>
                  </Button>
                  <Button asChild class="w-full justify-start" @click="isSheetOpen = false">
                    <RouterLink to="/register">Register</RouterLink>
                  </Button>
                </template>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>

    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { Plane, Menu, LogOut } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth.store' // Import Auth Store
import { getAccessToken, getCurrentEndUser } from '@/lib/auth'

// Shadcn/ui Components
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, } from '@/components/ui/sheet'
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from '@/components/ui/navigation-menu'

const router = useRouter()
const authStore = useAuthStore()
const isSheetOpen = ref(false)

// Cek status login
// Menggunakan computed agar reaktif terhadap perubahan state di store
const isLoggedIn = computed(() => !!authStore.accessToken && !!authStore.currentEndUser)
const role = getCurrentEndUser()?.role;

// Definisi link navigasi
var navigationLinks = [
  { name: 'Flights', href: '/flight/all' },
  { name: 'Flight Bookings', href: '/bookings' },
  { name: 'My Bills', href: '/bill' }, // Menambahkan link Bills
]

if (role != 'CUSTOMER') {
  navigationLinks = [
    { name: 'Home', href: '/' },
    { name: 'Airplanes', href: '/airplanes' },
    { name: 'Flights', href: '/flight/all' },
    { name: 'Flight Bookings', href: '/bookings' },
    { name: 'My Bills', href: '/bill' }, // Menambahkan link Bills
  ]
}

// Hydrate store saat komponen di-mount jika halaman di-refresh
onMounted(() => {
  const token = getAccessToken()
  const user = getCurrentEndUser()
  if (token && user && !authStore.accessToken) {
    authStore.accessToken = token
    authStore.currentEndUser = user
  }
})

async function handleLogout() {
  await authStore.logout()
  isSheetOpen.value = false
  router.push('/login')
}
</script>

<style scoped>
</style>