<template>
    <main class="container max-w-3xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div class="space-y-6">

            <header class="flex flex-col items-center text-center gap-2">
                <div class="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center border-4 border-primary/20">
                    <Plane class="h-8 w-8 text-primary" />
                </div>
                <h1 class="text-3xl font-bold tracking-tight">
                    Register New Airplane
                </h1>
                <p class="text-lg text-muted-foreground">
                    Add a new airplane to your aircraft fleet.
                </p>
            </header>

            <form @submit.prevent="onSubmit">
                <Card class="rounded-2xl">
                    <CardContent class="pt-6 space-y-6">
                        
                        <div class="space-y-2">
                            <Label for="airlineId">Airline *</Label>
                            <Select v-model="formData.airlineId">
                                <SelectTrigger id="airlineId">
                                    <SelectValue placeholder="Select an airline" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem 
                                        v-for="airline in airlines" 
                                        :key="airline.id" 
                                        :value="airline.id"
                                    >
                                        {{ airline.name }}
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div class="space-y-2">
                            <Label for="model">Aircraft Model *</Label>
                            <Input 
                                id="model" 
                                v-model="formData.model" 
                                placeholder="e.g., Boeing 737-800, Airbus A320" 
                            />
                            <p class="text-sm text-muted-foreground">
                                Enter the full model name of the aircraft.
                            </p>
                        </div>

                        <div class="space-y-2">
                            <Label for="seatCapacity">Seat Capacity *</Label>
                            <Input 
                                id="seatCapacity" 
                                type="number" 
                                v-model.number="formData.seatCapacity" 
                                placeholder="e.g., 180" 
                            />
                            <p class="text-sm text-muted-foreground">
                                Total passenger seat capacity.
                            </p>
                        </div>

                        <div class="space-y-2">
                            <Label for="manufactureYear">Manufacture Year *</Label>
                            <Input 
                                id="manufactureYear" 
                                type="number" 
                                v-model.number="formData.manufactureYear" 
                                placeholder="e.g., 2020" 
                            />
                            <p class="text-sm text-muted-foreground">
                                Year the aircraft was manufactured (1900 - 2025).
                            </p>
                        </div>

                        <Alert class="rounded-lg bg-blue-50 border-blue-200">
                            <Info class="h-5 w-5 text-blue-600" />
                            <AlertTitle class="text-blue-800 font-semibold">Auto-Generated Registration Number</AlertTitle>
                            <AlertDescription class="text-blue-700">
                                The registration number (e.g., GA-ABC) will be automatically generated after successful registration.
                            </AlertDescription>
                        </Alert>

                    </CardContent>
                    <CardFooter class="flex justify-end gap-3">
                        <Button type="button" variant="outline" size="lg" @click="handleCancel">
                            Cancel
                        </Button>
                        <Button type="submit" size="lg" :disabled="isLoading">
                            <Loader2 v-if="isLoading" class="h-4 w-4 mr-2 animate-spin" />
                            Register Airplane
                        </Button>
                    </CardFooter>
                </Card>
            </form>
        </div>

        <VModal v-model="isSuccessModalOpen">
            <template #title>
                <div class="flex flex-col items-center gap-4 pt-4">
                    <div class="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center border-4 border-green-200">
                        <CheckCircle class="h-8 w-8 text-green-600" />
                    </div>
                    <span class="text-2xl font-semibold">Airplane Registered Successfully!</span>
                </div>
            </template>
            
            <template #default>
                <div v-if="registeredAirplane" class="space-y-2 rounded-xl bg-muted p-4">
                    <div class="flex justify-between items-center">
                        <span class="text-sm text-muted-foreground flex items-center gap-2">
                            <FilePen class="h-4 w-4" /> REGISTRATION NUMBER
                        </span>
                        <strong class="text-lg">{{ registeredAirplane.id }}</strong>
                    </div>
                    <div class="flex justify-between items-center">
                        <span class="text-sm text-muted-foreground flex items-center gap-2">
                            <Plane class="h-4 w-4" /> MODEL
                        </span>
                        <span class="font-medium">{{ registeredAirplane.model }}</span>
                    </div>
                    <div class="flex justify-between items-center">
                        <span class="text-sm text-muted-foreground flex items-center gap-2">
                            <Building class="h-4 w-4" /> AIRLINE
                        </span>
                        <span class="font-medium text-right">{{ registeredAirplane.airlineName }}</span>
                    </div>
                </div>
            </template>

            <template #footer>
                <div class="grid grid-cols-2 gap-3 w-full">
                    <Button variant="outline" size="lg" @click="handleViewAll">
                        <List class="h-4 w-4 mr-2" />
                        View All Airplanes
                    </Button>
                    <Button variant="default" size="lg" @click="handleRegisterAnother">
                        <Plus class="h-4 w-4 mr-2" />
                        Register Another
                    </Button>
                </div>
            </template>
        </VModal>
    </main>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAirplaneStore } from '@/stores/airplane.store'
import { useAirlineStore } from '@/stores/airline.store'

// Shadcn/ui Components
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import VModal from '@/components/common/VModal.vue'

// Icons
import { Plane, Info, Loader2, CheckCircle, List, Plus, FilePen, Building } from 'lucide-vue-next'

// Types
import type { AirplaneRequestDTO, AirplaneResponseDTO } from '@/interfaces/airplane.interface'
import type { AirlineResponseDTO } from '@/interfaces/airline.interface'

// --- State & Stores ---
const router = useRouter()
const airplaneStore = useAirplaneStore()
const airlineStore = useAirlineStore()

const airlines = ref<AirlineResponseDTO[]>([])
const isLoading = ref(false)
const isSuccessModalOpen = ref(false)
const registeredAirplane = ref<AirplaneResponseDTO | null>(null)

// Form state
const formData = ref<AirplaneRequestDTO>({
    airlineId: '',
    model: '',
    seatCapacity: 0,
    manufactureYear: new Date().getFullYear()
})

// --- Form Handler ---
async function onSubmit() {
    isLoading.value = true
    try {
        const payload: AirplaneRequestDTO = {
            ...formData.value,
            seatCapacity: Number(formData.value.seatCapacity),
            manufactureYear: Number(formData.value.manufactureYear),
        }
        
        const result = await airplaneStore.createAirplane(payload);
        
        if (result) {
            registeredAirplane.value = result;
            isSuccessModalOpen.value = true;
            // Reset form
            formData.value = {
                airlineId: '',
                model: '',
                seatCapacity: 100,
                manufactureYear: new Date().getFullYear()
            };
        }
    } catch (error) {
        console.error("Create airplane failed:", error)
    } finally {
        isLoading.value = false
    }
}

// --- Data Fetching ---
async function fetchAirlinesData() {
    try {
        const result = await airlineStore.fetchAirlines(); 
        if (result) {
            airlines.value = result;
        }
    } catch (error) {
        console.error("Failed to fetch airlines", error)
    }
}

// --- Modal/Button Handlers ---
function handleCancel() {
    router.push('/airplanes');
}

function handleViewAll() {
    isSuccessModalOpen.value = false;
    router.push('/airplanes');
}

function handleRegisterAnother() {
    isSuccessModalOpen.value = false;
    formData.value = {
        airlineId: '',
        model: '',
        seatCapacity: 0,
        manufactureYear: new Date().getFullYear()
    };
}

onMounted(() => {
    fetchAirlinesData();
})
</script>