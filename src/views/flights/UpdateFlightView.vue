<template>
    <main class="container max-w-5xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        
        <div v-if="isPageLoading" class="flex justify-center items-center h-96">
            <Loader2 class="h-12 w-12 animate-spin text-primary" />
        </div>

        <form v-else @submit.prevent="handleSubmit" class="space-y-8">
            <header class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <RouterLink :to="`/flight/${flightId}`" class="flex items-center text-sm text-primary hover:underline mb-2">
                        <ArrowLeft class="h-4 w-4 mr-1" />
                        Back to Flight Detail
                    </RouterLink>
                    <h1 class="text-3xl font-bold tracking-tight flex items-center gap-2">
                        <Pencil class="h-7 w-7 text-primary" />
                        Update Flight
                    </h1>
                    <p class="text-lg text-muted-foreground">
                        Update schedule, facilities, and class configuration.
                    </p>
                </div>
            </header>

            <FormFlightInformation
                v-model="formInfo"
                :is-update="true"
                @airplane-selected="onAirplaneSelected"
            />
            
            <FormFlightRoute
                v-model="formRoute"
                :is-update="true"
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
                    <Button type="submit" size="lg" :disabled="isSaving">
                        <Loader2 v-if="isSaving" class="h-4 w-4 mr-2 animate-spin" />
                        Save Changes
                    </Button>
                </div>
            </footer>
        </form>
    </main>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { useFlightStore } from '@/stores/flight.store'
import { useClassFlightStore } from '@/stores/classFlight.store'
import { useAirplaneStore } from '@/stores/airplane.store' // Import untuk fetch airplane
import { toast } from 'vue-sonner'

// Types
import type { UpdateFlightDTO } from '@/interfaces/flight.interface'
import type { ClassFlightRequestDTO } from '@/interfaces/classFlight.interface'

// Komponen
import FormFlightInformation from '@/components/flights/FormFlightInformation.vue'
import FormFlightRoute from '@/components/flights/FormFlightRoute.vue'
import FormFlightExtras from '@/components/flights/FormFlightExtras.vue'
import FormFlightClasses from '@/components/flights/FormFlightClasses.vue'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Pencil, Loader2 } from 'lucide-vue-next'

// --- Stores & Router ---
const router = useRouter()
const route = useRoute()
const flightStore = useFlightStore()
const classFlightStore = useClassFlightStore()
const airplaneStore = useAirplaneStore() // <-- Ditambahkan

const flightId = route.params.id as string

// --- Form State ---
const isPageLoading = ref(true)
const isSaving = ref(false)
const selectedAirplaneCapacity = ref(0)

const formInfo = ref({ airlineId: '', airplaneId: '' , flightStatus: '', flightNumber: '' })
const formRoute = ref({ 
    originAirportCode: '', 
    destinationAirportCode: '', 
    departureTime: '', // YYYY-MM-DDTHH:mm
    arrivalTime: '' // YYYY-MM-DDTHH:mm
})
const formExtras = ref({ terminal: '', gate: '', baggageAllowance: 0, facilities: '' })
const formClasses = ref<any[]>([]) 
const originalClasses = ref<any[]>([]) 

// --- Load Data ---
onMounted(async () => {
    isPageLoading.value = true
    
    const flightData = await flightStore.getFlightById(flightId)
    
    if (flightData) {
        formInfo.value = {
            airlineId: flightData.airlineId,
            airplaneId: flightData.airplaneId,
            flightStatus: flightData.status,
            flightNumber: flightData.flightNumber
        }
        
        // Diperbarui: Potong string agar sesuai format datetime-local (YYYY-MM-DDTHH:mm)
        // DTO backend (FlightResponseDTO) mengirim '2025-12-22T11:11:00'
        formRoute.value = {
            originAirportCode: flightData.originAirport.code,
            destinationAirportCode: flightData.destinationAirport.code,
            departureTime: flightData.departureTime.slice(0, 16),
            arrivalTime: flightData.arrivalTime.slice(0, 16),
        }
        
        formExtras.value = {
            terminal: flightData.terminal,
            gate: flightData.gate,
            baggageAllowance: flightData.baggageAllowance,
            facilities: flightData.facilities,
        }
        
        // Ambil data pesawat untuk mendapatkan kapasitas
        // (Asumsi `fetchAirplanes` dengan filter mengembalikan 1 data)
        const planes = await airplaneStore.fetchAirplanes({ keyword: flightData.airplaneId, isActive: 'y' });
        if (planes && planes.length > 0) {
            selectedAirplaneCapacity.value = planes[0].seatCapacity;
        }

        formClasses.value = flightData.classes.map(cls => ({ 
            ...cls, 
            id: (cls as any).id || null, // Coba ambil ID jika ada
            flightId: flightData.flightNumber 
        }));
        originalClasses.value = JSON.parse(JSON.stringify(formClasses.value));
        
    } else {
        toast.error('Flight not found.')
        router.push('/flight/all')
    }
    
    isPageLoading.value = false
})

function onAirplaneSelected(airplane: any) {
    if(airplane) {
        selectedAirplaneCapacity.value = airplane.seatCapacity
    }
}

function handleCancel() {
    router.push(`/flight/${flightId}`)
}

async function handleSubmit() {
    isSaving.value = true

    // 1. Buat payload UpdateFlightDTO
    const flightPayload: UpdateFlightDTO = {
        id: flightId,
        // Kirim string 'YYYY-MM-DDTHH:mm'
        departureTime: formRoute.value.departureTime,
        arrivalTime: formRoute.value.arrivalTime,
        terminal: formExtras.value.terminal,
        gate: formExtras.value.gate,
        baggageAllowance: Number(formExtras.value.baggageAllowance),
        facilities: formExtras.value.facilities,
    }

    // 2. Update Flight Info
    const flightResult = await flightStore.updateFlight(flightPayload)
    if (!flightResult) {
        isSaving.value = false
        return
    }

    // 3. Sinkronisasi ClassFlight
    
    // 3a. Update/Create
    for (const localClass of formClasses.value) {
        if (localClass.id) { // Jika punya ID, UPDATE
            const payload: ClassFlightRequestDTO = {
                id: localClass.id,
                flightId: flightId,
                classType: localClass.classType,
                seatCapacity: Number(localClass.seatCapacity),
                price: Number(localClass.price)
            }
            await classFlightStore.updateClassFlight(payload);
        } else { // Jika tidak punya ID, CREATE
            const payload: ClassFlightRequestDTO = {
                flightId: flightId,
                classType: localClass.classType,
                seatCapacity: Number(localClass.seatCapacity),
                price: Number(localClass.price)
            }
            await classFlightStore.createClassFlight(payload);
        }
    }
    
    // 3b. Delete
    const newClassIds = new Set(formClasses.value.map(c => c.id).filter(Boolean));
    for (const originalClass of originalClasses.value) {
        if (originalClass.id && !newClassIds.has(originalClass.id)) {
            await classFlightStore.deleteClassFlight(originalClass.id);
        }
    }

    toast.success('Flight updated successfully!')
    isSaving.value = false
    router.push(`/flight/${flightId}`)
}
</script>