<template>
    <div class="space-y-4">
        <div class="flex justify-center gap-6">
            <div class="flex items-center gap-2">
                <div class="h-4 w-4 rounded border border-green-600 bg-green-100"></div>
                <span class="text-sm">Available</span>
            </div>
            <div class="flex items-center gap-2">
                <div class="h-4 w-4 rounded border border-red-600 bg-red-100"></div>
                <span class="text-sm">Booked</span>
            </div>
        </div>

        <div class="max-h-60 overflow-y-auto pr-2">
            <div class="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 gap-2">
                <div
                    v-for="seat in seats"
                    :key="seat.id ?? seat.seatCode"
                    :class="[
                        'rounded p-1.5 text-center text-xs font-medium border cursor-default',
                        seat.booked
                        ? 'bg-red-100 border-red-400 text-red-800'
                        : 'bg-green-100 border-green-400 text-green-800'
                    ]"
                    >
                    {{ seat.seatCode.split('-').pop() }}
                    </div>

            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import type { PropType } from 'vue'
import type { SeatResponseDTO } from '@/interfaces/seat.interface'

defineProps({
    seats: {
        type: Array as PropType<SeatResponseDTO[]>,
        required: true,
        default: () => []
    }
})

console.log()
</script>