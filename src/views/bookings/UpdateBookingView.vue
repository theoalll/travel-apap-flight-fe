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
            <div><Label class="text-muted-foreground">Flight Number</Label><p class="font-semibold">{{ flight.flightNumber }}</p></div>
            <div><Label class="text-muted-foreground">Route</Label><p class="font-semibold">{{ flight.originAirport.code }} &rarr; {{ flight.destinationAirport.code }}</p></div>
            <div><Label class="text-muted-foreground">Departure</Label><p class="font-semibold">{{ formatDate(flight.departureTime) }}</p></div>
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

      <PassengerSelectionCard
        v-model:passengerCount="passengerCount"
        v-model:selectedPassengerIds="selectedPassengerIds"
        :all-passengers-list="allPassengersList"
      />

      <div v-if="allPassengersSelected" class="space-y-8">
        <BookingFlightDetails
          v-if="flight"
          title="Booking Details"
          :flight="flight"
          :selected-passengers="fullySelectedPassengers"
          v-model="departureAssignment"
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
      
      <Card class="rounded-2xl">
        <CardHeader>
          <CardTitle class="text-xl flex items-center gap-2">
            <CreditCard class="h-5 w-5" />
            Price Summary
          </CardTitle>
        </CardHeader>
        <CardContent class="space-y-2">
          <div class="flex justify-between items-center text-lg">
            <span class="text-muted-foreground">
              Price ({{ formatCurrency(selectedClassPrice) }} x {{ passengerCount }})
            </span>
            <span class="font-semibold">{{ formatCurrency(totalPrice) }}</span>
          </div>
          <Separator class="my-2" />
          <div class="flex justify-between items-center text-2xl font-bold pt-2">
            <span>New Grand Total</span>
            <span class="text-primary">{{ formatCurrency(totalPrice) }}</span>
          </div>
        </CardContent>
      </Card>

      <footer class="flex justify-end gap-3 pt-4 sticky bottom-0 py-4 bg-background/80 backdrop-blur border-t z-10">
        <Button type="button" variant="outline" size="lg" @click="router.push('/bookings')">Cancel</Button>
        <Button type="submit" size="lg" :disabled="isSaving || !allPassengersSelected">
          <Loader2 v-if="isSaving" class="h-4 w-4 mr-2 animate-spin" />
          Save Changes
        </Button>
      </footer>
    </form>
  </main>
</template>

<script setup lang="ts">
// --- TAMBAHKAN 'nextTick' ---
import { ref, computed, onMounted, watch, nextTick } from 'vue' 
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { toast } from 'vue-sonner'

// Stores
import { useFlightStore } from '@/stores/flight.store'
import { useBookingStore } from '@/stores/booking.store'
import { usePassengerStore } from '@/stores/passenger.store'
import { useSeatStore } from '@/stores/seat.store'

// Types
import type { FlightResponseDTO } from '@/interfaces/flight.interface'
// --- GANTI BookingRequestDTO MENJADI UpdateBookingDTO ---
import type { UpdateBookingDTO } from '@/interfaces/booking.interface'
import type { PassengerResponseDTO } from '@/interfaces/passenger.interface'

// Components
import PassengerSelectionCard from '@/components/bookings/PassengerSelectionCard.vue'
import BookingFlightDetails from '@/components/bookings/BookingFlightDetails.vue'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator' 
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, User, Users, ArrowLeft, Plane, CreditCard, AlertTriangle } from 'lucide-vue-next' 

// --- Interface Internal ---
interface PassengerSelection {
  passengerId: string | null
  seatId: number | null
}
interface BookingState {
  classFlightId: number | null
  seatAssignments: (number | null)[]
}
const createDefaultBookingState = (count: number): BookingState => ({
  classFlightId: null,
  seatAssignments: Array.from({ length: count }, () => ({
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
// --- INISIALISASI DENGAN 0 AGAR KONSISTEN DENGAN ARRAY KOSONG ---
const passengerCount = ref(0) 
const selectedPassengerIds = ref<(string | null)[]>([])
const departureAssignment = ref<BookingState>({
  classFlightId: null,
  seatAssignments: []
})

// --- Computed ---
const allPassengersList = computed(() => passengerStore.passengers)
const allPassengersSelected = computed(() => {
  if (passengerCount.value === 0) return false
  if (selectedPassengerIds.value.length !== passengerCount.value) return false
  return selectedPassengerIds.value.every(id => id !== null)
})
const fullySelectedPassengers = computed((): PassengerResponseDTO[] => {
  if (!allPassengersSelected.value) return []
  return selectedPassengerIds.value.map(id => {
    return allPassengersList.value.find(p => p.id === id)!
  })
})

// Computed untuk Harga
const selectedClass = computed(() => {
  if (!flight.value || !departureAssignment.value.classFlightId) return null
  return flight.value.classes.find(cls => cls.id === departureAssignment.value.classFlightId)
})
const selectedClassPrice = computed(() => selectedClass.value?.price || 0)
const totalPrice = computed(() => selectedClassPrice.value * passengerCount.value)

// --- Watchers ---
watch(passengerCount, (newCount, oldCount) => {
  // Guard ini sekarang akan bekerja sesuai harapan
  if (isPageLoading.value) return 

  const newSelectedIds = Array(newCount).fill(null)
  const newDepSeats = Array(newCount).fill(null)

  for (let i = 0; i < Math.min(newCount, oldCount); i++) {
    newSelectedIds[i] = selectedPassengerIds.value[i]
    newDepSeats[i] = departureAssignment.value.seatAssignments[i]
  }

  selectedPassengerIds.value = newSelectedIds
  departureAssignment.value.seatAssignments = newDepSeats
})

// --- Lifecycle (Diperbarui) ---
onMounted(async () => {
  isPageLoading.value = true
  if (!bookingId.value) {
    toast.error('Booking ID not found.')
    router.push('/bookings')
    return
  }

  try {
    // 1. Fetch data paralel
    const [bookingData, _] = await Promise.all([
      bookingStore.getBookingById(bookingId.value),
      passengerStore.fetchPassengers()
    ])

    if (!bookingData) {
      toast.error('Booking data not found.')
      router.push('/bookings')
      return
    }

    // 2. Fetch flight & data kursi
    const [flightData, allSeatsForThisFlight] = await Promise.all([
      flightStore.getFlightById(bookingData.flightId),
      seatStore.fetchSeatsByFlight(bookingData.flightId)
    ])
    
    if (!flightData) {
      toast.error('Flight data associated with this booking not found.')
      router.push('/bookings')
      return
    }

    // 3. Populate Form (Tunda setting passengerCount.value)
    flight.value = flightData
    contactEmail.value = bookingData.contactEmail
    contactPhone.value = bookingData.contactPhone
    
    // 4. Populate Class, Penumpang, dan Kursi
    const classId = flightData.classes.find(c => c.classType === bookingData.classFlight)?.id ?? null
    const passengerIdsInBooking = bookingData.passengerList.map(p => p.id)
    const seatAssignments: (number | null)[] = []
    const passengerSeatsMap = new Map<string, number | null>()

    allSeatsForThisFlight.forEach(seat => {
      if (seat.passengerId && passengerIdsInBooking.includes(seat.passengerId) && seat.classFlightId === classId) {
          passengerSeatsMap.set(seat.passengerId, seat.id);
      }
    });

    const passengerIds: (string | null)[] = []
    bookingData.passengerList.forEach(pax => {
        passengerIds.push(pax.id)
        seatAssignments.push(passengerSeatsMap.get(pax.id) || null)
    });
    
    // Paskan ukuran array
    while (passengerIds.length < bookingData.passengerCount) {
      passengerIds.push(null)
      seatAssignments.push(null)
    }

    // 5. Set state array
    selectedPassengerIds.value = passengerIds
    departureAssignment.value = {
      classFlightId: classId,
      seatAssignments: seatAssignments
    }

    // 6. BARU SET passengerCount.value
    passengerCount.value = bookingData.passengerCount

    // 7. Tunggu watcher (yang di-queue) selesai
    await nextTick()
    // Titik ini: Watcher telah berjalan, dan di-block oleh (isPageLoading.value === true)

  } catch (error: any) {
    toast.error(error.message || 'Failed to load booking data.')
  } finally {
    // 8. BARU set isPageLoading = false
    isPageLoading.value = false
  }
})

// --- Methods ---

function validateForm(): boolean {
  if (!contactEmail.value || !contactPhone.value) {
    toast.error('Please fill in contact information.')
    return false
  }
  if (!allPassengersSelected.value) {
    toast.error('Please select all passengers.')
    return false
  }
  
  const dep = departureAssignment.value
  if (!dep.classFlightId) {
    toast.error('Please select a class for the flight.')
    return false
  }
  if (dep.seatAssignments.some(seat => seat === null)) {
    toast.error('Please select seats for all passengers.')
    return false
  }

  // Cek duplikat passenger
  const passengerIds = selectedPassengerIds.value
  if (new Set(passengerIds).size !== passengerIds.length) {
    toast.error(`Duplicate passenger selection detected.`)
    return false
  }
  // Cek duplikat seat
  const seatIds = dep.seatAssignments
  if (new Set(seatIds).size !== seatIds.length) {
    toast.error(`Duplicate seat selection detected.`)
    return false
  }
  return true
}

async function handleSubmitBooking() {
  if (!validateForm()) return
  
  isSaving.value = true

  // Buat payload sesuai UpdateBookingDTO
  const payload: UpdateBookingDTO = {
    id: bookingId.value,
    classFlightId: departureAssignment.value.classFlightId!,
    contactEmail: contactEmail.value,
    contactPhone: contactPhone.value,
    passengerCount: passengerCount.value,
    passangerSeatList: selectedPassengerIds.value.map((paxId, index) => ({
      passengerId: paxId!,
      seatId: departureAssignment.value.seatAssignments[index]!
    }))
  }

  // Validasi akhir jika jumlah payload tidak sesuai
  if (payload.passangerSeatList.length !== passengerCount.value) {
      toast.error("Data penumpang tidak lengkap. Harap periksa kembali.");
      isSaving.value = false;
      return;
  }

  try {
    const result = await bookingStore.updateBooking(payload)
    if (result) {
      toast.success('Booking updated successfully!')
      router.push(`/bookings/${bookingId.value}`) // Kembali ke halaman detail
    }
  } catch (error: any) {
    toast.error(error.message || 'An error occurred while saving.')
  } finally {
    isSaving.value = false
  }
}

// --- Helper Functions ---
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
        day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    })
}
</script>