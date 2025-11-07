<template>
  <main class="container max-w-5xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
    
    <header class="mb-8">
      <RouterLink to="/bookings" class="flex items-center text-sm text-primary hover:underline mb-2">
        <ArrowLeft class="h-4 w-4 mr-1" />
        Back to All Bookings
      </RouterLink>
      <h1 class="text-3xl font-bold tracking-tight">Update Booking</h1>
      <p class="text-lg text-muted-foreground">
        Booking ID: <span class="font-semibold text-foreground">{{ bookingId }}</span>
      </p>
    </header>

    <div v-if="isPageLoading" class="flex justify-center items-center h-96">
      <Loader2 class="h-12 w-12 animate-spin text-primary" />
      <span class="ml-4 text-lg text-muted-foreground">Loading booking data...</span>
    </div>

    <form v-else class="space-y-8" @submit.prevent="handleSubmitBooking">
      
      <Card class="rounded-2xl bg-muted/50">
        <CardHeader>
          <CardTitle class="text-xl flex items-center gap-2">
            <Plane class="h-5 w-5" />
            Flight Information (Read-Only)
          </CardTitle>
        </CardHeader>
        <CardContent v-if="flight" class="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <Label class="text-muted-foreground">Flight Number</Label>
            <p class="font-semibold">{{ flight.flightNumber }}</p>
          </div>
          <div>
            <Label class="text-muted-foreground">Route</Label>
            <p class="font-semibold">{{ flight.originAirport.code }} &rarr; {{ flight.destinationAirport.code }}</p>
          </div>
          <div>
            <Label class="text-muted-foreground">Departure</Label>
            <p class="font-semibold">{{ formatDate(flight.departureTime) }}</p>
          </div>
        </CardContent>
      </Card>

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
        v-if="flight"
        title="Booking Details"
        :flight="flight"
        :passenger-count="passengerCount"
        :all-passengers-list="allPassengersList"
        v-model="bookingFlightState"
      />

      <footer class="flex justify-end gap-3 pt-4 sticky bottom-0 py-4 bg-background/80 backdrop-blur border-t z-10">
        <Button type="button" variant="outline" size="lg" @click="router.push('/bookings')">Cancel</Button>
        <Button type="submit" size="lg" :disabled="isSaving">
          <Loader2 v-if="isSaving" class="h-4 w-4 mr-2 animate-spin" />
          Save Changes
        </Button>
      </footer>
    </form>
  </main>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { toast } from 'vue-sonner'

// Stores
import { useFlightStore } from '@/stores/flight.store'
import { useBookingStore } from '@/stores/booking.store'
import { usePassengerStore } from '@/stores/passenger.store'
import { useSeatStore } from '@/stores/seat.store'

// Types
import type { FlightResponseDTO } from '@/interfaces/flight.interface'
import type { BookingRequestDTO } from '@/interfaces/booking.interface' // Menggunakan BookingRequestDTO
import type { PassengerResponseDTO } from '@/interfaces/passenger.interface'

// Components
import BookingFlightDetails from '@/components/bookings/BookingFlightDetails.vue'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Loader2, User, Users, ArrowLeft, Plane } from 'lucide-vue-next'

// --- Interface Internal ---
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

// --- State & Router ---
const route = useRoute()
const router = useRouter()
const flightStore = useFlightStore()
const bookingStore = useBookingStore()
const passengerStore = usePassengerStore()
const seatStore = useSeatStore()

const bookingId = ref(route.params.id as string)
const isPageLoading = ref(true)
const isSaving = ref(false)

// --- Flight Data ---
const flight = ref<FlightResponseDTO | null>(null)

// --- Form State ---
const contactEmail = ref('')
const contactPhone = ref('')
const passengerCount = ref(1)
const bookingFlightState = ref<BookingState>(createDefaultBookingState(1))

// --- Computed ---
const allPassengersList = computed(() => passengerStore.passengers)

// --- Watchers ---
// Menangani penambahan/pengurangan penumpang
watch(passengerCount, (newCount, oldCount) => {
  if (isPageLoading.value) return // Jangan jalankan saat inisialisasi

  const currentSelections = bookingFlightState.value.passengerSelections
  if (newCount > oldCount) {
    // Tambah slot penumpang baru
    for (let i = 0; i < newCount - oldCount; i++) {
      currentSelections.push({ passengerId: null, seatId: null })
    }
  } else {
    // Kurangi penumpang dari belakang
    currentSelections.splice(newCount)
  }
})

// --- Lifecycle ---
onMounted(async () => {
  isPageLoading.value = true
  if (!bookingId.value) {
    toast.error('Booking ID not found.')
    router.push('/bookings')
    return
  }

  try {
    // 1. Fetch semua data secara paralel
    const [bookingData, _] = await Promise.all([
      bookingStore.getBookingById(bookingId.value),
      passengerStore.fetchPassengers() // Ambil daftar semua penumpang
    ])

    if (!bookingData) {
      toast.error('Booking data not found.')
      router.push('/bookings')
      return
    }

    // 2. Fetch data flight & kursi (tergantung data booking)
    const [flightData, allSeatsForThisFlight] = await Promise.all([
      flightStore.getFlightById(bookingData.flightId),
      seatStore.fetchSeatsByFlight(bookingData.flightId)
    ])
    
    if (!flightData) {
      toast.error('Flight data associated with this booking not found.')
      router.push('/bookings')
      return
    }

    // 3. Populate Form
    flight.value = flightData
    contactEmail.value = bookingData.contactEmail
    contactPhone.value = bookingData.contactPhone
    passengerCount.value = bookingData.passengerCount

    // 4. Populate Class & Passenger/Seat Selections
    const classId = flightData.classes.find(c => c.classType === bookingData.classFlight)?.id ?? null
    
    const passengerIdsInBooking = bookingData.passengerList.map(p => p.id)

    const selections = passengerIdsInBooking.map(paxId => {
      // Temukan kursi yang dipesan penumpang ini DI PENERBANGAN INI
      const seat = allSeatsForThisFlight.find(s => 
        s.passengerId === paxId && 
        s.classFlightId === classId // Pastikan kursinya di kelas yang benar
      )
      
      return {
        passengerId: paxId,
        seatId: seat ? seat.id : null
      }
    })

    // Pastikan jumlahnya sesuai
    while (selections.length < passengerCount.value) {
      selections.push({ passengerId: "", seatId: null });
    }

    bookingFlightState.value = {
      classFlightId: classId,
      passengerSelections: selections
    }

  } catch (error: any) {
    toast.error(error.message || 'Failed to load booking data.')
  } finally {
    isPageLoading.value = false
  }
})

// --- Methods ---

function validateForm(): boolean {
  if (!contactEmail.value || !contactPhone.value) {
    toast.error('Please fill in contact information.')
    return false
  }
  
  const state = bookingFlightState.value
  if (!state.classFlightId) {
    toast.error(`Please select a flight class.`)
    return false
  }
  for (let i = 0; i < state.passengerSelections.length; i++) {
    const pax = state.passengerSelections[i]
    if (!pax.passengerId) {
      toast.error(`Please select Passenger ${i + 1}.`)
      return false
    }
    if (!pax.seatId) {
      toast.error(`Please select a seat for Passenger ${i + 1}.`)
      return false
    }
  }
  // Cek duplikat passenger
  const passengerIds = state.passengerSelections.map(p => p.passengerId)
  if (new Set(passengerIds).size !== passengerIds.length) {
    toast.error(`Duplicate passenger selection detected.`)
    return false
  }
  // Cek duplikat seat
  const seatIds = state.passengerSelections.map(p => p.seatId)
  if (new Set(seatIds).size !== seatIds.length) {
    toast.error(`Duplicate seat selection detected.`)
    return false
  }
  return true
}

async function handleSubmitBooking() {
  if (!validateForm()) return
  
  isSaving.value = true

  // Buat payload sesuai BookingRequestDTO
  const payload: BookingRequestDTO = {
    id: bookingId.value,
    classFlightId: bookingFlightState.value.classFlightId!,
    contactEmail: contactEmail.value,
    contactPhone: contactPhone.value,
    passengerCount: passengerCount.value,
    passangerSeatList: bookingFlightState.value.passengerSelections.map(p => ({
      passengerId: p.passengerId!,
      seatId: p.seatId!
    }))
  }

  try {
    // Panggil action updateBooking (yang sudah diperbaiki)
    const result = await bookingStore.updateBooking(payload)
    if (result) {
      toast.success('Booking updated successfully!')
      router.push('/bookings')
    } else {
      // Toast error akan ditampilkan oleh store
    }
  } catch (error: any) {
    toast.error(error.message || 'An error occurred while saving.')
  } finally {
    isSaving.value = false
  }
}

function formatDate(dateString: string) {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleString('id-ID', {
        day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    })
}
</script>