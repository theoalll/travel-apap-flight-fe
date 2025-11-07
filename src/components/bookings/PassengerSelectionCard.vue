<template>
    <Card class="rounded-2xl">
        <CardHeader>
            <CardTitle class="text-xl flex items-center gap-2">
                <Users class="h-5 w-5" />
                Passenger Details
            </CardTitle>
        </CardHeader>
        <CardContent class="space-y-6">
            <div class="max-w-xs">
                <Label for="passengers">Number of Passengers (Max 10)</Label>
                <Select v-model.number="localPassengerCount">
                    <SelectTrigger id="passengers">
                        <SelectValue placeholder="Select count" />
                    </SelectTrigger>
                    <SelectContent>
                    <SelectItem v-for="n in 10" :key="n" :value="n">{{ n }} Passenger(s)</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div v-if="localPassengerCount > 0" class="space-y-4">
                <Separator />
                <h3 class="text-base font-medium">Select Passengers</h3>
                <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    <div v-for="index in localPassengerCount" :key="index" class="space-y-1">
                        <Label :for="`pax-${index}`">Passenger {{ index }}</Label>
                        
                        <ComboBoxDropdown
                            :id="`pax-${index}`"
                            :model-value="localSelectedPassengers[index - 1] || undefined"
                            @update:model-value="newValue => handlePassengerUpdate(index - 1, newValue)"
                            :options="passengerOptions(localSelectedPassengers[index - 1] || null)"
                            placeholder="Search passenger..."
                        />
                        </div>
                </div>
            </div>
        </CardContent>
    </Card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { PropType } from 'vue'
import type { PassengerResponseDTO } from '@/interfaces/passenger.interface'

// Components
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import ComboBoxDropdown from '@/components/flights/ComboBoxDropdown.vue'
import { Users } from 'lucide-vue-next'

// --- Props (v-model) ---
const props = defineProps({
    passengerCount: {
        type: Number,
        required: true
    },
    selectedPassengerIds: {
        type: Array as PropType<(string | null)[]>,
        required: true
    },
    allPassengersList: {
        type: Array as PropType<PassengerResponseDTO[]>,
        required: true
    }
})

// --- Emits (v-model) ---
const emit = defineEmits(['update:passengerCount', 'update:selectedPassengerIds'])

const localPassengerCount = computed({
    get: () => props.passengerCount,
    set: (value) => emit('update:passengerCount', value)
})

const localSelectedPassengers = computed({
    get: () => props.selectedPassengerIds,
    set: (value) => emit('update:selectedPassengerIds', value)
})

// --- FUNGSI BARU UNTUK HANDLER ---
function handlePassengerUpdate(index: number, newValue: string) {
    // 1. Buat salinan array
    const newArray = [...localSelectedPassengers.value];
    
    // 2. Perbarui nilai di indeks.
    // ComboBoxDropdown akan meng-emit string kosong ('') jika dikosongkan.
    // Kita ubah '' menjadi null agar sesuai tipe data (string | null)[]
    newArray[index] = newValue || null; 
    
    // 3. Emit seluruh array baru ke parent
    emit('update:selectedPassengerIds', newArray);
}
// --- AKHIR FUNGSI BARU ---


// --- Computed ---

// Opsi penumpang (Combobox)
const passengerOptions = (currentPassengerId: string | null) => {
    return availablePassengers(currentPassengerId).map(person => ({
        value: person.id,
        label: `${person.fullName} (${person.idPassport})`
    }));
}

// Filter penumpang agar tidak bisa dipilih 2x
const availablePassengers = (currentPassengerId: string | null) => {
    // Penumpang yang sudah dipilih oleh orang lain di form ini
    const passengersTakenInForm = localSelectedPassengers.value
        .filter(id => id !== null && id !== currentPassengerId)

    return props.allPassengersList.filter(person =>
        !passengersTakenInForm.includes(person.id)
    )
}
</script>