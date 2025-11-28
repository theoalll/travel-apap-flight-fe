<template>
    <Card class="rounded-2xl">
        <CardHeader class="pb-4">
            <div class="flex gap-2" v-if="role === 'CUSTOMER' || role === 'SUPERADMIN'">
                <Button 
                    :variant="mode === 'oneway' ? 'default' : 'outline'" 
                    @click="$emit('update:mode', 'oneway')"
                    class="rounded-full"
                >
                    <ArrowRightLeft class="h-4 w-4 mr-2" /> One-Way
                </Button>
                <Button 
                    :variant="mode === 'roundtrip' ? 'default' : 'outline'" 
                    @click="$emit('update:mode', 'roundtrip')"
                    class="rounded-full"
                >
                    <Repeat class="h-4 w-4 mr-2" /> Round Trip
                </Button>
            </div>
        </CardHeader>
        <CardContent class="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-3 gap-4">
            
            <div class="space-y-1">
                <Label for="origin">Origin</Label>
                <ComboboxDropdown
                    :options="airportOptions"
                    v-model="localFilters.originAirport"
                    placeholder="Airport code (e.g., CGK)"
                />
            </div>

            <div class="space-y-1">
                <Label for="destination">Destination</Label>
                <ComboboxDropdown
                    :options="airportOptions"
                    v-model="localFilters.destinationAirport"
                    placeholder="Airport code (e.g., SIN)"
                />
            </div>

            <div class="space-y-1">
                <Label for="airline">Airline</Label>
                <Input id="airline" v-model="localFilters.airline" placeholder="Search airline..." />
            </div>

            <div class="space-y-1">
                <Label for="status">Status</Label>
                <Select v-model="localFilters.status">
                    <SelectTrigger id="status">
                        <SelectValue placeholder="All Statuses" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="All">All Statuses</SelectItem>
                        <SelectItem value="1">Scheduled</SelectItem>
                        <SelectItem value="2">In Flight</SelectItem>
                        <SelectItem value="3">Finished</SelectItem>
                        <SelectItem value="4">Delayed</SelectItem>
                        <SelectItem value="5" v-if="role != 'CUSTOMER'">Cancelled</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div class="space-y-1 md:col-span-2 lg:col-span-2">
                <Label for="search">Search</Label>
                <Input id="search" v-model="localFilters.keyword" placeholder="Flight number or airline..." />
            </div>

            <div class="flex items-end space-x-2 pb-1" v-if="role === 'SUPERADMIN' || role === 'FLIGHT_AIRLINE'">
                <div class="flex items-center space-x-2">
                    <Switch id="show-inactive" v-model="localFilters.isInactive" />
                    <Label for="show-inactive">Show Inactive</Label>
                </div>
            </div>

            <div class="flex items-end gap-2">
                <Button variant="outline" @click="handleReset" class="w-full">
                    <RotateCw class="h-4 w-4 mr-2" /> Reset
                </Button>
                <Button @click="handleApply" class="w-full" :disabled="loading">
                    <Loader2 v-if="loading" class="h-4 w-4 mr-2 animate-spin" />
                    <Search v-else class="h-4 w-4 mr-2" />
                    Search
                </Button>
            </div>
        </CardContent>
    </Card>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import type { PropType } from 'vue'
import type { AirlineResponseDTO } from '@/interfaces/airline.interface'
import type { AirportDTO } from '@/interfaces/helper/airport.interface'
import type { FlightFilterParams } from '@/stores/flight.store'

import ComboboxDropdown from './ComboBoxDropdown.vue'

// Shadcn
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { ArrowRightLeft, Repeat, RotateCw, Search, Loader2 } from 'lucide-vue-next'
import { getCurrentEndUser } from '@/lib/auth';

// props
const props = defineProps({
    mode: {
        type: String as PropType<'oneway' | 'roundtrip'>,
        required: true
    },
    airlines: {
        type: Array as PropType<AirlineResponseDTO[]>,
        required: true
    },
    airports: {
        type: Array as PropType<AirportDTO[]>,
        required: true
    },
    loading: {
        type: Boolean,
        default: false
    },
    // untuk round-trip
    modelValue: {
        type: Object as PropType<FlightFilterParams>,
        required: true
    }
})

const role = getCurrentEndUser()?.role;

const emit = defineEmits(['update:mode', 'update:modelValue', 'applyFilters'])

const localFilters = ref<FlightFilterParams>({ ...props.modelValue })

// Sync local state ketika props.modelValue berubah
watch(() => props.modelValue, (newVal) => {
    localFilters.value = { ...newVal }
}, { deep: true })

const airportOptions = computed(() => {
    return props.airports.map(airport => ({
        value: airport.code,
        label: `${airport.name} (${airport.code})`
    }))
})

function handleReset() {
    localFilters.value = {
        originAirport: '',
        destinationAirport: '',
        airline: '',
        status: '',
        isInactive: undefined,
        keyword: ''
    }
    emit('update:modelValue', localFilters.value)
    emit('applyFilters')
}

function handleApply() {
    emit('update:modelValue', localFilters.value)
    emit('applyFilters')
}
</script>