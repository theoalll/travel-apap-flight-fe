<template>
  <main class="container max-w-5xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
    
    <div v-if="isLoading" class="flex justify-center items-center h-96">
      <Loader2 class="h-12 w-12 animate-spin text-primary" />
      <span class="ml-4 text-lg text-muted-foreground">Loading airplane details...</span>
    </div>

    <div v-else-if="!airplane" class="text-center">
      <h2 class="text-2xl font-semibold text-destructive">Airplane Not Found</h2>
      <p class="text-muted-foreground">The airplane you are looking for does not exist.</p>
      <Button asChild class="mt-4">
        <RouterLink to="/airplanes">
          <ArrowLeft class="h-4 w-4 mr-2" />
          Back to All Airplanes
        </RouterLink>
      </Button>
    </div>

    <div v-else class="space-y-8">
      
      <header class="space-y-2">
        <RouterLink to="/airplanes" class="flex items-center text-sm text-primary hover:underline">
          <ArrowLeft class="h-4 w-4 mr-1" />
          All Airplanes
        </RouterLink>
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
          <div>
            <h1 class="text-3xl font-bold tracking-tight">{{ airplane.id }}</h1>
            <p class="text-lg text-muted-foreground">{{ airplane.model }}</p>
          </div>
          <Badge :variant="airplane.status === 'Active' ? 'default' : 'destructive'" class="text-base px-4 py-1.5 rounded-lg w-fit">
            {{ airplane.status }}
          </Badge>
        </div>
      </header>

      <Card class="rounded-2xl">
        <CardHeader>
          <CardTitle class="text-xl flex items-center gap-2">
            <Info class="h-5 w-5" />
            Aircraft Details
          </CardTitle>
        </CardHeader>
        <CardContent class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="space-y-1">
            <Label class="text-muted-foreground">Airline</Label>
            <p class="font-semibold text-lg">{{ airplane.airlineName }}</p>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">Model</Label>
            <p class="font-semibold text-lg">{{ airplane.model }}</p>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">Registration ID</Label>
            <p class="font-semibold text-lg">{{ airplane.id }}</p>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">Seat Capacity</Label>
            <p class="font-semibold text-lg">{{ airplane.seatCapacity }}</p>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">Manufacture Year</Label>
            <p class="font-semibold text-lg">{{ airplane.manufactureYear }}</p>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">Registered On</Label>
            <p class="font-semibold text-lg">{{ formatDate(airplane.createdAt) }}</p>
          </div>
        </CardContent>
      </Card>

      <Card class="rounded-2xl">
        <CardHeader>
          <CardTitle class="text-xl flex items-center gap-2">
            <Plane class="h-5 w-5" />
            Flight History
          </CardTitle>
          <CardDescription>
            List of all flights associated with this aircraft.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Flight Number</TableHead>
                <TableHead>Route</TableHead>
                <TableHead>Departure</TableHead>
                <TableHead>Arrival</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <template v-if="relatedFlights.length === 0">
                <TableRow>
                  <TableCell :colspan="6" class="h-24 text-center">
                    No flights found for this airplane.
                  </TableCell>
                </TableRow>
              </template>
              <template v-else>
                <TableRow v-for="flight in relatedFlights" :key="flight.flightNumber">
                  <TableCell class="font-medium">{{ flight.flightNumber }}</TableCell>
                  <TableCell>{{ flight.originAirport.code }} &rarr; {{ flight.destinationAirport.code }}</TableCell>
                  <TableCell>{{ formatDate(flight.departureTime) }}</TableCell>
                  <TableCell>{{ formatDate(flight.arrivalTime) }}</TableCell>
                  <TableCell>
                    <Badge :variant="getStatusVariant(flight.status)" class="text-xs">
                      {{ flight.status }}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button variant="outline" size="sm" asChild>
                      <RouterLink :to="`/flight/${flight.flightNumber}`">
                        <Search class="h-4 w-4 mr-2" />
                        View
                      </RouterLink>
                    </Button>
                  </TableCell>
                </TableRow>
              </template>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  </main>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { useAirplaneStore } from '@/stores/airplane.store'
import { useFlightStore } from '@/stores/flight.store'
import { toast } from 'vue-sonner'

// Types
import type { AirplaneResponseDTO } from '@/interfaces/airplane.interface'
import type { FlightResponseDTO } from '@/interfaces/flight.interface'

// Komponen
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

// Icons
import { Loader2, ArrowLeft, Info, Plane, Search } from 'lucide-vue-next'

// --- State & Stores ---
const route = useRoute()
const router = useRouter()
const airplaneStore = useAirplaneStore()
const flightStore = useFlightStore()

const airplane = ref<AirplaneResponseDTO | null>(null)
const relatedFlights = ref<FlightResponseDTO[]>([])
const isLoading = ref(true)

const airplaneId = computed(() => route.params.id as string)

// --- Data Fetching ---
onMounted(async () => {
  if (!airplaneId.value) {
    toast.error('Invalid Airplane ID.')
    router.push('/airplanes')
    return
  }

  isLoading.value = true
  try {
    // 1. Fetch data pesawat
    // Backend tidak punya getById, jadi kita filter via 'all'
    const airplanes = await airplaneStore.fetchAirplanes({ 
      keyword: airplaneId.value,
      isActive: undefined // Cari active dan inactive
    })
    
    if (airplanes && airplanes.length > 0) {
      airplane.value = airplanes[0]
    } else {
      toast.error('Airplane not found.')
      router.push('/airplanes')
      return
    }

    // 2. Fetch data penerbangan
    // Backend tidak punya filter by airplaneId, jadi fetch all dan filter di client
    const allFlights = await flightStore.fetchFlights({ isInactive: "true" }) // Ambil semua (termasuk inactive)
    if (allFlights) {
      relatedFlights.value = allFlights.filter(f => f.airplaneId === airplaneId.value)
    }

  } catch (error: any) {
    toast.error(error.message || 'Failed to fetch details.')
  } finally {
    isLoading.value = false
  }
})

// --- Helper Functions ---
function formatDate(dateString: string) {
  return new Date(dateString).toLocaleString('id-ID', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
  })
}

function getStatusVariant(status: string): 'default' | 'secondary' | 'destructive' | 'outline' {
  if (status === 'Scheduled') return 'default'
  if (status === 'Finished') return 'secondary'
  if (status === 'Cancelled') return 'destructive'
  if (status === 'In Flight' || status === 'Delayed') return 'outline'
  return 'secondary'
}
</script>