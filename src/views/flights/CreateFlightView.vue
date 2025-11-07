<template>
    <main class="container max-w-5xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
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
    </main>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useFlightStore } from '@/stores/flight.store'
import { useClassFlightStore } from '@/stores/classFlight.store'
import { useAirportStore } from '@/stores/airport.store'
import { toast } from 'vue-sonner'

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
import { ArrowLeft, PlaneTakeoff, Loader2 } from 'lucide-vue-next'

// --- Stores ---
const router = useRouter()
const flightStore = useFlightStore()
const classFlightStore = useClassFlightStore()
const airportStore = useAirportStore() 

// --- Form State ---
const isLoading = ref(false)
const selectedAirplaneCapacity = ref(0)

const formInfo = ref({ airlineId: '', airplaneId: '' })
// Diperbarui: Inisialisasi sbg string kosong untuk <input type="datetime-local">
const formRoute = ref({ 
    originAirportCode: '', 
    destinationAirportCode: '', 
    departureTime: '', // Akan menjadi 'YYYY-MM-DDTHH:mm'
    arrivalTime: ''    // Akan menjadi 'YYYY-MM-DDTHH:mm'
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

function getAirportDetails(code: string): Omit<AirportDTO, 'code'> {
    // ... (kode sama seperti sebelumnya)
    const airport = airportStore.airports.find(a => a.code === code)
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
        // Diperbarui: Kirim string 'YYYY-MM-DDTHH:mm' langsung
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
    for (const classItem of formClasses.value) {
        await classFlightStore.createClassFlight({
            ...classItem,
            flightId: newFlight.flightNumber, 
            availableSeats: classItem.seatCapacity 
        })
    }
    
    toast.success('Flight and classes created successfully!')
    isLoading.value = false
    router.push('/flight/all')
}
</script>