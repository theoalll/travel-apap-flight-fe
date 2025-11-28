<template>
    <Card class="rounded-2xl">
        <CardHeader>
            <div class="flex justify-between items-center">
                <CardTitle class="text-2xl">{{ classData.classType }}</CardTitle>
                <span class="text-2xl font-bold text-green-600">{{ formatCurrency(classData.price) }}</span>
            </div>
        </CardHeader>
        <CardContent class="space-y-4">
            
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Card class="rounded-lg bg-muted/50">
                    <CardHeader class="pb-2">
                        <CardDescription>TOTAL SEATS</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p class="text-3xl font-bold">{{ totalSeats }}</p>
                    </CardContent>
                </Card>
                <Card class="rounded-lg bg-muted/50">
                    <CardHeader class="pb-2">
                        <CardDescription>AVAILABLE</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p class="text-3xl font-bold text-green-600">{{ availableSeats }}</p>
                    </CardContent>
                </Card>
                <Card class="rounded-lg bg-muted/50">
                    <CardHeader class="pb-2">
                        <CardDescription>BOOKED</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p class="text-3xl font-bold text-red-600">{{ bookedSeats }}</p>
                    </CardContent>
                </Card>
            </div>

            <div>
                <Label class="text-sm text-muted-foreground">{{ occupancy.toFixed(0) }}% occupied</Label>
                <Progress :model-value="occupancy" class="mt-1 h-2" />
            </div>

            <Separator />

            <Button
                variant="outline"
                class="w-full"
                @click="isMapOpen = !isMapOpen"
            >
                <ChevronDown :class="['h-4 w-4 mr-2 transition-transform', isMapOpen ? 'rotate-180' : '']" />
                {{ isMapOpen ? 'Hide Seat Map' : 'Show Seat Map' }}
            </Button>

            <div v-if="isMapOpen" class="border rounded-lg p-4">
                <FlightSeatMap 
                    :seats="seats" 
                    :passenger-map="passengerMap"
                />
            </div>

        </CardContent>
    </Card>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { PropType } from 'vue'
import type { ClassFlightResponseDTO } from '@/interfaces/classFlight.interface'
import type { SeatResponseDTO } from '@/interfaces/seat.interface'
import FlightSeatMap from './FlightSeatMap.vue'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { Label } from '@/components/ui/label'
import { ChevronDown } from 'lucide-vue-next'

const props = defineProps({
    classData: {
        type: Object as PropType<ClassFlightResponseDTO>,
        required: true
    },
    seats: {
        type: Array as PropType<SeatResponseDTO[]>,
        required: true,
        default: () => []
    },
    // NEW PROP
    passengerMap: {
        type: Object as PropType<Record<string, string>>,
        default: () => ({})
    }
})

// State lokal untuk tombol toggle
const isMapOpen = ref(false)

const totalSeats = computed(() => props.classData.seatCapacity)
const availableSeats = computed(() => props.classData.availableSeats)
const bookedSeats = computed(() => totalSeats.value - availableSeats.value)

const occupancy = computed(() => {
    if (totalSeats.value === 0) return 0
    return (bookedSeats.value / totalSeats.value) * 100
})

function formatCurrency(value: number) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(value)
}
</script>