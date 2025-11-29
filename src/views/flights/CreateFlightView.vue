<template>
    <main class="container max-w-5xl mx-auto px-4 py-8 sm:px-6 lg:px-8 relative">
        <form @submit.prevent="handleSubmit" class="space-y-8">

            <header class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <RouterLink to="/flight/all" class="flex items-center text-sm text-primary hover:underline mb-2">
                        <ArrowLeft class="h-4 w-4 mr-1" />
                        All Flights
                    </RouterLink>
                    <h1 class="text-3xl font-bold tracking-tight flex items-center gap-2">
                        <PlaneTakeoff class="h-7 w-7 text-primary" />
                        Create New Flight
                    </h1>
                    <p class="text-lg text-muted-foreground">
                        Add a new flight to the system with complete details.
                    </p>
                </div>
            </header>

            <FormFlightInformation
                v-model="formInfo"
                :is-update="false"
                @airplane-selected="onAirplaneSelected"
            />
            
            <FormFlightRoute
                v-model="formRoute"
                :is-update="false"
            />

            <FormFlightExtras
                v-model="formExtras"
            />

            <FormFlightClasses
                v-model="formClasses"
                :airplane-seat-capacity="selectedAirplaneCapacity"
            />

            <footer class="sticky bottom-0 mt-12 py-4 bg-background/80 backdrop-blur border-t z-10">
                <div class="container max-w-5xl flex justify-end items-center gap-3">
                    <Button type="button" variant="outline" size="lg" @click="handleCancel">
                        Cancel
                    </Button>
                    <Button type="submit" size="lg" :disabled="isLoading">
                        <Loader2 v-if="isLoading" class="h-4 w-4 mr-2 animate-spin" />
                        Create Flight
                    </Button>
                </div>
            </footer>
        </form>

        <div v-if="showSuccessModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div class="bg-background w-full max-w-md rounded-2xl shadow-2xl border p-6 space-y-6 animate-in zoom-in-95 slide-in-from-bottom-5 duration-300">
                
                <div class="flex flex-col items-center text-center space-y-2">
                    <div class="h-16 w-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-2">
                        <CheckCircle class="h-8 w-8" />
                    </div>
                    <h2 class="text-2xl font-bold tracking-tight">Flight Created!</h2>
                    <p class="text-muted-foreground text-sm">
                        Flight <span class="font-semibold text-foreground">{{ createdFlightNumber }}</span> has been successfully scheduled.
                    </p>
                </div>

                <div class="bg-muted/40 p-4 rounded-xl space-y-3 text-sm border">
                    <div class="flex justify-between items-center border-b pb-2">
                        <span class="text-muted-foreground">Route</span>
                        <div class="font-semibold flex items-center gap-2">
                            {{ formRoute.originAirportCode }}
                            <ArrowRight class="h-3 w-3 text-muted-foreground" />
                            {{ formRoute.destinationAirportCode }}
                        </div>
                    </div>
                    <div class="flex justify-between items-center border-b pb-2">
                        <span class="text-muted-foreground">Departure</span>
                        <span class="font-medium">{{ formatDateTime(formRoute.departureTime) }}</span>
                    </div>
                    <div class="flex justify-between items-center">
                        <span class="text-muted-foreground">Status</span>
                        <span class="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-primary text-primary-foreground shadow hover:bg-primary/80">
                            Scheduled
                        </span>
                    </div>
                </div>

                <div class="flex flex-col sm:flex-row gap-3 pt-2">
                    <Button variant="outline" class="flex-1 h-11 rounded-xl" @click="goToAllFlights">
                        <ArrowLeft class="h-4 w-4 mr-2" />
                        All Flights
                    </Button>
                    <Button class="flex-1 h-11 rounded-xl" @click="goToDetailFlight">
                        View Details
                        <ArrowRight class="h-4 w-4 ml-2" />
                    </Button>
                </div>
            </div>
        </div>

    </main>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useFlightStore } from '@/stores/flight.store'
import { useClassFlightStore } from '@/stores/classFlight.store'
import { useAirportStore } from '@/stores/airport.store'
import { toast } from 'vue-sonner'
import { useDateFormat } from '@vueuse/core'

// Types
import type { AddFlightDTO } from '@/interfaces/flight.interface'
import type { ClassFlightRequestDTO } from '@/interfaces/classFlight.interface'
import type { AirplaneResponseDTO } from '@/interfaces/airplane.interface'
import type { AirportDTO } from '@/interfaces/helper/airport.interface'

// Komponen
import FormFlightInformation from '@/components/flights/FormFlightInformation.vue'
import FormFlightRoute from '@/components/flights/FormFlightRoute.vue'
import FormFlightExtras from '@/components/flights/FormFlightExtras.vue'
import FormFlightClasses from '@/components/flights/FormFlightClasses.vue'
import { Button } from '@/components/ui/button'
import { ArrowLeft, ArrowRight, PlaneTakeoff, Loader2, CheckCircle } from 'lucide-vue-next'

// --- Stores ---
const router = useRouter()
const flightStore = useFlightStore()
const classFlightStore = useClassFlightStore()
const airportStore = useAirportStore() 

// --- Form State ---
const isLoading = ref(false)
const showSuccessModal = ref(false)
const createdFlightNumber = ref('')
const selectedAirplaneCapacity = ref(0)

const formInfo = ref({ airlineId: '', airplaneId: '', flightStatus: '', flightNumber: '' })
const formRoute = ref({ 
    originAirportCode: '', 
    destinationAirportCode: '', 
    departureTime: '',
    arrivalTime: '' 
})
const formExtras = ref({ terminal: '', gate: '', baggageAllowance: 20, facilities: '' })
const formClasses = ref<ClassFlightRequestDTO[]>([])

// --- Methods ---
function onAirplaneSelected(airplane: AirplaneResponseDTO | undefined) {
    selectedAirplaneCapacity.value = airplane?.seatCapacity || 0
}

function handleCancel() {
    router.push('/flight/all')
}

// Navigation Helpers for Modal
function goToAllFlights() {
    router.push('/flight/all')
}

function goToDetailFlight() {
    if (createdFlightNumber.value) {
        router.push(`/flight/${createdFlightNumber.value}`)
    }
}

// Simple Date Formatter
function formatDateTime(dateString: string) {
    if (!dateString) return '-'
    const date = new Date(dateString)
    return new Intl.DateTimeFormat('en-US', { 
        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
    }).format(date)
}

function getAirportDetails(code: string): Omit<AirportDTO, 'code'> {
    const airport = airportStore.airports.find((a: any) => a.code === code)
    if (airport) {
        return { name: airport.name, city: airport.city, country: airport.country }
    }
    return { name: 'Unknown', city: 'Unknown', country: 'Unknown' }
}

async function handleSubmit() {
    isLoading.value = true

    // 1. Validasi Kapasitas
    const totalClassCapacity = formClasses.value.reduce((sum, cls) => sum + (Number(cls.seatCapacity) || 0), 0)
    if (totalClassCapacity > selectedAirplaneCapacity.value) {
        toast.error('Total class capacity exceeds airplane limit.')
        isLoading.value = false
        return
    }

    // 2. Gabungkan data untuk AddFlightDTO
    const originDetails = getAirportDetails(formRoute.value.originAirportCode)
    const destDetails = getAirportDetails(formRoute.value.destinationAirportCode)

    const flightPayload: AddFlightDTO = {
        airlineId: formInfo.value.airlineId,
        airplaneId: formInfo.value.airplaneId,
        originAirportCode: formRoute.value.originAirportCode,
        originAirportName: originDetails.name,
        originAirportCity: originDetails.city,
        originAirportCountry: originDetails.country,
        destinationAirportCode: formRoute.value.destinationAirportCode,
        destinationAirportName: destDetails.name,
        destinationAirportCity: destDetails.city,
        destinationAirportCountry: destDetails.country,
        departureTime: formRoute.value.departureTime,
        arrivalTime: formRoute.value.arrivalTime,
        terminal: formExtras.value.terminal,
        gate: formExtras.value.gate,
        baggageAllowance: Number(formExtras.value.baggageAllowance),
        facilities: formExtras.value.facilities,
        status: 1 
    }
    
    // 3. Panggil API Create Flight
    const newFlight = await flightStore.createFlight(flightPayload)

    if (!newFlight) {
        isLoading.value = false
        return
    }

    // 4. Jika sukses, Panggil API Create ClassFlight
    try {
        for (const classItem of formClasses.value) {
            await classFlightStore.createClassFlight({
                ...classItem,
                flightId: newFlight.flightNumber, 
                seatCapacity: classItem.seatCapacity 
            })
        }
        
        // 5. Tampilkan Success Modal alih-alih redirect langsung
        createdFlightNumber.value = newFlight.flightNumber
        showSuccessModal.value = true
        toast.success('Flight created successfully!')
    } catch (error) {
        toast.error('Flight created, but failed to create classes.')
        console.error(error)
    } finally {
        isLoading.value = false
    }
}
</script>