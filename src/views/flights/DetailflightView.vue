<template>
    <main class="container max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div v-if="isLoading" class="flex justify-center items-center h-64">
            <Loader2 class="h-12 w-12 animate-spin text-primary" />
        </div>

        <div v-else-if="!flight" class="text-center">
            <h2 class="text-2xl font-semibold text-destructive">Flight Not Found</h2>
            <p class="text-muted-foreground">The flight you are looking for does not exist.</p>
            <Button asChild class="mt-4">
                <RouterLink to="/flight/all">
                    <ArrowLeft class="h-4 w-4 mr-2" />
                    Back to All Flights
                </RouterLink>
            </Button>
        </div>

        <div v-else class="space-y-8">
            <RouterLink to="/flight/all" class="flex items-center text-sm text-primary hover:underline">
                <ArrowLeft class="h-4 w-4 mr-1" />
                All Flights
            </RouterLink>

            <header class="flex justify-between items-center">
                <h1 class="text-4xl font-bold tracking-tight flex items-center gap-3">
                    <PlaneTakeoff class="h-9 w-9 text-primary" />
                    {{ flight.flightNumber }}
                </h1>
                <Badge :variant="flight.status === 'Scheduled' ? 'default' : 'secondary'" class="text-base px-4 py-1 rounded-lg">
                    {{ flight.status }}
                </Badge>
            </header>

            <Card class="rounded-2xl overflow-hidden">
                <CardHeader>
                    <CardTitle class="text-xl">{{ flight.flightNumber }}</CardTitle>
                    <CardDescription>{{ flight.airlineName }}</CardDescription>
                </CardHeader>
                <CardContent class="space-y-6">
                    <div class="flex items-center justify-between">
                        <div class="text-left">
                            <h3 class="text-3xl font-bold">{{ flight.originAirport.code }}</h3>
                            <p class="text-muted-foreground">{{ flight.originAirport.name }}</p>
                            <p class="text-sm text-muted-foreground">{{ flight.originAirport.city }}, {{ flight.originAirport.country }}</p>
                        </div>
                        <div class="flex flex-col items-center flex-shrink-0 mx-4">
                            <Plane class="h-6 w-6 text-primary" />
                            <Badge variant="outline" class="mt-2">{{ flight.duration }}</Badge>
                        </div>
                        <div class="text-right">
                            <h3 class="text-3xl font-bold">{{ flight.destinationAirport.code }}</h3>
                            <p class="text-muted-foreground">{{ flight.destinationAirport.name }}</p>
                            <p class="text-sm text-muted-foreground">{{ flight.destinationAirport.city }}, {{ flight.destinationAirport.country }}</p>
                        </div>
                    </div>
                    <Separator />
                    <div class="grid grid-cols-2 md:grid-cols-4 gap-6 text-sm">
                        <div class="flex items-start gap-3">
                            <CalendarDays class="h-5 w-5 text-primary mt-0.5" />
                            <div>
                                <h4 class="font-medium text-muted-foreground">Departure</h4>
                                <p class="font-semibold text-base">{{ formatDate(flight.departureTime) }}</p>
                            </div>
                        </div>
                        <div class="flex items-start gap-3">
                            <CalendarDays class="h-5 w-5 text-primary mt-0.5" />
                            <div>
                                <h4 class="font-medium text-muted-foreground">Arrival</h4>
                                <p class="font-semibold text-base">{{ formatDate(flight.arrivalTime) }}</p>
                            </div>
                        </div>
                        <div class="flex items-start gap-3">
                            <Building2 class="h-5 w-5 text-primary mt-0.5" />
                            <div>
                                <h4 class="font-medium text-muted-foreground">Terminal</h4>
                                <p class="font-semibold text-base">{{ flight.terminal }}</p>
                            </div>
                        </div>
                        <div class="flex items-start gap-3">
                            <DoorOpen class="h-5 w-5 text-primary mt-0.5" />
                            <div>
                                <h4 class="font-medium text-muted-foreground">Gate</h4>
                                <p class="font-semibold text-base">{{ flight.gate }}</p>
                            </div>
                        </div>
                        <div class="flex items-start gap-3">
                            <Briefcase class="h-5 w-5 text-primary mt-0.5" />
                            <div>
                                <h4 class="font-medium text-muted-foreground">Baggage</h4>
                                <p class="font-semibold text-base">{{ flight.baggageAllowance }} kg</p>
                            </div>
                        </div>
                        <div class="flex items-start gap-3">
                            <Wifi class="h-5 w-5 text-primary mt-0.5" />
                            <div>
                                <h4 class="font-medium text-muted-foreground">Facilities</h4>
                                <p class="font-semibold text-base">{{ flight.facilities }}</p>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card class="rounded-2xl">
                <CardHeader>
                    <CardTitle class="text-xl flex items-center gap-2">
                        <Plane class="h-5 w-5" />
                        Aircraft Information
                    </CardTitle>
                </CardHeader>
                <CardContent class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <Label class="text-sm">Aircraft ID</Label>
                        <p class="font-semibold text-lg">{{ flight.airplaneId }}</p>
                    </div>
                    <div>
                        <Label class="text-sm">Model</Label>
                        <p class="font-semibold text-lg">{{ flight.airplaneModel }}</p>
                    </div>
                </CardContent>
            </Card>

            <div class="space-y-6">
                <h2 class="text-2xl font-semibold flex items-center gap-2">
                    <Armchair class="h-6 w-6" />
                    Flight Classes
                </h2>
                <FlightClassSection
                    v-for="classItem in flight.classes"
                    :key="classItem.classType"
                    :class-data="classItem"
                    :seats="getSeatsForClass(classItem.classType)"
                    :passenger-map="seatPassengerMap"
                />
            </div>

            <FlightBookingList 
                :bookings="bookings"
                v-if="role != 'CUSTOMER'"
            />
        </div>

        <footer v-if="flight" class="sticky bottom-0 mt-12 py-4 bg-background/80 backdrop-blur border-t z-10">
            <div class="container max-w-7xl flex justify-end items-center gap-3">
                <Button v-if="canUpdate" variant="outline" size="lg" asChild>
                    <RouterLink :to="`/flight/${flight.flightNumber}/update`">
                        <Pencil class="h-4 w-4 mr-2" />
                        Update Flight
                    </RouterLink>
                </Button>
                <Button v-if="canBook && role != 'FLIGHT_AIRLINE'" size="lg" class="bg-green-600 hover:bg-green-700">
                    <Ticket class="h-4 w-4 mr-2" />
                    Book Flight
                </Button>
                <Button v-if="canCancel" variant="destructive" size="lg" @click="isConfirmOpen = true">
                    <XCircle class="h-4 w-4 mr-2" />
                    Cancel Flight
                </Button>
            </div>
        </footer>

        <VModal v-model="isConfirmOpen">
            <template #title>
                <div class="flex flex-col items-center gap-4 pt-4">
                    <div class="h-16 w-16 rounded-full bg-red-100 flex items-center justify-center border-4 border-red-50">
                        <AlertTriangle class="h-8 w-8 text-destructive" />
                    </div>
                    <span class="text-2xl font-bold">Confirm Flight Cancellation</span>
                </div>
            </template>
            <template #default>
                <div class="space-y-6">
                    <p class="text-muted-foreground text-center">
                        Are you sure you want to cancel flight <strong class="text-foreground">{{ flight?.flightNumber }}</strong>?
                    </p>
                    
                    <div class="bg-muted/30 border rounded-xl p-4 space-y-3 text-sm">
                        <div class="flex justify-between items-center">
                            <span class="text-muted-foreground">Route</span>
                            <div class="font-bold flex items-center gap-2 text-foreground">
                                {{ flight?.originAirport?.code }}
                                <ArrowRight class="h-4 w-4 text-muted-foreground" />
                                {{ flight?.destinationAirport?.code }}
                            </div>
                        </div>
                        <Separator class="bg-border/50" />
                        
                        <div class="flex justify-between items-center">
                            <span class="text-muted-foreground">Status</span>
                            <Badge variant="outline" class="h-5 px-2 text-xs font-semibold">
                                {{ flight?.status }}
                            </Badge>
                        </div>
                        <div class="flex justify-between items-center">
                            <span class="text-muted-foreground">Airline</span>
                            <span class="font-medium text-foreground">{{ flight?.airlineName }}</span>
                        </div>
                        <Separator class="bg-border/50" />

                        <div class="flex justify-between items-center">
                            <span class="text-muted-foreground">Departure Time</span>
                            <span class="font-semibold text-foreground font-mono">
                                {{ formatDateModal(flight?.departureTime) }}
                            </span>
                        </div>
                    </div>

                    <Alert variant="destructive" class="text-left rounded-lg bg-red-50/50 border-red-200">
                        <AlertTriangle class="h-4 w-4" />
                        <AlertTitle class="ml-2 font-bold">Warning</AlertTitle>
                        <AlertDescription class="ml-2 text-red-600">
                            This action cannot be undone. All related bookings will be immediately affected.
                        </AlertDescription>
                    </Alert>
                </div>
            </template>
            <template #footer>
                <div class="grid grid-cols-2 gap-3 w-full">
                    <Button variant="outline" size="lg" @click="isConfirmOpen = false">
                        Keep Flight
                    </Button>
                    <Button variant="destructive" size="lg" @click="doCancelFlight" :disabled="isDeleting">
                        <Loader2 v-if="isDeleting" class="h-4 w-4 mr-2 animate-spin" />
                        Yes, Cancel Flight
                    </Button>
                </div>
            </template>
        </VModal>
    </main>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { useFlightStore } from '@/stores/flight.store'
import { useSeatStore } from '@/stores/seat.store'
import { useBookingStore } from '@/stores/booking.store'
import type { FlightResponseDTO } from '@/interfaces/flight.interface'
import type { SeatResponseDTO } from '@/interfaces/seat.interface'
import type { BookingResponseDTO } from '@/interfaces/booking.interface'

// Komponen Anak
import FlightClassSection from '@/components/flights/FlightClassSection.vue'
import FlightBookingList from '@/components/flights/FlightBookingList.vue'
import VModal from '@/components/common/VModal.vue'

// Shadcn/ui Components
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

import { getCurrentEndUser } from '@/lib/auth';
const role = getCurrentEndUser()?.role;

// Icons
import {
    Plane, Loader2, ArrowLeft, ArrowRight, PlaneTakeoff, CalendarDays,
    Building2, DoorOpen, Briefcase, Wifi, Armchair,
    Pencil, Ticket, XCircle, AlertTriangle
} from 'lucide-vue-next'

// --- State & Stores ---
const route = useRoute()
const router = useRouter()
const flightStore = useFlightStore()
const seatStore = useSeatStore()
const bookingStore = useBookingStore()

const flight = ref<FlightResponseDTO | null>(null)
const seats = ref<SeatResponseDTO[]>([])
const bookings = ref<BookingResponseDTO[]>([])
const isConfirmOpen = ref(false)
const isDeleting = ref(false)

const flightId = computed(() => route.params.id as string)
const isLoading = computed(() => flightStore.loading || seatStore.loading || bookingStore.loading)

// --- Computed Properties for Constraints ---
const status = computed(() => flight.value?.status)

const canUpdate = computed(() => {
    return (status.value === 'Scheduled' || status.value === 'Delayed') && role != "CUSTOMER"
})
const canBook = computed(() => {
    return (status.value === 'Scheduled') && role != "FLIGHT_AIRLINE"
})
const canCancel = computed(() => {
    return (status.value === 'Scheduled' || status.value === 'Delayed') && role != "CUSTOMER"
})

// --- Computed: Mapping SeatCode ke PassengerName ---
const seatPassengerMap = computed(() => {
    const map: Record<string, string> = {}
    
    if (!bookings.value || bookings.value.length === 0) return map

    bookings.value.forEach(booking => {
        // Hanya mapping booking yang valid (Paid/Unpaid)
        if (booking.status === 1 || booking.status === 2) { 
            booking.passengerList.forEach(passenger => {
                passenger.listSeatCode.forEach(seatCode => {
                    map[seatCode] = passenger.fullName
                })
            })
        }
    })
    return map
})

// --- Data Fetching ---
onMounted(async () => {
    if (!flightId.value) return
    
    const [flightData, seatData, bookingData] = await Promise.all([
        flightStore.getFlightById(flightId.value),
        seatStore.fetchSeatsByFlight(flightId.value),
        bookingStore.fetchBookingsByFlight(flightId.value)
    ]);

    if (flightData && flightData.inactive === true) {
        flight.value = null
    } else {
        flight.value = flightData
    }

    bookings.value = bookingData
    seats.value = seatData
})

// --- Methods ---
function getSeatsForClass(classType: string): SeatResponseDTO[] {
    let prefix = '';
    if (classType === 'Economy') prefix = '-EC';
    else if (classType === 'Business') prefix = '-BU';
    else if (classType === 'First') prefix = '-FI';

    if (!prefix) return [];

    return seats.value.filter(seat => 
        seat.seatCode.includes(prefix)
    );
}

// Formatter umum untuk halaman detail
function formatDate(dateString: string) {
    return new Date(dateString).toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    })
}

// Formatter khusus untuk Modal (DD MMM YYYY, HH:mm)
function formatDateModal(dateString: string | undefined) {
    if (!dateString) return '-'
    const date = new Date(dateString)
    
    // Manual format agar sesuai permintaan persis
    const day = date.getDate().toString().padStart(2, '0');
    const month = date.toLocaleString('default', { month: 'short' });
    const year = date.getFullYear();
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');

    return `${day} ${month} ${year}, ${hours}:${minutes}`
}

async function doCancelFlight() {
    if (!flight.value) return;

    isDeleting.value = true
    try {
        const result = await flightStore.deleteFlight(flight.value.flightNumber);
        if (result) {
            isConfirmOpen.value = false
            router.push('/flight/all')
        }
    } finally {
        isDeleting.value = false
    }
}
</script>