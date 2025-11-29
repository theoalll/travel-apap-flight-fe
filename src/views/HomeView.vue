<template>
  <main class="container max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
    <div class="space-y-8">

      <header class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 class="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Plane class="h-7 w-7 text-primary" />
            Flight Management System
          </h1>
          <p class="text-lg text-muted-foreground">
            Real-time flight operations and booking management dashboard.
          </p>
        </div>
        <div class="flex items-center gap-2 flex-shrink-0">
          <Button asChild size="lg" class="hidden sm:flex">
            <RouterLink to="/airplanes">
              <PlaneTakeoff class="h-4 w-4 mr-2" />
              Manage Airplanes
            </RouterLink>
          </Button>
          <Button
            variant="outline"
            size="lg"
            @click="fetchDashboardData"
            :disabled="isLoading"
          >
            <RefreshCw :class="['h-4 w-4 mr-2', isLoading ? 'animate-spin' : '']" />
            Refresh Data
          </Button>
        </div>
      </header>

      <div>
        <Badge variant="secondary" class="rounded-lg">
          <span class="relative flex h-2 w-2 mr-2">
            <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
            <span class="relative inline-flex rounded-full h-2 w-2 bg-sky-500"></span>
          </span>
          Last updated: {{ lastUpdatedText }}
        </Badge>
      </div>

      <section class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card class="rounded-2xl">
          <CardHeader class="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle class="text-sm font-medium text-muted-foreground">
              Active Flights Today
            </CardTitle>
            <Plane class="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <div class="text-4xl font-bold">
              {{ isLoading ? '...' : stats.activeFlightToday }}
            </div>
            <p class="text-sm text-muted-foreground">
              Scheduled & In-Flight
            </p>
          </CardContent>
        </Card>

        <Card class="rounded-2xl">
          <CardHeader class="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle class="text-sm font-medium text-muted-foreground">
              Bookings Today
            </CardTitle>
            <BookCopy class="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <div class="text-4xl font-bold">
              {{ isLoading ? '...' : stats.bookingMadeToday }}
            </div>
            <p class="text-sm text-muted-foreground">
              New reservations made
            </p>
          </CardContent>
        </Card>

        <Card class="rounded-2xl">
          <CardHeader class="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle class="text-sm font-medium text-muted-foreground">
              Total Airlines
            </CardTitle>
            <Building2 class="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <div class="text-4xl font-bold">
              {{ isLoading ? '...' : stats.airlineRegistered }}
            </div>
            <p class="text-sm text-muted-foreground">
              Registered carriers
            </p>
          </CardContent>
        </Card>
      </section>

      <section class="space-y-4">
        <h2 class="text-2xl font-semibold tracking-tight">
          ⚡ Quick Actions
        </h2>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          
          <RouterLink v-for="action in quickActions" :key="action.name" :to="action.href">
            <Card class="rounded-2xl hover:bg-muted/50 transition-colors group h-full">
              <CardHeader class="flex flex-row items-center justify-between space-y-0">
                <div class="space-y-1">
                  <CardTitle class="text-lg flex items-center gap-2">
                    <component :is="action.icon" class="h-5 w-5 text-primary" />
                    {{ action.name }}
                  </CardTitle>
                  <CardDescription>
                    {{ action.description }}
                  </CardDescription>
                </div>
                <ArrowRight class="h-5 w-5 text-muted-foreground group-hover:translate-x-1 transition-transform" />
              </CardHeader>
            </Card>
          </RouterLink>
          
        </div>
      </section>

    </div>

    <div class="container max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <div class="space-y-8">
        
        <header class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          </header>

        <section v-if="canViewReminders" class="pt-4 border-t">
          <FlightReminderList 
            :reminders="reminders" 
            :loading="isLoadingReminders" 
          />
        </section>

      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, markRaw } from 'vue'
import { RouterLink } from 'vue-router'
import type { HomeDTO } from '@/interfaces/helper/home.interface'
import { useHomeStore } from '@/stores/home.store'

import { useAuthStore } from '@/stores/auth.store'
import { useFlightStore } from '@/stores/flight.store'
import type { FlightScheduleReminderDTO } from '@/interfaces/flight.interface'
import FlightReminderList from '@/components/flights/FlightReminderList.vue'

// Shadcn/ui Components
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

// Icons
import {
  Plane,
  RefreshCw,
  BookCopy,
  Building2,
  PlaneTakeoff,
  FileCog,
  BookOpenCheck,
  ArrowRight
} from 'lucide-vue-next'


const stats = ref<HomeDTO>({
  activeFlightToday: 0,
  bookingMadeToday: 0,
  airlineRegistered: 0,
})
const isLoading = ref(false)
const lastUpdated = ref(new Date())
const homeStore = useHomeStore()
const authStore = useAuthStore()
const flightStore = useFlightStore()

// State
const reminders = ref<FlightScheduleReminderDTO[]>([])
const isLoadingReminders = ref(false)

// Computed
const role = computed(() => authStore.currentEndUser?.role)
const canViewReminders = computed(() => ['SUPERADMIN', 'FLIGHT_AIRLINE'].includes(role.value || ''))

// --- Quick Actions Definition ---
const quickActions = [
  {
    name: 'Manage Airplanes',
    description: 'View and manage aircraft fleet.',
    href: '/airplanes',
    icon: markRaw(Plane),
  },
  {
    name: 'Register Airplane',
    description: 'Add new aircraft to fleet.',
    href: '/airplanes/create',
    icon: markRaw(PlaneTakeoff),
  },
  {
    name: 'Manage Flights',
    description: 'Flight management and scheduling.',
    href: '/flight/all',
    icon: markRaw(FileCog),
  },
  {
    name: 'View Bookings',
    description: 'Manage and view all flight bookings.',
    href: '/bookings',
    icon: markRaw(BookOpenCheck),
  },
]

const lastUpdatedText = computed(() => {
  return lastUpdated.value.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
})

async function fetchDashboardData() {
  isLoading.value = true
  
  const result = await homeStore.fetchData();
  if (result) {
    stats.value = result;
  }

  lastUpdated.value = new Date()
  isLoading.value = false
}

async function fetchReminders() {
  if (!canViewReminders.value) return
  
  isLoadingReminders.value = true
  // Ambil reminder untuk 24 jam ke depan
  const data = await flightStore.fetchFlightReminders(24)
  if (data) {
    reminders.value = data
  }
  isLoadingReminders.value = false
}

onMounted(() => {
  fetchDashboardData();
  fetchReminders();
})
</script>

<style scoped>
</style>