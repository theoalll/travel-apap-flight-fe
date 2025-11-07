<template>
    <Card class="rounded-2xl">
        <CardHeader class="flex flex-row items-center justify-between">
            <div>
                <CardTitle class="text-xl flex items-center gap-2">
                    <Armchair class="h-5 w-5" />
                    Class Configuration
                </CardTitle>
                <CardDescription>
                    Configure seat classes and pricing.
                </CardDescription>
            </div>
            <Button type="button" @click="addClass" class="bg-green-600 hover:bg-green-700">
                <Plus class="h-4 w-4 mr-2" />
                Add Class
            </Button>
        </CardHeader>
        <CardContent class="space-y-4">
            
            <p v-if="localClasses.length === 0" class="text-center text-muted-foreground py-4">
                Click "Add Class" to get started.
            </p>

            <Card v-for="(cls, index) in localClasses" :key="index" class="rounded-lg border-dashed">
                <CardHeader class="flex flex-row items-center justify-between pb-4">
                    <CardTitle class="text-lg">Class {{ index + 1 }}</CardTitle>
                    <Button type="button" variant="destructive" size="sm" @click="removeClass(index)">
                        <Trash2 class="h-4 w-4 mr-2" />
                        Remove
                    </Button>
                </CardHeader>
                <CardContent class="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div class="space-y-2">
                        <Label :for="`classType-${index}`">Class Type *</Label>
                        <Select v-model="cls.classType">
                            <SelectTrigger :id="`classType-${index}`">
                                <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Economy">Economy</SelectItem>
                                <SelectItem value="Business">Business</SelectItem>
                                <SelectItem value="First">First</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div class="space-y-2">
                        <Label :for="`capacity-${index}`">Seat Capacity *</Label>
                        <Input :id="`capacity-${index}`" type="number" v-model.number="cls.seatCapacity" placeholder="e.g. 150" />
                        <p class="text-sm text-muted-foreground">Available: {{ cls.availableSeats }} seats</p>
                    </div>
                    <div class="space-y-2">
                        <Label :for="`price-${index}`">Price (IDR) *</Label>
                        <Input :id="`price-${index}`" type="number" v-model.number="cls.price" placeholder="e.g. 500000" />
                        <p class="text-sm text-muted-foreground">Formatted: {{ formatCurrency(cls.price) }}</p>
                    </div>
                </CardContent>
            </Card>

        </CardContent>
        <CardFooter class="flex justify-between items-center bg-muted/50 py-4 px-6 rounded-b-2xl">
            <div class="text-lg">
                Total Capacity: <strong class="text-primary">{{ totalCapacity }} seats</strong>
            </div>
            <div class="text-lg">
                Airplane Limit: <strong>{{ airplaneSeatCapacity || 0 }} seats</strong>
            </div>
        </CardFooter>
    </Card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { PropType } from 'vue'
import type { ClassFlightRequestDTO } from '@/interfaces/classFlight.interface'
// Shadcn
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Armchair, Plus, Trash2 } from 'lucide-vue-next'

// --- Props & Emits (v-model) ---
const props = defineProps({
    modelValue: {
        type: Array as PropType<ClassFlightRequestDTO[]>,
        required: true
    },
    airplaneSeatCapacity: {
        type: Number,
        required: true
    }
})

const emit = defineEmits(['update:modelValue'])

const localClasses = computed({
    get: () => props.modelValue,
    set: (value) => emit('update:modelValue', value)
})

// --- Computed ---
const totalCapacity = computed(() => {
    return localClasses.value.reduce((sum, cls) => sum + (Number(cls.seatCapacity) || 0), 0)
})

// --- Methods ---
function addClass() {
    localClasses.value.push({
        // id: undefined, // Dihilangkan agar sesuai DTO
        flightId: '', // Akan diisi oleh parent saat submit
        classType: 'Economy',
        seatCapacity: 50,
        availableSeats: 50, // Default available = capacity
        price: 500000
    })
}

function removeClass(index: number) {
    localClasses.value.splice(index, 1)
}

function formatCurrency(value: number) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(value || 0)
}
</script>