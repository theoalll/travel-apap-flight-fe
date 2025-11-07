<template>
  <div class="space-y-6">
    
    <Card class="rounded-2xl">
      <CardHeader>
        <CardTitle class="text-xl flex items-center gap-2">
          <User class="h-5 w-5" />
          Contact Information
        </CardTitle>
      </CardHeader>
      <CardContent class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
        <div>
          <Label class="text-muted-foreground">Email Address</Label>
          <p class="font-semibold">{{ contactEmail }}</p>
        </div>
        <div>
          <Label class="text-muted-foreground">Phone Number</Label>
          <p class="font-semibold">{{ contactPhone }}</p>
        </div>
      </CardContent>
    </Card>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      
      <Card v-if="departureFlight && departureBooking" class="rounded-2xl">
        <CardHeader>
          <CardTitle class="text-xl flex items-center gap-2">
            <Plane class="h-5 w-5" />
            Departure Flight
          </CardTitle>
          <CardDescription>
            {{ departureFlight.originAirport.code }} &rarr; {{ departureFlight.destinationAirport.code }}
          </CardDescription>
        </CardHeader>
        <CardContent class="space-y-3 text-sm">
          <div>
            <Label class="text-muted-foreground">Flight</Label>
            <p class="font-semibold">{{ departureFlight.flightNumber }}</p>
          </div>
          <div>
            <Label class="text-muted-foreground">Departure</Label>
            <p class="font-semibold">{{ formatDate(departureFlight.departureTime) }}</p>
          </div>
          <div>
            <Label class="text-muted-foreground">Selected Class</Label>
            <p class="font-semibold">{{ departureClass?.classType || 'N/A' }}</p>
          </div>
        </CardContent>
      </Card>

      <Card v-if="returnFlight && returnBooking" class="rounded-2xl">
        <CardHeader>
          <CardTitle class="text-xl flex items-center gap-2">
            <PlaneLanding class="h-5 w-5" />
            Return Flight
          </CardTitle>
           <CardDescription>
            {{ returnFlight.originAirport.code }} &rarr; {{ returnFlight.destinationAirport.code }}
          </CardDescription>
        </CardHeader>
        <CardContent class="space-y-3 text-sm">
          <div>
            <Label class="text-muted-foreground">Flight</Label>
            <p class="font-semibold">{{ returnFlight.flightNumber }}</p>
          </div>
          <div>
            <Label class="text-muted-foreground">Departure</Label>
            <p class="font-semibold">{{ formatDate(returnFlight.departureTime) }}</p>
          </div>
          <div>
            <Label class="text-muted-foreground">Selected Class</Label>
            <p class="font-semibold">{{ returnClass?.classType || 'N/A' }}</p>
          </div>
        </CardContent>
      </Card>
    </div>

    <Card class="rounded-2xl">
      <CardHeader>
        <CardTitle class="text-xl flex items-center gap-2">
          <Users class="h-5 w-5" />
          Passenger List ({{ passengerCount }} person)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div class="divide-y">
          <div
            v-for="(pax, index) in departureBooking.passengerSelections"
            :key="pax.passengerId ?? `pax-${index}`"
            class="py-3"
            >
            <p class="text-base font-semibold">
              Passenger {{ index + 1 }}: {{ getPassengerName(pax.passengerId) }}
            </p>
            <div class="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span>Passport: {{ getPassengerPassport(pax.passengerId) }}</span>
              <span>Dep. Seat ID: {{ pax.seatId }}</span>
              <span v-if="returnBooking">
                Return Seat ID: {{ returnBooking.passengerSelections[index]?.seatId }}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card class="rounded-2xl">
      <CardHeader>
        <CardTitle class="text-xl flex items-center gap-2">
          <CreditCard class="h-5 w-5" />
          Price Summary
        </CardTitle>
      </CardHeader>
      <CardContent class="space-y-2">
        <div class="flex justify-between items-center text-lg">
          <span class="text-muted-foreground">Departure ({{ formatCurrency(departureClass?.price || 0) }} x {{ passengerCount }})</span>
          <span class="font-semibold">{{ formatCurrency(departureTotal) }}</span>
        </div>
        <div v-if="returnFlight" class="flex justify-between items-center text-lg">
          <span class="text-muted-foreground">Return ({{ formatCurrency(returnClass?.price || 0) }} x {{ passengerCount }})</span>
          <span class="font-semibold">{{ formatCurrency(returnTotal) }}</span>
        </div>
        
        <Separator class="my-2" />

        <div class="flex justify-between items-center text-2xl font-bold pt-2">
          <span>Grand Total</span>
          <span class="text-primary">{{ formatCurrency(grandTotal) }}</span>
        </div>
      </CardContent>
    </Card>

  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { PropType } from 'vue'

// Types
import type { FlightResponseDTO } from '@/interfaces/flight.interface'
import type { PassengerResponseDTO } from '@/interfaces/passenger.interface'

// Components
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { User, Users, Plane, PlaneLanding, CreditCard } from 'lucide-vue-next'

// --- Interface for v-model (diterima dari parent) ---
interface PassengerSelection {
  passengerId: string | null
  seatId: number | null
}
interface BookingState {
  classFlightId: number | null
  passengerSelections: PassengerSelection[]
}

// --- Props ---
const props = defineProps({
  contactEmail: {
    type: String,
    required: true
  },
  contactPhone: {
    type: String,
    required: true
  },
  departureFlight: {
    type: Object as PropType<FlightResponseDTO | null>,
    default: null
  },
  returnFlight: {
    type: Object as PropType<FlightResponseDTO | null>,
    default: null
  },
  departureBooking: {
    type: Object as PropType<BookingState>,
    required: true
  },
  returnBooking: {
    type: Object as PropType<BookingState>,
    required: true
  },
  allPassengersList: {
    type: Array as PropType<PassengerResponseDTO[]>,
    required: true
  }
})

// --- Computed ---
const passengerCount = computed(() => props.departureBooking.passengerSelections.length)

// Mendapatkan detail kelas yang dipilih
const departureClass = computed(() => {
  return props.departureFlight?.classes.find(
    cls => cls.id === props.departureBooking.classFlightId
  )
})
const returnClass = computed(() => {
  return props.returnFlight?.classes.find(
    cls => cls.id === props.returnBooking.classFlightId
  )
})

// Kalkulasi Harga
const departureTotal = computed(() => {
  return (departureClass.value?.price || 0) * passengerCount.value
})
const returnTotal = computed(() => {
  if (!props.returnFlight) return 0
  return (returnClass.value?.price || 0) * passengerCount.value
})
const grandTotal = computed(() => {
  return departureTotal.value + returnTotal.value
})

// --- Helper Functions ---
function getPassengerName(passengerId: string | null) {
  if (!passengerId) return 'N/A'
  return props.allPassengersList.find(p => p.id === passengerId)?.fullName || 'Unknown'
}

function getPassengerPassport(passengerId: string | null) {
  if (!passengerId) return 'N/A'
  return props.allPassengersList.find(p => p.id === passengerId)?.idPassport || 'Unknown'
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(value || 0)
}

function formatDate(dateString: string) {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    })
}
</script>