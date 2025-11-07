<template>
  <Card class="rounded-2xl">
    <CardHeader>
      <CardTitle class="text-xl flex items-center gap-2">
        <Plane v-if="title.includes('Departure')" class="h-5 w-5" />
        <PlaneLanding v-else class="h-5 w-5" />
        {{ title }}
      </CardTitle>
      <CardDescription>
        Flight: <span class="font-medium text-foreground">{{ flight.flightNumber }}</span> 
        ({{ flight.originAirport.code }} &rarr; {{ flight.destinationAirport.code }})
      </CardDescription>
    </CardHeader>
    <CardContent class="space-y-6">
      
      <div>
        <Label class="text-base font-medium">Select Flight Class</Label>
        <p class="text-sm text-muted-foreground">This class selection applies to all passengers in this booking.</p>
        <RadioGroup v-model="localAssignment.classFlightId" class="mt-2 grid grid-cols-1 md:grid-cols-3 gap-3">
          <Label
            v-for="cls in flight.classes"
            :key="cls.id!"
            :for="`cls-${flight.flightNumber}-${cls.id}`"
            :class="[
                'flex flex-col rounded-lg border p-4 cursor-pointer transition-colors',
                localAssignment.classFlightId === cls.id
                ? 'border-primary ring-2 ring-primary'
                : 'hover:bg-accent/50'
            ]"
            >
            <div class="flex items-center justify-between">
              <span class="font-semibold">{{ cls.classType }}</span>
              <RadioGroupItem :value="cls.id!" :id="`cls-${flight.flightNumber}-${cls.id}`" />
            </div>
            <span class="text-sm text-muted-foreground">{{ cls.availableSeats }} seats available</span>
            <span class="text-lg font-bold text-green-600 mt-1">{{ formatCurrency(cls.price) }}</span>
          </Label>
        </RadioGroup>
      </div>

      <div v-if="localAssignment.classFlightId" class="space-y-4">
        <Separator />
        <h3 class="text-base font-medium">Select Seat for Each Passenger</h3>
        
        <div v-if="isLoadingSeats" class="flex items-center text-muted-foreground">
          <Loader2 class="h-4 w-4 mr-2 animate-spin" />
          Loading available seats...
        </div>
        
        <div v-else class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          <Card 
            v-for="(passenger, index) in selectedPassengers" 
            :key="passenger.id"
            class="rounded-lg"
          >
            <CardHeader class="pb-4">
              <CardTitle class="text-base">
                {{ passenger.fullName }}
              </CardTitle>
              <CardDescription>
                Passenger {{ index + 1 }}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div class="space-y-1">
                <Label :for="`seat-${flight.flightNumber}-${index}`">Seat</Label>
                <ComboBoxDropdown
                  :id="`seat-${flight.flightNumber}-${index}`"
                  :model-value="localAssignment.seatAssignments[index] ? localAssignment.seatAssignments[index]!.toString() : undefined"
                  :options="seatOptions(localAssignment.seatAssignments[index])"
                  @update:model-value="value => localAssignment.seatAssignments[index] = (value ? parseInt(value, 10) : null)"
                  placeholder="Search seat..."
                />
                <p v-if="!localAssignment.seatAssignments[index] && availableSeatsForClass(null).length === 0" class="text-sm text-destructive">
                  No available seats in this class.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import type { PropType } from 'vue'

// Stores
import { useSeatStore } from '@/stores/seat.store'

// Types
import type { FlightResponseDTO } from '@/interfaces/flight.interface'
import type { PassengerResponseDTO } from '@/interfaces/passenger.interface'
import type { SeatResponseDTO } from '@/interfaces/seat.interface'

// Components
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Separator } from '@/components/ui/separator'
import ComboBoxDropdown from '@/components/flights/ComboBoxDropdown.vue'
import { Loader2, Plane, PlaneLanding } from 'lucide-vue-next'

// --- Interface for v-model ---
interface FlightAssignmentState {
  classFlightId: number | null
  seatAssignments: (number | null)[]
}

// --- Props & Emits ---
const props = defineProps({
  title: {
    type: String,
    required: true
  },
  flight: {
    type: Object as PropType<FlightResponseDTO>,
    required: true
  },
  selectedPassengers: {
    type: Array as PropType<PassengerResponseDTO[]>,
    required: true
  },
  modelValue: { // v-model
    type: Object as PropType<FlightAssignmentState>,
    required: true
  }
})

const emit = defineEmits(['update:modelValue'])

// --- Store ---
const seatStore = useSeatStore()
const isLoadingSeats = ref(false)
const allSeatsForFlight = ref<SeatResponseDTO[]>([])

// --- v-model Logic ---
const localAssignment = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

// --- Watchers ---
// Hanya reset kursi jika kelas *berubah* secara manual
watch(() => localAssignment.value.classFlightId, (newClassId, oldClassId) => {
  if (newClassId !== oldClassId && oldClassId !== null) { 
      localAssignment.value.seatAssignments = Array(props.selectedPassengers.length).fill(null)
      if (newClassId) {
        fetchSeats()
      }
  }
})

// Sesuaikan ukuran array seatAssignments jika jumlah penumpang berubah
watch(() => props.selectedPassengers.length, (newCount) => {
  const newSeats = Array(newCount).fill(null)
  localAssignment.value.seatAssignments.forEach((seatId, index) => {
    if (index < newCount) {
      newSeats[index] = seatId
    }
  })
  localAssignment.value.seatAssignments = newSeats
}, { immediate: true }) 


// --- onMounted ---
// Panggil fetchSeats() saat komponen dimuat JIKA classId sudah ada
onMounted(() => {
    if (localAssignment.value.classFlightId) {
        fetchSeats()
    }
})

// --- Methods ---
async function fetchSeats() {
  isLoadingSeats.value = true
  // Ambil semua data kursi untuk penerbangan ini
  allSeatsForFlight.value = await seatStore.fetchSeatsByFlight(props.flight.flightNumber)
  isLoadingSeats.value = false
}

// --- Computed (LOGIKA DIPERBAIKI) ---

/**
 * Menghasilkan daftar kursi yang valid untuk dropdown.
 * Aturan:
 * 1. Kursi harus di kelas yang dipilih.
 * 2. Kursi tidak boleh dipilih oleh penumpang LAIN di form ini.
 * 3. Kursi harus (A) belum dibooking ATAU (B) kursi ini adalah kursi yang saat ini dipegang oleh penumpang.
 */
const availableSeatsForClass = (currentSeatId: number | null) => {
  const selectedClassId = localAssignment.value.classFlightId
  if (!selectedClassId) return []

  // Kursi yang sudah dipilih oleh penumpang LAIN di form ini
  const seatsTakenInForm = localAssignment.value.seatAssignments
    .filter(id => id !== null && id !== currentSeatId) 

  return allSeatsForFlight.value.filter(seat => {
    // 1. Kursi harus di kelas yang dipilih
    if (seat.classFlightId !== selectedClassId) return false

    // 2. Kursi tidak boleh dipilih oleh penumpang LAIN di form ini
    if (seatsTakenInForm.includes(seat.id!)) return false

    // 3. (B) Kursi ini adalah kursi yang saat ini dipegang oleh penumpang (selalu izinkan)
    if (seat.id === currentSeatId) return true

    // 4. (A) Jika bukan kursi saat ini, kursi harus available (belum di-book)
    return !seat.booked;
  })
}

// Konversi data untuk ComboBox Kursi
const seatOptions = (currentSeatId: number | null) => {
  return availableSeatsForClass(currentSeatId).map(seat => ({
    value: seat.id!.toString(),
    label: seat.seatCode
  }));
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(value || 0)
}
</script>