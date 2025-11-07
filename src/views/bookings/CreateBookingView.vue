<template>
  <main class="container max-w-5xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
    
    <header class="mb-8">
      <h1 class="text-3xl font-bold tracking-tight">Create Booking</h1>
      <p class="text-lg text-muted-foreground">Follow the steps to complete your flight booking.</p>

      <div class="flex items-center gap-4 mt-6">
        <div class="flex-1">
          <Progress :model-value="progressPercent" class="h-2" />
        </div>
        <div class="text-sm font-medium text-primary">
          Step {{ step }} of 2
        </div>
      </div>
    </header>

    <div v-if="isPageLoading" class="flex justify-center items-center h-96">
      <Loader2 class="h-12 w-12 animate-spin text-primary" />
      <span class="ml-4 text-lg text-muted-foreground">Loading flight & passenger data...</span>
    </div>

    <section v-else-if="step === 1 && !isPageLoading" class="space-y-8">
      <Card class="rounded-2xl">
        <CardHeader>
          <CardTitle class="text-xl flex items-center gap-2">
            <User class="h-5 w-5" />
            Contact Information
          </CardTitle>
        </CardHeader>
        <CardContent class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="space-y-2">
            <Label for="email">Contact Email *</Label>
            <Input id="email" type="email" v-model="contactEmail" placeholder="your.email@example.com" />
          </div>
          <div class="space-y-2">
            <Label for="phone">Contact Phone *</Label>
            <Input id="phone" type="tel" v-model="contactPhone" placeholder="+62 812 3456 7890" />
          </div>
        </CardContent>
      </Card>

      <Card class="rounded-2xl">
        <CardHeader>
          <CardTitle class="text-xl flex items-center gap-2">
            <Users class="h-5 w-5" />
            Passenger Count
          </CardTitle>
        </CardHeader>
        <CardContent class="max-w-xs">
          <Label for="passengers">Number of Passengers (Max 10)</Label>
          <Select v-model.number="passengerCount">
            <SelectTrigger id="passengers">
              <SelectValue placeholder="Select count" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="n in 10" :key="n" :value="n">{{ n }} Passenger(s)</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <BookingFlightDetails
        v-if="departureFlight"
        title="Departure Flight Details"
        :flight="departureFlight"
        :passenger-count="passengerCount"
        :all-passengers-list="allPassengersList"
        v-model="departureBookingState"
      />

      <BookingFlightDetails
        v-if="returnFlight"
        title="Return Flight Details"
        :flight="returnFlight"
        :passenger-count="passengerCount"
        :all-passengers-list="allPassengersList"
        v-model="returnBookingState"
      />

      <footer class="flex justify-end gap-3 pt-4">
        <Button type="button" variant="outline" size="lg" @click="router.back()">Cancel</Button>
        <Button type="button" size="lg" @click="goToStep2">
          Next: Confirmation
          <ArrowRight class="h-4 w-4 ml-2" />
        </Button>
      </footer>
    </section>

    <section v-else-if="step === 2" class="space-y-8">
      <BookingConfirmation
        :contact-email="contactEmail"
        :contact-phone="contactPhone"
        :departure-flight="departureFlight"
        :return-flight="returnFlight"
        :departure-booking="departureBookingState"
        :return-booking="returnBookingState"
        :all-passengers-list="allPassengersList"
      />

      <footer class="flex justify-between gap-3 pt-4">
        <Button type="button" variant="outline" size="lg" @click="step = 1">
          <ArrowLeft class="h-4 w-4 mr-2" />
          Back to Details
        </Button>
        <Button type="button" size="lg" @click="handleSubmitBooking" :disabled="isBooking">
          <Loader2 v-if="isBooking" class="h-4 w-4 mr-2 animate-spin" />
          Confirm & Create Booking
        </Button>
      </footer>
    </section>

  </main>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'vue-sonner'

// Stores
import { useFlightStore } from '@/stores/flight.store'
import { useBookingStore } from '@/stores/booking.store'
import { usePassengerStore } from '@/stores/passenger.store' // <-- IMPORT BARU

// Types
import type { FlightResponseDTO } from '@/interfaces/flight.interface'
// PassengerResponseDTO akan diambil dari computed
import type { BookingRequestDTO } from '@/interfaces/booking.interface'

// Components
import BookingFlightDetails from '@/components/bookings/BookingFlightDetails.vue'
import BookingConfirmation from '@/components/bookings/BookingConfirmation.vue' 
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Progress } from '@/components/ui/progress'
import { Loader2, User, Users, ArrowRight, ArrowLeft } from 'lucide-vue-next'

// --- State & Router ---
const route = useRoute()
const router = useRouter()
const flightStore = useFlightStore()
const bookingStore = useBookingStore()
const passengerStore = usePassengerStore() // <-- INSTANSIASI STORE BARU

const step = ref(1)
const isLoading = ref(true) // Ini untuk loading flight
const isBooking = ref(false)

// --- Flight Data ---
const departureFlightId = ref<string | null>(null)
const returnFlightId = ref<string | null>(null)
const departureFlight = ref<FlightResponseDTO | null>(null)
const returnFlight = ref<FlightResponseDTO | null>(null)

// --- Form State ---
const contactEmail = ref('')
const contactPhone = ref('')
const passengerCount = ref(1)

// --- MOCK PASSENGER DATA (DIHAPUS) ---
// const allPassengersList = ref<PassengerResponseDTO[]>([...])

// --- PENGGANTI MOCK: Gunakan computed dari store ---
const allPassengersList = computed(() => passengerStore.passengers)

// --- Booking State ---
interface PassengerSelection {
  passengerId: string | null
  seatId: number | null
}
interface BookingState {
  classFlightId: number | null
  passengerSelections: PassengerSelection[]
}

const createDefaultBookingState = (count: number): BookingState => ({
  classFlightId: null,
  passengerSelections: Array.from({ length: count }, () => ({
    passengerId: null,
    seatId: null,
  })),
})

const departureBookingState = ref<BookingState>(createDefaultBookingState(1))
const returnBookingState = ref<BookingState>(createDefaultBookingState(1))

// --- Computed ---
const progressPercent = computed(() => (step.value === 1 ? 25 : 75))

// --- BUAT COMPUTED BARU UNTUK LOADING GABUNGAN ---
const isPageLoading = computed(() => isLoading.value || passengerStore.loading)


// --- Watchers ---
watch(passengerCount, (newCount) => {
  departureBookingState.value = createDefaultBookingState(newCount)
  if (returnFlight.value) {
    returnBookingState.value = createDefaultBookingState(newCount)
  }
})

// --- Lifecycle ---
onMounted(async () => {
  isLoading.value = true // Mulai loading
  
  // 1. Ambil data penumpang (paralel)
  try {
    await passengerStore.fetchPassengers()
  } catch (err) {
    toast.error("Failed to load passenger list.")
  }

  // 2. Ambil data flight
  departureFlightId.value = route.query.flightId as string | null ?? route.query.departureFlightId as string | null
  returnFlightId.value = route.query.returnFlightId as string | null

  if (!departureFlightId.value) {
    toast.error('No flight selected.')
    router.push('/flight/all')
    return
  }

  try {
    const depFlight = await flightStore.getFlightById(departureFlightId.value)
    if (depFlight) {
      departureFlight.value = depFlight
    } else {
      throw new Error('Departure flight not found.')
    }

    if (returnFlightId.value) {
      const retFlight = await flightStore.getFlightById(returnFlightId.value)
      if (retFlight) {
        returnFlight.value = retFlight
      } else {
        throw new Error('Return flight not found.')
      }
    }
  } catch (error: any) {
    toast.error(error.message || 'Failed to load flight data.')
    router.push('/flight/all')
  } finally {
    isLoading.value = false // Selesai loading flight
  }
})

// --- Methods ---
function validateStep1(): boolean {
  if (!contactEmail.value || !contactPhone.value) {
    toast.error('Please fill in contact information.')
    return false
  }
  
  const validateBooking = (state: BookingState, flightName: string): boolean => {
    if (!state.classFlightId) {
      toast.error(`Please select a flight class for ${flightName}.`)
      return false
    }
    for (let i = 0; i < state.passengerSelections.length; i++) {
      const pax = state.passengerSelections[i]
      if (!pax.passengerId) {
        toast.error(`Please select Passenger ${i + 1} for ${flightName}.`)
        return false
      }
      if (!pax.seatId) {
        toast.error(`Please select a seat for Passenger ${i + 1} (${flightName}).`)
        return false
      }
    }
    // Cek duplikat passenger
    const passengerIds = state.passengerSelections.map(p => p.passengerId)
    if (new Set(passengerIds).size !== passengerIds.length) {
      toast.error(`Duplicate passenger selection detected for ${flightName}.`)
      return false
    }
    // Cek duplikat seat
    const seatIds = state.passengerSelections.map(p => p.seatId)
    if (new Set(seatIds).size !== seatIds.length) {
      toast.error(`Duplicate seat selection detected for ${flightName}.`)
      return false
    }
    return true
  }

  if (!validateBooking(departureBookingState.value, 'Departure Flight')) return false
  if (returnFlight.value && !validateBooking(returnBookingState.value, 'Return Flight')) return false

  return true
}

function goToStep2() {
  if (validateStep1()) {
    step.value = 2
    window.scrollTo(0, 0)
  }
}

async function handleSubmitBooking() {
  if (isBooking.value) return
  isBooking.value = true
  
  try {
    // 1. Create Departure Booking
    const depPayload = createPayload(departureBookingState.value, departureFlight.value!.flightNumber)
    const depResult = await bookingStore.createBooking(depPayload)
    if (!depResult) {
      throw new Error('Failed to create departure booking.')
    }
    toast.success(`Booking ${depResult.id} created successfully!`)

    // 2. Create Return Booking (if exists)
    if (returnFlight.value) {
      const retPayload = createPayload(returnBookingState.value, returnFlight.value!.flightNumber)
      const retResult = await bookingStore.createBooking(retPayload)
      if (!retResult) {
        // Handle partial success? (e.g., delete departure booking)
        throw new Error('Failed to create return booking.')
      }
      toast.success(`Booking ${retResult.id} created successfully!`)
    }

    toast.info('Redirecting to your bookings...')
    await new Promise(r => setTimeout(r, 1000))
    router.push('/bookings')

  } catch (error: any) {
    toast.error(error.message || 'An error occurred during booking.')
  } finally {
    isBooking.value = false
  }
}

function createPayload(state: BookingState, flightId: string): BookingRequestDTO {
  return {
    flightId: flightId,
    classFlightId: state.classFlightId!,
    contactEmail: contactEmail.value,
    contactPhone: contactPhone.value,
    passengerCount: passengerCount.value,
    passangerSeatList: state.passengerSelections.map(p => ({
      passengerId: p.passengerId!,
      seatId: p.seatId!,
    })),
  }
}
</script>