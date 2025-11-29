<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-semibold tracking-tight flex items-center gap-2">
        <Clock class="h-5 w-5 text-primary" />
        Upcoming Flight Reminders
      </h2>
      <Badge variant="outline" class="text-xs font-normal">
        Next 24 Hours
      </Badge>
    </div>

    <div 
      v-if="!loading && reminders.length === 0" 
      class="flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-2xl bg-muted/30 text-muted-foreground"
    >
      <Plane class="h-8 w-8 mb-2 opacity-50" />
      <p>No upcoming flights available.</p>
    </div>

    <div v-else-if="loading" class="flex gap-4 overflow-hidden">
      <div v-for="n in 3" :key="n" class="w-[350px] h-[200px] bg-muted/50 rounded-2xl animate-pulse shrink-0" />
    </div>

    <div v-else class="relative group">
      <div class="flex gap-4 overflow-x-auto pb-4 -mx-1 px-1 snap-x scrollbar-hide">
        <Card 
          v-for="flight in reminders" 
          :key="flight.flightNumber"
          class="min-w-[320px] max-w-[350px] snap-center rounded-2xl border-muted hover:border-primary/50 transition-colors shadow-sm"
        >
          <CardHeader class="pb-3">
            <div class="flex justify-between items-start">
              <div>
                <CardTitle class="text-lg font-bold text-primary">{{ flight.flightNumber }}</CardTitle>
                <CardDescription class="text-xs">{{ flight.airlineName }}</CardDescription>
              </div>
              <Badge :variant="getStatusVariant(flight.status)">
                {{ getStatusLabel(flight.status) }}
              </Badge>
            </div>
          </CardHeader>
          
          <CardContent class="space-y-4 pb-3">
            <div class="flex items-center justify-between text-sm">
              <div class="font-semibold">{{ flight.origin }}</div>
              <ArrowRight class="h-4 w-4 text-muted-foreground" />
              <div class="font-semibold">{{ flight.destination }}</div>
            </div>

            <div class="bg-muted/40 p-2.5 rounded-lg space-y-1.5">
              <div class="flex items-center gap-2 text-sm">
                <CalendarDays class="h-4 w-4 text-primary" />
                <span class="font-medium">{{ formatDate(flight.departureTime) }}</span>
              </div>
              
              <div class="flex items-center gap-2 text-xs text-amber-600 font-medium">
                <Timer class="h-3.5 w-3.5" />
                <span>Departs in {{ calculateTimeRemaining(flight.departureTime) }}</span>
              </div>
            </div>

            <div class="flex gap-2">
              <Badge variant="secondary" class="bg-green-100 text-green-700 hover:bg-green-200 border-green-200">
                {{ flight.totalPaidBookings }} Paid
              </Badge>
              <Badge variant="secondary" class="bg-yellow-100 text-yellow-700 hover:bg-yellow-200 border-yellow-200">
                {{ flight.totalUnpaidBookings }} Unpaid
              </Badge>
            </div>
          </CardContent>

          <CardFooter class="pt-0 gap-2">
            <Button 
              variant="outline" 
              class="flex-1 text-xs h-9" 
              @click="viewBookings(flight.flightNumber)"
            >
              <Users class="h-3.5 w-3.5 mr-1.5" />
              Bookings
            </Button>
            <Button 
              class="flex-1 text-xs h-9" 
              @click="viewDetail(flight.flightNumber)"
            >
              Details
              <ChevronRight class="h-3.5 w-3.5 ml-1" />
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import type { PropType } from 'vue'
import type { FlightScheduleReminderDTO } from '@/interfaces/flight.interface'

// Components
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Clock, Plane, ArrowRight, CalendarDays, Timer, Users, ChevronRight } from 'lucide-vue-next'

const props = defineProps({
  reminders: {
    type: Array as PropType<FlightScheduleReminderDTO[]>,
    default: () => []
  },
  loading: {
    type: Boolean,
    default: false
  }
})

const router = useRouter()

// --- Navigation ---
function viewBookings(flightNumber: string) {
  router.push({ path: '/bookings', query: { flightNumber } })
}

function viewDetail(flightNumber: string) {
  router.push(`/flight/${flightNumber}`)
}

// --- Helpers ---
function formatDate(dateString: string) {
  return new Date(dateString).toLocaleString('id-ID', {
    day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
  })
}

// --- NEW: Calculate Duration Client-Side ---
function calculateTimeRemaining(departureTimeStr: string) {
  if (!departureTimeStr) return '-'

  const departure = new Date(departureTimeStr).getTime()
  const now = new Date().getTime()
  const diffMs = departure - now

  if (diffMs <= 0) return 'Departed'

  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))

  let result = ''
  if (days > 0) result += `${days}d `
  if (hours > 0) result += `${hours}h `
  result += `${minutes}m`

  return result.trim()
}

function getStatusLabel(status: number) {
  switch (status) {
    case 1: return 'Scheduled';
    case 2: return 'In Flight';
    case 4: return 'Delayed';
    default: return 'Unknown';
  }
}

function getStatusVariant(status: number) {
  switch (status) {
    case 1: return 'default'; // Scheduled
    case 4: return 'destructive'; // Delayed
    case 2: return 'secondary'; // In Flight
    default: return 'outline';
  }
}
</script>

<style scoped>
/* Hide scrollbar for cleaner look */
.scrollbar-hide::-webkit-scrollbar {
    display: none;
}
.scrollbar-hide {
    -ms-overflow-style: none;
    scrollbar-width: none;
}
</style>