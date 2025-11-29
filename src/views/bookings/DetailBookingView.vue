<template>
  <main class="container max-w-5xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
    
    <div v-if="isLoading" class="flex justify-center items-center h-96">
      <Loader2 class="h-12 w-12 animate-spin text-primary" />
      <span class="ml-4 text-lg text-muted-foreground">Loading booking details...</span>
    </div>

    <div v-else-if="!booking" class="text-center">
      <h2 class="text-2xl font-semibold text-destructive">Booking Not Found</h2>
      <p class="text-muted-foreground">The booking you are looking for does not exist.</p>
      <Button asChild class="mt-4">
        <RouterLink to="/bookings">
          <ArrowLeft class="h-4 w-4 mr-2" />
          Back to All Bookings
        </RouterLink>
      </Button>
    </div>

    <div v-else class="space-y-8">
      
      <header class="space-y-2">
        <RouterLink to="/bookings" class="flex items-center text-sm text-primary hover:underline">
          <ArrowLeft class="h-4 w-4 mr-1" />
          All Bookings
        </RouterLink>
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
          <div>
            <h1 class="text-3xl font-bold tracking-tight">Booking Details</h1>
            <p class="text-lg text-muted-foreground">{{ booking.id }}</p>
          </div>
          <Badge variant="outline" :class="getStatusClass(booking.status)" class="text-base px-4 py-1.5 rounded-lg w-fit">
            {{ getStatusText(booking.status) }}
          </Badge>
        </div>
      </header>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <div class="lg:col-span-2 space-y-6">
          
          <Card class="rounded-2xl">
            <CardHeader>
              <CardTitle class="text-xl flex items-center gap-2">
                <Plane class="h-5 w-5" />
                Flight Details
              </CardTitle>
            </CardHeader>
            <CardContent class="space-y-4">
              <div>
                <Label class="text-muted-foreground">Flight Number</Label>
                <p class="font-semibold text-lg">{{ booking.flightId }}</p>
              </div>
              
              <div class="flex items-center justify-between space-x-4">
                <div class="text-left">
                  <h3 class="text-2xl font-bold">{{ booking.originAirportCode }}</h3>
                  <p class="text-sm text-muted-foreground">{{ formatDate(booking.departureTime) }}</p>
                </div>
                <div class="flex flex-col items-center flex-shrink-0 mx-2">
                  <ArrowRight class="h-6 w-6 text-primary" />
                  <Badge variant="outline" class="mt-1">{{ booking.classFlight }}</Badge>
                </div>
                <div class="text-right">
                  <h3 class="text-2xl font-bold">{{ booking.destinationAirportCode }}</h3>
                  <p class="text-sm text-muted-foreground">{{ formatDate(booking.arrivalTime) }}</p>
                </div>
              </div>

              <Separator />

              <div class="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <Label class="text-muted-foreground">Terminal</Label>
                  <p class="font-semibold">{{ booking.terminal }}</p>
                </div>
                <div>
                  <Label class="text-muted-foreground">Gate</Label>
                  <p class="font-semibold">{{ booking.gate }}</p>
                </div>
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
            <CardContent class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label class="text-muted-foreground">Email Address</Label>
                <p class="font-semibold">{{ booking.contactEmail }}</p>
              </div>
              <div>
                <Label class="text-muted-foreground">Phone Number</Label>
                <p class="font-semibold">{{ booking.contactPhone }}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div class="lg:col-span-1 space-y-6">
          <Card class="rounded-2xl sticky top-20">
            <CardHeader>
              <CardTitle class="text-xl flex items-center gap-2">
                <CreditCard class="h-5 w-5" />
                Booking Summary
              </CardTitle>
            </CardHeader>
            <CardContent class="space-y-3">
              <div class="flex justify-between text-sm">
                <span class="text-muted-foreground">Passengers</span>
                <span class="font-medium">{{ booking.passengerCount }} person</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-muted-foreground">Booking Date</span>
                <span class="font-medium">{{ formatDate(booking.createdAt, true) }}</span>
              </div>
              
              <Separator />
              
              <div class="flex justify-between items-center pt-2">
                <span class="text-lg font-semibold">Total Price</span>
                <span class="text-2xl font-bold text-primary">{{ formatCurrency(booking.totalPrice) }}</span>
              </div>
            </CardContent>
            <CardFooter class="flex flex-col gap-2" v-if="canEditOrCancel">
              <Button v-if="booking.status === 2 || booking.status === 1" size="lg" class="w-full" asChild>
                <RouterLink :to="`/bookings/${booking.id}/update`">
                  <Pencil class="h-4 w-4 mr-2" />
                  Edit Booking
                </RouterLink>
              </Button>
              <Button v-if="(booking.status === 1) && (getFlightStatusById(booking.flightId) == 'Scheduled'  || getFlightStatusById(booking.flightId) == 'Delayed')" size="lg" variant="destructive" class="w-full" @click="isCancelModalOpen = true">
                <XCircle class="h-4 w-4 mr-2" />
                Cancel Booking
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>

      <Card class="rounded-2xl">
        <CardHeader>
          <CardTitle class="text-xl flex items-center gap-2">
            <Users class="h-5 w-5" />
            Passenger List
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Full Name</TableHead>
                <TableHead>Passport/ID</TableHead>
                <TableHead>Gender</TableHead>
                <TableHead>Seat Code(s)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="pax in booking.passengerList" :key="pax.id">
                <TableCell class="font-medium">{{ pax.fullName }}</TableCell>
                <TableCell>{{ pax.idPassport }}</TableCell>
                <TableCell>{{ getGenderText(pax.gender) }}</TableCell>
                <TableCell>
                  <Badge variant="outline">{{ pax.listSeatCode.join(', ') || 'N/A' }}</Badge>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>

    <VModal v-model="isCancelModalOpen" v-if="booking">
        <template #title>
            <div class="flex flex-col items-center gap-4 pt-4">
                <div class="h-16 w-16 rounded-full bg-red-100 flex items-center justify-center border-4 border-red-200">
                    <AlertTriangle class="h-8 w-8 text-destructive" />
                </div>
                <span class="text-2xl font-semibold">Confirm Cancellation</span>
            </div>
        </template>
        <template #default>
            <div class="space-y-4 text-center">
                <p class="text-muted-foreground text-lg">
                    Are you sure you want to cancel booking
                    <strong class="text-foreground">{{ booking.id }}</strong>?
                </p>
                <Alert variant="destructive" class="text-left rounded-lg">
                    <AlertTriangle class="h-5 w-5" />
                    <AlertDescription>
                        This action cannot be undone.
                    </AlertDescription>
                </Alert>
            </div>
        </template>
        <template #footer>
            <div class="grid grid-cols-2 gap-3 w-full">
                <Button variant="outline" size="lg" @click="isCancelModalOpen = false">Back</Button>
                <Button variant="destructive" size="lg" @click="handleCancelBooking" :disabled="isCancelling">
                    <Loader2 v-if="isCancelling" class="h-4 w-4 mr-2 animate-spin" />
                    Confirm Cancellation
                </Button>
            </div>
        </template>
    </VModal>

  </main>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { useBookingStore } from '@/stores/booking.store'
import { useFlightStore } from '@/stores/flight.store'
import { toast } from 'vue-sonner'

// Types
import type { BookingResponseDTO } from '@/interfaces/booking.interface'

// Komponen
import VModal from '@/components/common/VModal.vue'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Alert, AlertDescription } from '@/components/ui/alert'

// Icons
import {
  Loader2, ArrowLeft, Plane, ArrowRight, User, CreditCard,
  Users, Pencil, XCircle, AlertTriangle
} from 'lucide-vue-next'

// --- State & Stores ---
const route = useRoute()
const router = useRouter()
const bookingStore = useBookingStore()
const flightStore = useFlightStore()

const booking = ref<BookingResponseDTO | null>(null)
const isLoading = ref(true)
const isCancelModalOpen = ref(false)
const isCancelling = ref(false)

const bookingId = computed(() => route.params.id as string)

// --- Computed ---
const canEditOrCancel = computed(() => {
  if (!booking.value) return false
  return booking.value.status === 1 
})

// --- Data Fetching ---
onMounted(async () => {
  if (!bookingId.value) {
    toast.error('Invalid Booking ID.')
    router.push('/bookings')
    return
  }

  isLoading.value = true
  try {
    const data = await bookingStore.getBookingById(bookingId.value)
    if (data) {
      booking.value = data
    } else {
      toast.error(bookingStore.error || 'Booking not found.')
      router.push('/bookings')
    }
  } catch (error: any) {
    toast.error(error.message || 'Failed to fetch booking details.')
  } finally {
    isLoading.value = false
  }
})

// --- Methods ---

async function handleCancelBooking() {
    if (!booking.value) return;

    isCancelling.value = true
    try {
        await bookingStore.deleteBooking(booking.value.id)
        isCancelModalOpen.value = false
        router.push('/bookings')
    } catch (error) {
    } finally {
        isCancelling.value = false
    }
}

// --- Helper Functions ---
function formatDate(dateString: string, full: boolean = false) {
  const options: Intl.DateTimeFormatOptions = {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }
  if (full) {
    options.second = '2-digit'
  }
  return new Date(dateString).toLocaleString('id-ID', options)
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(value || 0)
}

function getStatusText(status: number) {
  switch (status) {
    case 1: return 'Unpaid'
    case 2: return 'Paid'
    case 3: return 'Cancelled'
    case 4: return 'Rescheduled'
    default: return 'Unknown'
  }
}

// Fungsi helper baru untuk warna badge
function getStatusClass(status: number) {
    switch (status) {
        case 1: // Unpaid - Kuning
            return 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100 border-yellow-200'
        case 2: // Paid - Hijau
            return 'bg-green-100 text-green-800 hover:bg-green-100 border-green-200'
        case 3: // Cancelled - Abu-abu
            return 'bg-gray-100 text-gray-800 hover:bg-gray-100 border-gray-200'
        case 4: // Rescheduled - Biru
            return 'bg-blue-100 text-blue-800 hover:bg-blue-100 border-blue-200'
        default:
            return 'bg-gray-100 text-gray-800'
    }
}

function getGenderText(gender: number) {
  switch (gender) {
    case 1: return 'Male'
    case 2: return 'Female'
    case 3: return 'Other'
    default: return 'N/A'
  }
}

function getFlightStatusById(id: string) {
  flightStore.fetchFlights();
  const flight = flightStore.flights.find(f => f.flightNumber === id);
  return flight ? flight.status : 'Unknown';
}

</script>