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

      <PassengerSelectionCard
        v-model:passengerCount="passengerCount"
        v-model:selectedPassengerIds="selectedPassengerIds"
        :all-passengers-list="allPassengersList"
      />

      <div v-if="allPassengersSelected" class="space-y-8">
          <Card v-if="departureFlight" class="rounded-2xl overflow-hidden">
            <CardHeader>
                <CardTitle class="text-xl">{{ departureFlight?.flightNumber }}</CardTitle>
                <CardDescription>{{ departureFlight?.airlineName }}</CardDescription>
            </CardHeader>
            <CardContent class="space-y-6">
                <div class="flex items-center justify-between">
                    <div class="text-left">
                        <h3 class="text-3xl font-bold">{{ departureFlight?.originAirport.code }}</h3>
                        <p class="text-muted-foreground">{{ departureFlight?.originAirport.name }}</p>
                        <p class="text-sm text-muted-foreground">{{ departureFlight?.originAirport.city }}, {{ departureFlight?.originAirport.country }}</p>
                    </div>
                    <div class="flex flex-col items-center flex-shrink-0 mx-4">
                        <Plane class="h-6 w-6 text-primary" />
                        <Badge variant="outline" class="mt-2">{{ departureFlight?.duration }}</Badge>
                    </div>
                    <div class="text-right">
                        <h3 class="text-3xl font-bold">{{ departureFlight?.destinationAirport.code }}</h3>
                        <p class="text-muted-foreground">{{ departureFlight?.destinationAirport.name }}</p>
                        <p class="text-sm text-muted-foreground">{{ departureFlight?.destinationAirport.city }}, {{ departureFlight?.destinationAirport.country }}</p>
                    </div>
                </div>
                
                <Separator />

                <div class="grid grid-cols-2 md:grid-cols-4 gap-6 text-sm">
                    <div class="flex items-start gap-3">
                        <CalendarDays class="h-5 w-5 text-primary mt-0.5" />
                        <div>
                            <h4 class="font-medium text-muted-foreground">Departure</h4>
                            <p class="font-semibold text-base">{{ formatDate(departureFlight?.departureTime) }}</p>
                        </div>
                    </div>
                    <div class="flex items-start gap-3">
                        <CalendarDays class="h-5 w-5 text-primary mt-0.5" />
                        <div>
                            <h4 class="font-medium text-muted-foreground">Arrival</h4>
                            <p class="font-semibold text-base">{{ formatDate(departureFlight?.arrivalTime) }}</p>
                        </div>
                    </div>
                    <div class="flex items-start gap-3">
                        <Building2 class="h-5 w-5 text-primary mt-0.5" />
                        <div>
                            <h4 class="font-medium text-muted-foreground">Terminal</h4>
                            <p class="font-semibold text-base">{{ departureFlight?.terminal }}</p>
                        </div>
                    </div>
                    <div class="flex items-start gap-3">
                        <DoorOpen class="h-5 w-5 text-primary mt-0.5" />
                        <div>
                            <h4 class="font-medium text-muted-foreground">Gate</h4>
                            <p class="font-semibold text-base">{{ departureFlight?.gate }}</p>
                        </div>
                    </div>
                    <div class="flex items-start gap-3">
                        <Briefcase class="h-5 w-5 text-primary mt-0.5" />
                        <div>
                            <h4 class="font-medium text-muted-foreground">Baggage</h4>
                            <p class="font-semibold text-base">{{ departureFlight?.baggageAllowance }} kg</p>
                        </div>
                    </div>
                    <div class="flex items-start gap-3">
                        <Wifi class="h-5 w-5 text-primary mt-0.5" />
                        <div>
                            <h4 class="font-medium text-muted-foreground">Facilities</h4>
                            <p class="font-semibold text-base">{{ departureFlight?.facilities }}</p>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
        <BookingFlightDetails
          v-if="departureFlight"
          title="Departure Flight Details"
          :flight="departureFlight"
          :selected-passengers="fullySelectedPassengers"
          v-model="departureAssignment"
        />

        <Card v-if="returnFlight" class="rounded-2xl overflow-hidden">
            <CardHeader>
                <CardTitle class="text-xl">{{ returnFlight?.flightNumber }}</CardTitle>
                <CardDescription>{{ returnFlight?.airlineName }}</CardDescription>
            </CardHeader>
            <CardContent class="space-y-6">
                <div class="flex items-center justify-between">
                    <div class="text-left">
                        <h3 class="text-3xl font-bold">{{ returnFlight?.originAirport.code }}</h3>
                        <p class="text-muted-foreground">{{ returnFlight?.originAirport.name }}</p>
                        <p class="text-sm text-muted-foreground">{{ returnFlight?.originAirport.city }}, {{ returnFlight?.originAirport.country }}</p>
                    </div>
                    <div class="flex flex-col items-center flex-shrink-0 mx-4">
                        <Plane class="h-6 w-6 text-primary" />
                        <Badge variant="outline" class="mt-2">{{ returnFlight?.duration }}</Badge>
                    </div>
                    <div class="text-right">
                        <h3 class="text-3xl font-bold">{{ returnFlight?.destinationAirport.code }}</h3>
                        <p class="text-muted-foreground">{{ returnFlight?.destinationAirport.name }}</p>
                        <p class="text-sm text-muted-foreground">{{ returnFlight?.destinationAirport.city }}, {{ returnFlight?.destinationAirport.country }}</p>
                    </div>
                </div>
                
                <Separator />

                <div class="grid grid-cols-2 md:grid-cols-4 gap-6 text-sm">
                    <div class="flex items-start gap-3">
                        <CalendarDays class="h-5 w-5 text-primary mt-0.5" />
                        <div>
                            <h4 class="font-medium text-muted-foreground">Departure</h4>
                            <p class="font-semibold text-base">{{ formatDate(returnFlight?.departureTime) }}</p>
                        </div>
                    </div>
                    <div class="flex items-start gap-3">
                        <CalendarDays class="h-5 w-5 text-primary mt-0.5" />
                        <div>
                            <h4 class="font-medium text-muted-foreground">Arrival</h4>
                            <p class="font-semibold text-base">{{ formatDate(returnFlight?.arrivalTime) }}</p>
                        </div>
                    </div>
                    <div class="flex items-start gap-3">
                        <Building2 class="h-5 w-5 text-primary mt-0.5" />
                        <div>
                            <h4 class="font-medium text-muted-foreground">Terminal</h4>
                            <p class="font-semibold text-base">{{ returnFlight?.terminal }}</p>
                        </div>
                    </div>
                    <div class="flex items-start gap-3">
                        <DoorOpen class="h-5 w-5 text-primary mt-0.5" />
                        <div>
                            <h4 class="font-medium text-muted-foreground">Gate</h4>
                            <p class="font-semibold text-base">{{ returnFlight?.gate }}</p>
                        </div>
                    </div>
                    <div class="flex items-start gap-3">
                        <Briefcase class="h-5 w-5 text-primary mt-0.5" />
                        <div>
                            <h4 class="font-medium text-muted-foreground">Baggage</h4>
                            <p class="font-semibold text-base">{{ returnFlight?.baggageAllowance }} kg</p>
                        </div>
                    </div>
                    <div class="flex items-start gap-3">
                        <Wifi class="h-5 w-5 text-primary mt-0.5" />
                        <div>
                            <h4 class="font-medium text-muted-foreground">Facilities</h4>
                            <p class="font-semibold text-base">{{ returnFlight?.facilities }}</p>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>

        <BookingFlightDetails
          v-if="returnFlight"
          title="Return Flight Details"
          :flight="returnFlight"
          :selected-passengers="fullySelectedPassengers"
          v-model="returnAssignment"
        />
      </div>
      <div v-else>
          <Alert variant="default" class="rounded-lg">
              <AlertTriangle class="h-4 w-4" />
              <AlertDescription>
                  Please select all passengers to proceed with seat assignment.
              </AlertDescription>
          </Alert>
      </div>

      <footer class="flex justify-end gap-3 pt-4">
        <Button type="button" variant="outline" size="lg" @click="router.back()">Cancel</Button>
        <Button type="button" size="lg" @click="goToStep2" :disabled="!allPassengersSelected">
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
        :selected-passengers="fullySelectedPassengers"
        :departure-assignment="departureAssignment"
        :return-assignment="returnAssignment"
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
import { usePassengerStore } from '@/stores/passenger.store'

// Types
import type { FlightResponseDTO } from '@/interfaces/flight.interface'
import type { PassengerResponseDTO } from '@/interfaces/passenger.interface'
import type { BookingRequestDTO } from '@/interfaces/booking.interface'

// Components
import PassengerSelectionCard from '@/components/bookings/PassengerSelectionCard.vue' // <-- KOMPONEN BARU
import BookingFlightDetails from '@/components/bookings/BookingFlightDetails.vue'
import BookingConfirmation from '@/components/bookings/BookingConfirmation.vue' 
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, User, Users, ArrowRight, ArrowLeft, AlertTriangle } from 'lucide-vue-next'
// Hapus Select, dll karena pindah ke PassengerSelectionCard
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'


// --- State & Router ---
const route = useRoute()
const router = useRouter()
const flightStore = useFlightStore()
const bookingStore = useBookingStore()
const passengerStore = usePassengerStore()

const step = ref(1)
const isLoading = ref(true)
const isBooking = ref(false)

// --- Flight Data ---
const departureFlight = ref<FlightResponseDTO | null>(null)
const returnFlight = ref<FlightResponseDTO | null>(null)

// --- Form State (Struktur Diubah) ---
const contactEmail = ref('')
const contactPhone = ref('')
const passengerCount = ref(1)

// Berisi UUID penumpang, null jika belum dipilih
const selectedPassengerIds = ref<(string | null)[]>(Array(1).fill(null))

// State untuk assignment per penerbangan
const departureAssignment = ref<{ classFlightId: number | null, seatAssignments: (number | null)[] }>({
  classFlightId: null,
  seatAssignments: Array(1).fill(null)
})
const returnAssignment = ref<{ classFlightId: number | null, seatAssignments: (number | null)[] }>({
  classFlightId: null,
  seatAssignments: Array(1).fill(null)
})

// --- Computed ---
const allPassengersList = computed(() => passengerStore.passengers)
const progressPercent = computed(() => (step.value === 1 ? 25 : 75))
const isPageLoading = computed(() => isLoading.value || passengerStore.loading)

// Cek apakah semua penumpang sudah dipilih
const allPassengersSelected = computed(() => {
  if (selectedPassengerIds.value.length === 0) return false
  return selectedPassengerIds.value.every(id => id !== null)
})

// Mengambil objek penuh penumpang yang dipilih
const fullySelectedPassengers = computed((): PassengerResponseDTO[] => {
  if (!allPassengersSelected.value) return []
  return selectedPassengerIds.value.map(id => {
    return allPassengersList.value.find(p => p.id === id)!
  })
})


// --- Watchers ---
// Menyesuaikan array state saat jumlah penumpang berubah
watch(passengerCount, (newCount, oldCount) => {
  const newSelectedIds = Array(newCount).fill(null)
  const newDepSeats = Array(newCount).fill(null)
  const newRetSeats = Array(newCount).fill(null)

  // Pertahankan data lama jika memungkinkan
  for (let i = 0; i < Math.min(newCount, oldCount); i++) {
    newSelectedIds[i] = selectedPassengerIds.value[i]
    newDepSeats[i] = departureAssignment.value.seatAssignments[i]
    newRetSeats[i] = returnAssignment.value.seatAssignments[i]
  }

  selectedPassengerIds.value = newSelectedIds
  departureAssignment.value.seatAssignments = newDepSeats
  if(returnFlight.value) {
    returnAssignment.value.seatAssignments = newRetSeats
  }
})

// --- Lifecycle ---
onMounted(async () => {
  isLoading.value = true
  
  // 1. Ambil data penumpang
  try {
    await passengerStore.fetchPassengers()
  } catch (err) {
    toast.error("Failed to load passenger list.")
  }

  // 2. Ambil data flight
  const departureFlightId = route.query.flightId as string | null ?? route.query.departureFlightId as string | null
  const returnFlightId = route.query.returnFlightId as string | null

  if (!departureFlightId) {
    toast.error('No flight selected.')
    router.push('/flight/all')
    return
  }

  try {
    const depFlight = await flightStore.getFlightById(departureFlightId)
    if (depFlight) {
      departureFlight.value = depFlight
    } else {
      throw new Error('Departure flight not found.')
    }

    if (returnFlightId) {
      const retFlight = await flightStore.getFlightById(returnFlightId)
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
    isLoading.value = false
  }
})

// --- Methods ---
function formatDate(dateString?: string) {
  return new Date(dateString).toLocaleString('id-ID', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
  })
}


// Validasi sebelum ke Step 2
function validateStep1(): boolean {
  if (!contactEmail.value || !contactPhone.value) {
    toast.error('Please fill in contact information.')
    return false
  }
  if (!allPassengersSelected.value) {
    toast.error('Please select all passengers.')
    return false
  }
  
  // Validasi assignment departure
  const dep = departureAssignment.value
  if (!dep.classFlightId) {
    toast.error('Please select a class for the departure flight.')
    return false
  }
  if (dep.seatAssignments.some(seat => seat === null)) {
    toast.error('Please select seats for all passengers on the departure flight.')
    return false
  }

  // Validasi assignment return (jika ada)
  if (returnFlight.value) {
    const ret = returnAssignment.value
    if (!ret.classFlightId) {
      toast.error('Please select a class for the return flight.')
      return false
    }
    if (ret.seatAssignments.some(seat => seat === null)) {
      toast.error('Please select seats for all passengers on the return flight.')
      return false
    }
  }
  return true
}

function goToStep2() {
  if (validateStep1()) {
    step.value = 2
    window.scrollTo(0, 0)
  }
}

// Membuat payload untuk 1 booking
function createPayload(
  flightId: string, 
  assignment: { classFlightId: number | null, seatAssignments: (number | null)[] }
): BookingRequestDTO {
  return {
    flightId: flightId,
    classFlightId: assignment.classFlightId!,
    contactEmail: contactEmail.value,
    contactPhone: contactPhone.value,
    passengerCount: passengerCount.value,
    passangerSeatList: selectedPassengerIds.value.map((paxId, index) => ({
      passengerId: paxId!,
      seatId: assignment.seatAssignments[index]!
    }))
  }
}

async function handleSubmitBooking() {
  if (isBooking.value) return
  if (!validateStep1()) return // Validasi ulang
  isBooking.value = true
  
  try {
    // 1. Buat Booking Keberangkatan
    const depPayload = createPayload(departureFlight.value!.flightNumber, departureAssignment.value)
    const depResult = await bookingStore.createBooking(depPayload)
    if (!depResult) {
      throw new Error('Failed to create departure booking.')
    }
    toast.success(`Booking ${depResult.id} created successfully!`)

    // 2. Buat Booking Pulang (jika ada)
    if (returnFlight.value) {
      const retPayload = createPayload(returnFlight.value!.flightNumber, returnAssignment.value)
      const retResult = await bookingStore.createBooking(retPayload)
      if (!retResult) {
        throw new Error('Failed to create return booking.')
      }
      toast.success(`Booking ${retResult.id} created successfully!`)
    }

    toast.info('Redirecting to your bookings...')
    await new Promise(r => setTimeout(r, 1000))
    router.push('/bookings')

  } catch (error: any)
 {
    toast.error(error.message || 'An error occurred during booking.')
  } finally {
    isBooking.value = false
  }
}
</script>