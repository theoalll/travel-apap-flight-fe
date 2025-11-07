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
        <RadioGroup v-model="localModel.classFlightId" class="mt-2 grid grid-cols-1 md:grid-cols-3 gap-3">
          <Label
            v-for="cls in flight.classes"
            :key="cls.id!"
            :for="`cls-${flight.flightNumber}-${cls.id}`"
            :class="[
                'flex flex-col rounded-lg border p-4 cursor-pointer transition-colors',
                localModel.classFlightId === cls.id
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

      <div v-if="localModel.classFlightId" class="space-y-4">
        <h3 class="text-base font-medium">Select Passenger & Seat</h3>
        <div v-if="isLoadingSeats" class="flex items-center text-muted-foreground">
          <Loader2 class="h-4 w-4 mr-2 animate-spin" />
          Loading available seats...
        </div>
        <div v-else class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          <Card 
            v-for="(pax, index) in localModel.passengerSelections" 
            :key="index"
            class="rounded-lg"
          >
            <CardHeader class="pb-4">
              <CardTitle class="text-base">Passenger {{ index + 1 }}</CardTitle>
            </CardHeader>
            <CardContent class="space-y-4">
              <div class="space-y-1">
                <Label :for="`pax-${flight.flightNumber}-${index}`">Passenger Name</Label>
                <ComboBoxDropdown
                  :id="`pax-${flight.flightNumber}-${index}`"
                  v-model="pax.passengerId"
                  :options="passengerOptions(pax.passengerId)"
                  placeholder="Search passenger..."
                />
              </div>
              <div class="space-y-1">
                <Label :for="`seat-${flight.flightNumber}-${index}`">Seat</Label>
                <ComboBoxDropdown
                  :id="`seat-${flight.flightNumber}-${index}`"
                  :model-value="pax.seatId ? pax.seatId.toString() : undefined"
                  :options="seatOptions(pax.seatId)"
                  @update:model-value="value => pax.seatId = (value ? parseInt(value, 10) : null)"
                  placeholder="Search seat..."
                />
                <p v-if="!pax.seatId && availableSeatsForClass(null).length === 0" class="text-sm text-destructive">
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
import { ref, computed, watch } from 'vue'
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
// --- Hapus import Select ---
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
// --- Tambah import ComboBoxDropdown ---
import ComboBoxDropdown from '@/components/flights/ComboBoxDropdown.vue'
import { Loader2, Plane, PlaneLanding } from 'lucide-vue-next'

// --- Interface for v-model ---
interface PassengerSelection {
  passengerId: string | null
  seatId: number | null // Tetap number
}
interface BookingState {
  classFlightId: number | null
  passengerSelections: PassengerSelection[]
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
  passengerCount: {
    type: Number,
    required: true
  },
  allPassengersList: {
    type: Array as PropType<PassengerResponseDTO[]>,
    required: true
  },
  modelValue: {
    type: Object as PropType<BookingState>,
    required: true
  }
})

const emit = defineEmits(['update:modelValue'])

// --- Store ---
const seatStore = useSeatStore()
const isLoadingSeats = ref(false)
const allSeatsForFlight = ref<SeatResponseDTO[]>([])

// --- v-model Logic ---
const localModel = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

// --- Watchers ---
// Jika passenger count berubah, reset v-model
watch(() => props.passengerCount, (newCount) => {
  const newSelections = Array.from({ length: newCount }, (_, i) => 
    localModel.value.passengerSelections[i] || { passengerId: null, seatId: null }
  )
  localModel.value = {
    ...localModel.value,
    passengerSelections: newSelections
  }
})

// Jika class berubah, fetch kursi
watch(() => localModel.value.classFlightId, (newClassId) => {
  // Reset pilihan kursi
  localModel.value.passengerSelections.forEach(pax => pax.seatId = null)
  
  if (newClassId) {
    fetchSeats()
  }
})

// --- Methods ---
async function fetchSeats() {
  isLoadingSeats.value = true
  // Ambil data kursi dari backend
  allSeatsForFlight.value = await seatStore.fetchSeatsByFlight(props.flight.flightNumber)
  isLoadingSeats.value = false
}

// --- Computed ---
// Filter kursi berdasarkan Class ID yang dipilih DAN yang belum di-booking
const availableSeatsForClass = (currentSeatId: number | null) => {
  const selectedClassId = localModel.value.classFlightId
  if (!selectedClassId) return []

  // Kursi yang sudah dipilih oleh penumpang lain di form ini
  const seatsTakenInForm = localModel.value.passengerSelections
    .map(p => p.seatId)
    .filter(id => id !== null && id !== currentSeatId) // Filter ID yang valid dan bukan ID milik-ku

  return allSeatsForFlight.value.filter(seat =>
    seat.classFlightId === selectedClassId &&
    !seat.booked && // Belum di-booking di database
    !seatsTakenInForm.includes(seat.id!) // Belum di-booking di form ini
  )
}

// Filter penumpang agar tidak bisa dipilih 2x
const availablePassengers = (currentPassengerId: string | null) => {
  // Penumpang yang sudah dipilih oleh orang lain di form ini
  const passengersTakenInForm = localModel.value.passengerSelections
    .map(p => p.passengerId)
    .filter(id => id !== null && id !== currentPassengerId)

  return props.allPassengersList.filter(person =>
    !passengersTakenInForm.includes(person.id)
  )
}

// --- FUNGSI BARU: Konversi data untuk ComboBox ---
const passengerOptions = (currentPassengerId: string | null) => {
  return availablePassengers(currentPassengerId).map(person => ({
    value: person.id, // ID penumpang (string/uuid)
    label: `${person.fullName} (${person.idPassport})` // Label yang mudah dibaca
  }));
}

const seatOptions = (currentSeatId: number | null) => {
  return availableSeatsForClass(currentSeatId).map(seat => ({
    value: seat.id!.toString(), // ID kursi (number) diubah ke string
    label: seat.seatCode // Label yang mudah dibaca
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