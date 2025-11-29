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
                    @click="handleSeatClick(seat)"
                    :class="[
                        'rounded p-1.5 text-center text-xs font-medium border transition-colors',
                        seat.booked
                            ? getBookedClass()
                            : 'bg-green-100 border-green-400 text-green-800 cursor-default'
                    ]"
                >
                    {{ seat.seatCode.split('-').pop() }}
                </div>
            </div>
        </div>

        <VModal v-model="isModalOpen">
            <template #title>
                <div class="flex items-center gap-2 pt-4">
                    <Info class="h-6 w-6 text-primary" />
                    <span class="text-xl font-semibold">Seat Detail</span>
                </div>
            </template>
            
            <template #default>
                <div v-if="selectedSeatInfo" class="space-y-4 py-2">
                    <div class="grid grid-cols-3 gap-y-4 text-sm">
                        
                        <div class="font-medium text-muted-foreground self-center">Seat Code</div>
                        <div class="col-span-2 font-bold text-lg">{{ selectedSeatInfo.code }}</div>
                        
                        <div class="font-medium text-muted-foreground self-center">Status</div>
                        <div class="col-span-2">
                            <span class="inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-red-100 text-red-800">
                                Booked
                            </span>
                        </div>

                        <div class="font-medium text-muted-foreground self-center">Passenger</div>
                        <div class="col-span-2 font-semibold text-base">{{ selectedSeatInfo.passengerName }}</div>
                    </div>
                </div>
            </template>

            <template #footer>
                <Button variant="outline" class="w-full sm:w-auto" @click="isModalOpen = false">
                    Close
                </Button>
            </template>
        </VModal>
    </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { PropType } from 'vue'
import type { SeatResponseDTO } from '@/interfaces/seat.interface'
import { useAuthStore } from '@/stores/auth.store'

// Components
import VModal from '@/components/common/VModal.vue'
import { Button } from '@/components/ui/button'
import { Info } from 'lucide-vue-next'

const props = defineProps({
    seats: {
        type: Array as PropType<SeatResponseDTO[]>,
        required: true,
        default: () => []
    },
    passengerMap: {
        type: Object as PropType<Record<string, string>>,
        default: () => ({})
    }
})

const authStore = useAuthStore()

// Cek apakah user adalah SUPERADMIN
const isSuperAdmin = computed(() => authStore.currentEndUser?.role === 'SUPERADMIN' || authStore.currentEndUser?.role === 'FLIGHT_AIRLINE')

// State untuk Modal
const isModalOpen = ref(false)
const selectedSeatInfo = ref<{ code: string, passengerName: string } | null>(null)

// Class dinamis untuk kursi yang dibooking
function getBookedClass() {
    const baseClass = 'bg-red-100 border-red-400 text-red-800'
    // Jika Superadmin, tambahkan cursor pointer dan hover effect
    if (isSuperAdmin.value) {
        return `${baseClass} cursor-pointer hover:bg-red-200`
    }
    return `${baseClass} cursor-default`
}

// Handler saat kursi diklik
function handleSeatClick(seat: SeatResponseDTO) {
    // Logika: Hanya munculkan pop-up jika kursi booked DAN user adalah SUPERADMIN
    if (seat.booked && isSuperAdmin.value) {
        selectedSeatInfo.value = {
            code: seat.seatCode,
            passengerName: props.passengerMap[seat.seatCode] || 'Unknown Passenger'
        }
        isModalOpen.value = true
    }
}
</script>