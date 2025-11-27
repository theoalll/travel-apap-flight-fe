<template>
    <main class="container max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div class="space-y-8">

            <header class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 class="text-3xl font-bold tracking-tight flex items-center gap-2">
                        <Plane class="h-7 w-7 text-primary" />
                        Airplane Management
                    </h1>
                    <p class="text-lg text-muted-foreground">
                        Manage your aircraft fleet and monitor airplane status.
                    </p>
                </div>
                <div class="flex items-center gap-2 flex-shrink-0">
                    <Button asChild size="lg">
                        <RouterLink to="/airplanes/create">
                            <Plus class="h-4 w-4 mr-2" />
                            Register Airplane
                        </RouterLink>
                    </Button>
                    <Button
                        variant="outline"
                        size="lg"
                        @click="resetFilters"
                    >
                        <RotateCw class="h-4 w-4 mr-2" />
                        Reset Filters
                    </Button>
                </div>
            </header>

            <Card class="rounded-2xl">
                <CardContent class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 pt-6">
                    <div class="space-y-1">
                        <Label for="search">Search</Label>
                        <Input 
                            id="search" 
                            v-model="filters.search" 
                            placeholder="Search by ID, model..." 
                        />
                    </div>
                    <div class="space-y-1">
                        <Label for="status">Status</Label>
                        <Select v-model="filters.status">
                            <SelectTrigger id="status">
                                <SelectValue placeholder="All Statuses" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Statuses</SelectItem>
                                <SelectItem value="y">Active Only</SelectItem>
                                <SelectItem value="n">Inactive Only</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div class="space-y-1">
                        <Label for="airline">Airline</Label>
                        <Select v-model="filters.airlineId">
                            <SelectTrigger id="airline">
                                <SelectValue placeholder="All Airlines" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Airlines</SelectItem>
                                <SelectItem 
                                    v-for="airline in airlines" 
                                    :key="airline.id" 
                                    :value="airline.id"
                                >
                                    {{ airline.name }}
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div class="space-y-1">
                        <Label for="model">Model</Label>
                        <Input id="model" v-model="filters.model" placeholder="Filter by model..." />
                    </div>
                    <div class="space-y-1">
                        <Label for="year">Manufacture Year</Label>
                        <Input id="year" v-model.number="filters.year" type="number" placeholder="e.g., 2023" />
                    </div>
                    <div class="space-y-1">
                        <Button @click="handleFilter" class="w-full mt-auto">
                            Apply filter
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <Card class="rounded-2xl">
                <CardHeader>
                    <CardTitle>All Airplanes</CardTitle>
                    <CardDescription>
                        A list of all registered airplanes in the system.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Registration</TableHead>
                                <TableHead>Airline</TableHead>
                                <TableHead>Model</TableHead>
                                <TableHead class="text-center">Capacity</TableHead>
                                <TableHead class="text-center">Year</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Created At</TableHead>
                                <TableHead>Updated At</TableHead>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            <template v-if="airplaneStore.loading">
                                <TableRow>
                                    <TableCell :colspan="8" class="h-24 text-center">
                                        <div class="flex justify-center items-center">
                                            <Loader2 class="h-6 w-6 animate-spin text-muted-foreground" />
                                            <span class="ml-2">Loading data...</span>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            </template>
                            
                            <template v-else-if="airplanes.length === 0">
                                <TableRow>
                                    <TableCell :colspan="9" class="h-24 text-center">
                                        No airplanes found.
                                    </TableCell>
                                </TableRow>
                            </template>

                            <template v-else>
                                <TableRow v-for="airplane in airplanes" :key="airplane.id">
                                    <TableCell class="font-medium">{{ airplane.id }}</TableCell>
                                    <TableCell>{{ airplane.airlineName }}</TableCell>
                                    <TableCell>{{ airplane.model }}</TableCell>
                                    <TableCell class="text-center">{{ airplane.seatCapacity }}</TableCell>
                                    <TableCell class="text-center">{{ airplane.manufactureYear }}</TableCell>
                                    <TableCell>
                                        <Badge :variant="airplane.status === 'Active' ? 'default' : 'destructive'">
                                            {{ airplane.status }}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>{{ formatDate(airplane.createdAt) }}</TableCell>
                                    <TableCell>{{ formatDate(airplane.updatedAt) }}</TableCell>
                                    <TableCell>
                                        <div class="flex gap-1">
                                            <Button
                                                v-if="airplane.status === 'Inactive'"
                                                variant="outline"
                                                size="icon"
                                                @click="revive(airplane.id)"
                                            >
                                                <Plane class="h-4 w-4" />
                                            </Button>
                                            <Button
                                                v-if="airplane.status === 'Active'"
                                                variant="ghost"
                                                size="icon"
                                                class="text-destructive hover:text-destructive"
                                                @click="openDeleteModal(airplane.id)"
                                            >
                                                <Trash2 class="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="default"
                                                size="icon"
                                                @click="handleDetail(airplane.id)"
                                            >
                                                <Eye class="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            </template>
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>

        <VModal v-model="isConfirmOpen">
            <template #title>
                <div class="flex flex-col items-center gap-4 pt-4">
                    <div class="h-16 w-16 rounded-full bg-red-100 flex items-center justify-center border-4 border-red-200">
                        <AlertTriangle class="h-8 w-8 text-destructive" />
                    </div>
                    <span class="text-2xl font-semibold">Confirm Deactivation</span>
                </div>
            </template>
            
            <template #default>
                <div class="space-y-4 text-center">
                    <p class="text-muted-foreground text-lg">
                        Are you sure you want to deactivate airplane 
                        <strong class="text-foreground">{{ selectedAirplaneId }}</strong>?
                    </p>
                    
                    <Alert variant="destructive" class="text-left rounded-lg bg-yellow-50 border-yellow-200">
                        <Info class="h-5 w-5 text-yellow-600" />
                        <AlertDescription class="text-yellow-800">
                            This airplane cannot be used for new flights once deactivated.
                        </AlertDescription>
                    </Alert>
                </div>
            </template>

            <template #footer>
                <div class="grid grid-cols-2 gap-3 w-full">
                    <Button variant="outline" size="lg" @click="isConfirmOpen = false">
                        Cancel
                    </Button>
                    <Button variant="destructive" size="lg" @click="handleDeleteConfirm">
                        Deactivate
                    </Button>
                </div>
            </template>
        </VModal>

    </main>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useAirplaneStore, type AirplaneFilterParams } from '@/stores/airplane.store'
import { useAirlineStore } from '@/stores/airline.store'
import { toast } from 'vue-sonner'

import type { AirplaneResponseDTO } from '@/interfaces/airplane.interface'
import type { AirlineResponseDTO } from '@/interfaces/airline.interface'

// Shadcn/ui Components
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Alert, AlertDescription } from '@/components/ui/alert'

// Common Components
import VModal from '@/components/common/VModal.vue' // <-- NEW IMPORT

// Icons
import { Plane, Plus, RotateCw, Trash2, Loader2, AlertTriangle, Info, Eye } from 'lucide-vue-next' // <-- NEW ICONS

const router = useRouter()
const airplaneStore = useAirplaneStore()
const airlineStore = useAirlineStore()

// state filter
const filters = ref({
    search: '',
    status: 'all',
    airlineId: 'all',
    model: '',
    year: '',
})

const airplanes = ref<AirplaneResponseDTO[]>([])
const airlines = ref<AirlineResponseDTO[]>([])

// --- STATE for Modal ---
const isConfirmOpen = ref(false)
const selectedAirplaneId = ref<string | null>(null)

async function fetchAirplanesData() {
    const result = await airplaneStore.fetchAirplanes();
    if (result) {
        airplanes.value = result;
    }

}

async function handleFilter() {
    // 1. Buat objek params yang benar
    const params: AirplaneFilterParams = {
        isActive: filters.value.status === 'all' ? undefined : filters.value.status,
        keyword: filters.value.search || undefined,
        airline: filters.value.airlineId === 'all' ? undefined : filters.value.airlineId,
        model: filters.value.model || undefined,
        year: filters.value.year ? String(filters.value.year) : undefined
    }

    // 2. Panggil fetchAirplanes dengan SATU objek params
    const result = await airplaneStore.fetchAirplanes(params)

    if (result) {
        airplanes.value = result
    }
}
// fetch airline untuk dropdown
async function fetchAirlinesData() {
    const result = await airlineStore.fetchAirlines()
    if (result) {
        airlines.value = result;
    }
}

// format tanggal
function formatDate(dateString: string) {
    return new Date(dateString).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    })
}

function resetFilters() {
    filters.value = {
        search: '',
        status: 'all',
        airlineId: 'all',
        model: '',
        year: '',
    }
    fetchAirplanesData()
    toast.info('Filters have been reset.')
}

// --- DELETE LOGIC ---

function openDeleteModal(id: string) {
    selectedAirplaneId.value = id
    isConfirmOpen.value = true
}

function handleDetail(id: string) {
    router.push('airplanes/' + id)
}

async function revive(id: string) {
    await airplaneStore.reviveAirplane(id);
    await fetchAirplanesData();
}

async function handleDeleteConfirm() {
    if (!selectedAirplaneId.value) return;

    isConfirmOpen.value = false;
    await airplaneStore.deleteAirplane(selectedAirplaneId.value);

    await new Promise((r) => setTimeout(r, 300));

    await handleFilter();
}


onMounted(() => {
    fetchAirplanesData();
    fetchAirlinesData();
})
</script>