<template>
    <Card class="rounded-2xl bg-primary/10 border-primary">
        <CardContent class="pt-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
                <div class="flex items-center gap-2">
                    <PlaneTakeoff class="h-6 w-6 text-primary" />
                    <div>
                        <Label class="text-xs">Departure</Label>
                        <p v-if="departureFlight" class="font-semibold">{{ departureFlight.flightNumber }}</p>
                        <p v-else class="text-muted-foreground font-medium">Please select a departure flight</p>
                    </div>
                </div>
                
                <div class="flex items-center gap-2">
                    <PlaneLanding class="h-6 w-6 text-primary" />
                    <div>
                        <Label class="text-xs">Return</Label>
                        <p v-if="returnFlight" class="font-semibold">{{ returnFlight.flightNumber }}</p>
                        <p v-else class="text-muted-foreground font-medium">Please select a return flight</p>
                    </div>
                </div>
            </div>

            <Button 
                size="lg" 
                class="bg-green-600 hover:bg-green-700" 
                :disabled="!departureFlight || !returnFlight"
                @click="$emit('proceed')"
            >
                <CheckCircle class="h-4 w-4 mr-2" />
                Proceed to Booking
            </Button>
        </CardContent>
    </Card>
</template>

<script setup lang="ts">
import type { PropType } from 'vue'
import type { FlightResponseDTO } from '@/interfaces/flight.interface'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { PlaneTakeoff, PlaneLanding, CheckCircle } from 'lucide-vue-next'

defineProps({
    departureFlight: {
        type: Object as PropType<FlightResponseDTO | null>,
        default: null
    },
    returnFlight: {
        type: Object as PropType<FlightResponseDTO | null>,
        default: null
    }
})

defineEmits(['proceed'])
</script>