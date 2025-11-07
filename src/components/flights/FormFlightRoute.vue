<template>
    <Card class="rounded-2xl">
        <CardHeader>
            <CardTitle class="text-xl flex items-center gap-2">
                <MapPin class="h-5 w-5" />
                Route Information
            </CardTitle>
            <CardDescription>
                Origin, destination, and schedule details.
            </CardDescription>
        </CardHeader>
        <CardContent class="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <div class="space-y-2">
                <Label for="origin">Origin Airport *</Label>
                <ComboboxDropdown
                    :options="airportOptions"
                    v-model="localForm.originAirportCode"
                    placeholder="Select Origin Airport"
                    :disabled="isUpdate"
                />
            </div>

            <div class="space-y-2">
                <Label for="destination">Destination Airport *</Label>
                <ComboboxDropdown
                    :options="airportOptions"
                    v-model="localForm.destinationAirportCode"
                    placeholder="Select Destination Airport"
                    :disabled="isUpdate"
                />
            </div>

            <div class="space-y-2">
                <Label for="departure">Departure Time *</Label>
                <Input
                    id="departure"
                    type="datetime-local"
                    v-model="localForm.departureTime"
                />
            </div>
            
            <div class="space-y-2">
                <Label for="arrival">Arrival Time *</Label>
                <Input
                    id="arrival"
                    type="datetime-local"
                    v-model="localForm.arrivalTime"
                />
            </div>
        </CardContent>
    </Card>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useAirportStore } from '@/stores/airport.store'
import type { AirportDTO } from '@/interfaces/helper/airport.interface'

// Shadcn
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input' // <-- Import Input
import ComboboxDropdown from './ComboBoxDropdown.vue' 
import { MapPin } from 'lucide-vue-next'

// --- Props & Emits (v-model) ---
const props = defineProps<{
    modelValue: {
        originAirportCode: string;
        destinationAirportCode: string;
        departureTime: string; // Sekarang string YYYY-MM-DDTHH:mm
        arrivalTime: string; // Sekarang string YYYY-MM-DDTHH:mm
    };
    isUpdate: boolean;
}>()

const emit = defineEmits(['update:modelValue'])

// --- Store ---
const airportStore = useAirportStore()

// --- State ---
// v-model sekarang langsung mem-bind string YYYY-MM-DDTHH:mm
// Sesuai format <input type="datetime-local">
const localForm = computed({
    get: () => props.modelValue,
    set: (value) => emit('update:modelValue', value)
})

// --- Computed ---
const airportOptions = computed(() => {
    return airportStore.airports.map((airport: AirportDTO) => ({
        value: airport.code,
        label: `${airport.name} (${airport.code})`
    }))
})

// --- Lifecycle ---
onMounted(() => {
    airportStore.fetchAirports();
})
</script>