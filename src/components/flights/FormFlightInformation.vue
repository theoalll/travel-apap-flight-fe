<template>
    <Card class="rounded-2xl">
        <CardHeader>
            <CardTitle class="text-xl flex items-center gap-2">
                <Info class="h-5 w-5" />
                Basic Information
            </CardTitle>
            <CardDescription>
                Flight details and airline information.
            </CardDescription>
        </CardHeader>
        <CardContent class="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <div v-if="isUpdate" class="space-y-2">
                <Label for="flightNumber">Flight Number</Label>
                <Input
                    id="flightNumber"
                    :model-value="localFlightNumber"
                    disabled 
                />
            </div>
            
            <div v-if="isUpdate" class="space-y-2">
                <Label for="flightStatus">Flight Status</Label>
                <Input
                    id="flightStatus"
                    :model-value="localFlightStatus"
                    disabled
                />
            </div>

            <div class="space-y-2">
                <Label for="airline">Airline *</Label>
                <Select 
                    v-model="localAirlineId" 
                    :disabled="isUpdate || airlineStore.loading"
                >
                    <SelectTrigger id="airline">
                        <SelectValue placeholder="Select Airline" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem 
                            v-for="airline in airlineStore.airlines" 
                            :key="airline.id" 
                            :value="airline.id"
                        >
                            {{ airline.name }}
                        </SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div class="space-y-2">
                <Label for="airplane">Airplane *</Label>
                <Select 
                    v-model="localAirplaneId"
                    :disabled="isUpdate || !localAirlineId || airplaneStore.loading"
                >
                    <SelectTrigger id="airplane">
                        <SelectValue placeholder="Select Airplane" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem 
                            v-for="plane in availableAirplanes" 
                            :key="plane.id" 
                            :value="plane.id"
                        >
                            {{ plane.model }} (ID: {{ plane.id }})
                        </SelectItem>
                        <SelectItem v-if="!localAirlineId" value="none" disabled>
                            Select an airline first
                        </SelectItem>
                        <SelectItem v-if="localAirlineId && availableAirplanes.length === 0 && !isUpdate" value="none" disabled>
                            No active airplanes for this airline
                        </SelectItem>
                    </SelectContent>
                </Select>
            </div>
        </CardContent>
    </Card>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, computed } from 'vue'
import { useAirlineStore } from '@/stores/airline.store'
import { useAirplaneStore } from '@/stores/airplane.store'
import type { AirplaneResponseDTO } from '@/interfaces/airplane.interface'

// Shadcn
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input' // <-- Impor baru
import { Info } from 'lucide-vue-next'

// --- Props & Emits ---
const props = defineProps<{
    modelValue: { airlineId: string, airplaneId: string, flightStatus: string, flightNumber: string };
    isUpdate: boolean;
}>()

const emit = defineEmits(['update:modelValue', 'airplane-selected'])

const airlineStore = useAirlineStore()
const airplaneStore = useAirplaneStore()

// --- State ---
const localAirlineId = computed({
    get: () => props.modelValue.airlineId,
    set: (value) => emit('update:modelValue', { ...props.modelValue, airlineId: value, airplaneId: '' })
})
const localAirplaneId = computed({
    get: () => props.modelValue.airplaneId,
    set: (value) => {
        const selected = availableAirplanes.value.find(p => p.id === value);
        emit('update:modelValue', { ...props.modelValue, airplaneId: value });
        emit('airplane-selected', selected); 
    }
})
const localFlightNumber = computed({
    get: () => props.modelValue.flightNumber,
    set: (value) => emit('update:modelValue', { ...props.modelValue, flightNumber: value })
})
const localFlightStatus = computed({
    get: () => props.modelValue.flightStatus,
    set: (value) => emit('update:modelValue', { ...props.modelValue, flightStatus: value })
})

const availableAirplanes = ref<AirplaneResponseDTO[]>([])

// --- Watcher ---
// fetch pesawat 'active' (y) untuk mode create,
// dan fetch SEMUA pesawat (undefined) untuk mode update (agar pesawat yg dipilih muncul)
watch(localAirlineId, async (newAirlineId) => {
    if (newAirlineId) {
        availableAirplanes.value = [];
        const planes = await airplaneStore.fetchAirplanes({ 
            airline: newAirlineId, 
            isActive: props.isUpdate ? undefined : 'y' // 'y' untuk create, semua untuk update
        });
        if (planes) {
            availableAirplanes.value = planes;
        }
    }
}, { immediate: true }) // immediate: true untuk fetch saat load (mode update)

onMounted(() => {
    if (airlineStore.airlines.length === 0) {
        airlineStore.fetchAirlines();
    }
})
</script>