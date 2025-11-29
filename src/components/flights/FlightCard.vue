<template>
    <Card class="rounded-2xl overflow-hidden" :class="{ 'border-2 border-primary': isSelected }">
        <CardHeader class="pb-4">
            <div class="flex justify-between items-center">
                <CardTitle class="text-2xl font-bold flex items-center gap-2">
                    <Plane class="h-6 w-6 text-primary" />
                    {{ flight.flightNumber }}
                </CardTitle>
                <div class="flex items-center gap-2">
                    <Badge :variant="flight.status === 'Scheduled' ? 'default' : 'secondary'" class="text-base px-3 py-1 rounded-lg">
                        {{ flight.status }}
                    </Badge>
                    <Button 
                        v-if="mode === 'roundtrip' && isDepartureJourney && canBook" 
                        size="sm"
                        :variant="isSelected ? 'default' : 'outline'"
                        class="bg-blue-600 hover:bg-blue-700 text-white"
                        @click="$emit('selectDeparture')"
                    >
                        <Check v-if="isSelected" class="h-4 w-4 mr-2" />
                        <PlaneTakeoff v-else class="h-4 w-4 mr-2" />
                        {{ isSelected ? 'Selected' : 'Select Departure' }}
                    </Button>

                    <Button 
                        v-if="mode === 'roundtrip' && isReturnJourney && canBook" 
                        size="sm"
                        :variant="isSelected ? 'default' : 'outline'"
                        class="bg-blue-600 hover:bg-blue-700 text-white"
                        @click="$emit('selectReturn')"
                    >
                        <Check v-if="isSelected" class="h-4 w-4 mr-2" />
                        <PlaneLanding v-else class="h-4 w-4 mr-2" />
                        {{ isSelected ? 'Selected' : 'Select Return' }}
                    </Button>

                    <Button 
                        v-if="mode === 'oneway' && canBook" 
                        size="sm"
                        @click="$emit('bookFlight')"
                        class="bg-blue-600 hover:bg-blue-700"
                    >
                        <Ticket class="h-4 w-4 mr-2" /> Book Flight
                    </Button>
                </div>
            </div>
        </CardHeader>
        <CardContent class="space-y-4">
            <div class="flex items-center justify-between">
                <div class="text-left">
                    <h3 class="text-3xl font-bold">{{ flight.originAirport.code }}</h3>
                    <p class="text-muted-foreground">{{ flight.originAirport.name }}</p>
                </div>
                <div class="flex flex-col items-center flex-shrink-0 mx-4">
                    <PlaneTakeoff class="h-5 w-5 text-primary" />
                    <Badge variant="outline" class="mt-2">{{ flight.duration }}</Badge>
                </div>
                <div class="text-right">
                    <h3 class="text-3xl font-bold">{{ flight.destinationAirport.code }}</h3>
                    <p class="text-muted-foreground">{{ flight.destinationAirport.name }}</p>
                </div>
            </div>

            <div class="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-2 text-sm text-muted-foreground">
                <div class="flex items-center gap-2"><Calendar class="h-4 w-4" /> {{ formatDate(flight.departureTime) }}</div>
                <div class="flex items-center gap-2"><Calendar class="h-4 w-4" /> {{ formatDate(flight.arrivalTime) }}</div>
                <div class="flex items-center gap-2"><Building class="h-4 w-4" /> {{ flight.airlineName }}</div>
                <div class="flex items-center gap-2"><Briefcase class="h-4 w-4" /> {{ flight.baggageAllowance }} kg</div>
                <div class="flex items-center gap-2"><DoorOpen class="h-4 w-4" /> {{ flight.terminal }}, {{ flight.gate }}</div>
                <div class="flex items-center gap-2"><Wifi class="h-4 w-4" /> {{ flight.facilities }}</div>
                <div class="flex items-center gap-2"><Plane class="h-4 w-4" /> {{ flight.airplaneModel }}</div>
            </div>

            <Separator />
            
            <div>
                <Label class="text-xs text-muted-foreground">AVAILABLE CLASSES</Label>
                <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2">
                    <div v-for="cls in flight.classes" :key="cls.classType">
                        <p class="font-semibold">{{ cls.classType }}</p>
                        <p class="text-sm text-muted-foreground">{{ cls.availableSeats }}/{{ cls.seatCapacity }} seats</p>
                        <p class="text-sm font-medium text-green-600">{{ formatCurrency(cls.price) }}</p>
                    </div>
                </div>
            </div>

        </CardContent>
        <CardFooter class="bg-muted/50 px-6 py-3 flex justify-end gap-2" v-if="role === 'SUPERADMIN' || role === 'FLIGHT_AIRLINE'">
            <Button variant="outline" size="sm" @click="$emit('viewDetail')" >
                <Search class="h-4 w-4 mr-2" /> Detail
            </Button>
            <Button variant="outline" size="sm" @click="$emit('update')" v-if="canUpdate">
                <Pencil class="h-4 w-4 mr-2" /> Update
            </Button>
            <Button variant="destructive" size="sm" @click="$emit('cancel')" v-if="canCancel">
                <XCircle class="h-4 w-4 mr-2" /> Cancel
            </Button>
        </CardFooter>
    </Card>
</template>

<script setup lang="ts">
import type { PropType } from 'vue'
import { computed } from 'vue'
import type { FlightResponseDTO } from '@/interfaces/flight.interface'

// Shadcn
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Label } from '@/components/ui/label'
import { getCurrentEndUser } from '@/lib/auth';

// Icons
import {
    Plane, PlaneTakeoff, PlaneLanding, Calendar, Building, Briefcase, DoorOpen, Wifi,
    Search, Pencil, XCircle, Ticket, Check
} from 'lucide-vue-next'

// --- Props ---
const props = defineProps({
    flight: {
        type: Object as PropType<FlightResponseDTO>,
        required: true
    },
    mode: {
        type: String as PropType<'oneway' | 'roundtrip'>,
        required: true
    },
    isSelected: {
        type: Boolean,
        default: false
    },
    isReturnJourney: {
        type: Boolean,
        default: false
    },
    isDepartureJourney: {
        type: Boolean,
        default: false
    }
})

// --- Emits ---
defineEmits(['viewDetail', 'update', 'cancel', 'bookFlight', 'selectDeparture', 'selectReturn'])

const role = getCurrentEndUser()?.role;

const status = computed(() => props.flight.status)

const canUpdate = computed(() => {
    return status.value === 'Scheduled' || status.value === 'Delayed'
})

const canBook = computed(() => {
    return status.value === 'Scheduled'
})

const canCancel = computed(() => {
    return status.value === 'Scheduled' || status.value === 'Delayed'
})

function formatCurrency(value: number) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(value)
}

function formatDate(dateString: string) {
    return new Date(dateString).toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    })
}
</script>