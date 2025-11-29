<template>
    <main class="container max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div class="space-y-6">

            <header class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 class="text-3xl font-bold tracking-tight flex items-center gap-2">
                        <Plane class="h-7 w-7 text-primary" />
                        All Flights
                    </h1>
                    <p class="text-lg text-muted-foreground">
                        Find and book your next flight.
                    </p>
                </div>
                <Button asChild size="lg" v-if="role == 'FLIGHT_AIRLINE' || role == 'SUPERADMIN'">
                    <RouterLink to="/flight/create">
                        <Plus class="h-4 w-4 mr-2" />
                        Create Flight
                    </RouterLink>
                </Button>
            </header>

            <FlightFilterBar
                v-model:mode="mode"
                v-model="filters"
                :airlines="airlineStore.airlines"
                :airports="airportStore.airports"
                :inactive="filters.isInactive"
                :loading="flightStore.loading"
                @apply-filters="handleApplyFilters"
            />

            <FlightSelectionBar
                v-if="mode === 'roundtrip'"
                :departure-flight="selectedDeparture"
                :return-flight="selectedReturn"
                @proceed="handleProceedToBooking"
            />

            <div class="space-y-4">
                <h2 class="text-2xl font-semibold">{{ listTitle }}</h2>
                
                <div v-if="flightStore.loading" class="flex justify-center items-center h-48">
                    <Loader2 class="h-10 w-10 animate-spin text-primary" />
                </div>

                <div 
                    v-else-if="flightStore.flights.length === 0" 
                    class="text-center h-48 flex flex-col justify-center items-center bg-muted rounded-2xl"
                >
                    <PackageOpen class="h-12 w-12 text-muted-foreground" />
                    <h3 class="text-xl font-semibold mt-2">No Flights Found</h3>
                    <p class="text-muted-foreground">Try adjusting your filters or search criteria.</p>
                </div>

                <FlightCard
                    v-else
                    v-for="flight in flightStore.flights"
                    :key="flight.flightNumber"
                    :flight="flight"
                    :mode="mode"
                    :is-return-journey="isReturnJourney"
                    :is-departure-journey="isDepartureJourney"
                    :is-selected="isSelected(flight)"
                    @view-detail="handleViewDetail(flight.flightNumber)"
                    @update="handleUpdate(flight.flightNumber)"
                    @cancel="openCancelModal(flight.flightNumber, flight.originAirport.code, flight.destinationAirport.code, flight.status, flight.airlineName, flight.departureTime)"
                    @book-flight="handleBookOneWay(flight)"
                    @select-departure="handleSelectDeparture(flight)"
                    @select-return="handleSelectReturn(flight)"
                />
            </div>
        </div>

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
                        Are you sure you want to cancel flight <strong class="text-foreground">{{ selectedFlightId }}</strong>?
                    </p>
                    
                    <div class="bg-muted/30 border rounded-xl p-4 space-y-3 text-sm">
                        <div class="flex justify-between items-center">
                            <span class="text-muted-foreground">Route</span>
                            <div class="font-bold flex items-center gap-2 text-foreground">
                                {{ selectedOriginAirportCode }}
                                <ArrowRight class="h-4 w-4 text-muted-foreground" />
                                {{ selectedDestinationAirportCode }}
                            </div>
                        </div>
                        <Separator class="bg-border/50" />
                        
                        <div class="flex justify-between items-center">
                            <span class="text-muted-foreground">Status</span>
                            <Badge variant="outline" class="h-5 px-2 text-xs font-semibold">
                                {{ selectedFlightStatus }}
                            </Badge>
                        </div>
                        <div class="flex justify-between items-center">
                            <span class="text-muted-foreground">Airline</span>
                            <span class="font-medium text-foreground">{{ selectedAirlineName }}</span>
                        </div>
                        <Separator class="bg-border/50" />

                        <div class="flex justify-between items-center">
                            <span class="text-muted-foreground">Departure Time</span>
                            <span class="font-semibold text-foreground font-mono">
                                {{ selectedDepartureTime }}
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
import { ref, onMounted, computed, watch } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { toast } from 'vue-sonner'

// Stores
import { useFlightStore } from '@/stores/flight.store'
import type { FlightFilterParams } from '@/stores/flight.store'
import { useAirlineStore } from '@/stores/airline.store'
import { useAirportStore } from '@/stores/airport.store'

// Types
import type { FlightResponseDTO } from '@/interfaces/flight.interface'

// Komponen
import FlightFilterBar from '@/components/flights/FlightFilterBar.vue'
import FlightCard from '@/components/flights/FlightCard.vue'
import FlightSelectionBar from '@/components/flights/FlightSelectionBar.vue'
import VModal from '@/components/common/VModal.vue'

// Shadcn
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

// Icons
import { Plane, Plus, ArrowRight, Loader2, PackageOpen, AlertTriangle } from 'lucide-vue-next'

import { getCurrentEndUser } from '@/lib/auth';

// --- State & Stores ---
const router = useRouter()
const flightStore = useFlightStore()
const airlineStore = useAirlineStore()
const airportStore = useAirportStore()
const role = getCurrentEndUser()?.role;
// State untuk UI
const mode = ref<'oneway' | 'roundtrip'>('oneway')
const filters = ref<FlightFilterParams>({
    originAirport: '',
    destinationAirport: '',
    airline: '',
    status: '1', // Default "Scheduled"
    isInactive: undefined,   // Default "Active Only"
    keyword: ''
})

// State untuk Round Trip
const selectedDeparture = ref<FlightResponseDTO | null>(null)
const selectedReturn = ref<FlightResponseDTO | null>(null)

// State untuk Modal
const isConfirmOpen = ref(false)
const isDeleting = ref(false)
const selectedFlightId = ref<string | null>(null)
const selectedOriginAirportCode = ref<string | null>(null)
const selectedDestinationAirportCode = ref<string | null>(null)
const selectedFlightStatus = ref<string | null>(null)
const selectedAirlineName = ref<string | null>(null)
const selectedDepartureTime = ref<string | null>(null)

// --- Computed ---
const isReturnJourney = computed(() => mode.value === 'roundtrip' && selectedDeparture.value !== null && selectedDeparture.value.originAirport.code === filters.value.destinationAirport && selectedDeparture.value.destinationAirport.code === filters.value.originAirport)
const isDepartureJourney = computed(() => mode.value === 'roundtrip' && selectedDeparture.value == null)

const listTitle = computed(() => {
    if (mode.value === 'roundtrip') {
        return selectedDeparture.value ? 'Select Return Flight' : 'Select Departure Flight'
    }
    return 'Available Flights'
})

// --- Watchers ---
// reset state saat ganti mode
watch(mode, (newMode) => {
    resetSelections()
    if (newMode === 'oneway') {
        handleApplyFilters()
    }
})

// --- Data Fetching ---
onMounted(() => {
    airlineStore.fetchAirlines()
    airportStore.fetchAirports()
    handleApplyFilters()
})

// --- Methods ---

function handleApplyFilters() {
    flightStore.fetchFlights(filters.value)
}

function resetSelections() {
    selectedDeparture.value = null
    selectedReturn.value = null
}

function isSelected(flight: FlightResponseDTO): boolean {
    if (selectedDeparture.value?.flightNumber === flight.flightNumber) return true
    if (selectedReturn.value?.flightNumber === flight.flightNumber) return true
    return false
}

function handleViewDetail(id: string) {
    router.push(`/flight/${id}`)
}

function handleUpdate(id: string) {
    router.push(`/flight/${id}/update`)
}

function openCancelModal(id: string, originAirportCode: string, destinationAirportCode: string, status: string, airlineName: string, departureTime: string) {
    selectedFlightId.value = id
    selectedOriginAirportCode.value = originAirportCode
    selectedDestinationAirportCode.value = destinationAirportCode
    selectedFlightStatus.value = status
    selectedAirlineName.value = airlineName
    selectedDepartureTime.value = formatDateModal(departureTime)
    isConfirmOpen.value = true
}

async function doCancelFlight() {
    if (!selectedFlightId.value) return
    isDeleting.value = true
    try {
        await flightStore.deleteFlight(selectedFlightId.value)
        isConfirmOpen.value = false
        selectedFlightId.value = null
    } finally {
        isDeleting.value = false
    }
}

function handleBookOneWay(flight: FlightResponseDTO) {
    router.push(`/bookings/create?flightId=${flight.flightNumber}`)
}

function handleSelectDeparture(flight: FlightResponseDTO) {
    selectedDeparture.value = flight
    selectedReturn.value = null
    
    filters.value.originAirport = flight.destinationAirport.code
    filters.value.destinationAirport = flight.originAirport.code
    
    handleApplyFilters()
}

function handleSelectReturn(flight: FlightResponseDTO) {
    // 1. Pastikan penerbangan keberangkatan ada
    if (!selectedDeparture.value) {
        toast.error("Please select a departure flight first.");
        return;
    }

    // 2. Konversi waktu ke objek Date untuk perbandingan
    const departureArrivalTime = new Date(selectedDeparture.value.arrivalTime + 'Z') // force UTC
    const returnDepartureTime = new Date(flight.departureTime + 'Z')

    // 3. Lakukan validasi
    if (returnDepartureTime <= departureArrivalTime) {
        toast.error("Invalid Return Flight", {
            description: "The return flight must depart after the departure flight arrives. Please select a later flight."
        });
        return; // Jangan pilih penerbangan ini
    }

    if (selectedDeparture.value.destinationAirport.code != flight.originAirport.code) {
        toast.error("Invalid Return Flight", {
            description: "The return flight origin airport must be the same as departure flight destination airport. Please select another flight."
        });
        return;
    }
    
    // 4. Jika lolos validasi, pilih penerbangan
    selectedReturn.value = flight
}

function handleProceedToBooking() {
    // 1. Cek apakah kedua flight sudah dipilih
    if (!selectedDeparture.value || !selectedReturn.value) {
        toast.error("Please select both a departure and a return flight.");
        return
    }

    // 2. Validasi ulang (failsafe)
    const departureArrivalTime = new Date(selectedDeparture.value.arrivalTime);
    const returnDepartureTime = new Date(selectedReturn.value.departureTime);

    if (returnDepartureTime <= departureArrivalTime) {
        toast.error("Invalid Flight Combination", {
            description: "The selected return flight departs before the departure flight arrives. Please select a different return flight."
        });
        selectedReturn.value = null; 
        return;
    }
    
    // 3. Jika lolos, navigasi
    router.push(`/bookings/create?departureFlightId=${selectedDeparture.value.flightNumber}&returnFlightId=${selectedReturn.value.flightNumber}`)
}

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

</script>