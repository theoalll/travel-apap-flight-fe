<template>
    <main class="container max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div class="space-y-6">

            <header class="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div>
                    <h1 class="text-3xl font-bold tracking-tight flex items-center gap-2">
                        <BookCopy class="h-7 w-7 text-primary" />
                        Flight Bookings
                    </h1>
                    <p class="text-lg text-muted-foreground">
                        Manage all passenger bookings.
                    </p>
                </div>
                <div class="flex items-center gap-2 flex-shrink-0" v-if="role != 'CUSTOMER'">
                    <Button asChild size="lg" variant="outline" class="hidden sm:flex">
                        <RouterLink to="/statistics/bookings">
                            <BarChart class="h-4 w-4 mr-2" />
                            View Statistics
                        </RouterLink>
                    </Button>
                </div>
            </header>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card class="rounded-2xl">
                    <CardHeader class="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle class="text-sm font-medium">Total Bookings</CardTitle>
                        <Ticket class="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div class="text-2xl font-bold">{{ totalBookings }}</div>
                    </CardContent>
                </Card>
                <Card class="rounded-2xl">
                    <CardHeader class="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle class="text-sm font-medium">Paid</CardTitle>
                        <CheckCircle class="h-4 w-4 text-green-600" />
                    </CardHeader>
                    <CardContent>
                        <div class="text-2xl font-bold">{{ paidBookings }}</div>
                    </CardContent>
                </Card>
                <Card class="rounded-2xl">
                    <CardHeader class="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle class="text-sm font-medium">Unpaid</CardTitle>
                        <Clock class="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div class="text-2xl font-bold">{{ unpaidBookings }}</div>
                    </CardContent>
                </Card>
            </div>

            <Card class="rounded-2xl">
                <CardContent class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-6">
                    <div class="space-y-1">
                        <Label for="flightNumber">Flight Number</Label>
                        <div class="relative">
                            <Plane class="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input 
                                id="flightNumber" 
                                v-model="filters.flightNumber" 
                                placeholder="Search by flight number..." 
                                class="pl-9"
                            />
                        </div>
                    </div>
                    <div class="space-y-1">
                        <Label for="status">Status</Label>
                        <Select v-model="filters.status">
                            <SelectTrigger id="status">
                                <SelectValue placeholder="All Statuses" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Statuses</SelectItem>
                                <SelectItem value="1">Unpaid</SelectItem>
                                <SelectItem value="2">Paid</SelectItem>
                                <SelectItem value="3">Cancelled</SelectItem>
                                <SelectItem value="4">Rescheduled</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div class="space-y-1">
                        <Label for="contactEmail">Contact Email</Label>
                        <Input id="contactEmail" v-model="filters.contactEmail" placeholder="Search by email..." />
                    </div>
                    <div class="space-y-1 lg:col-span-2">
                        <Label for="search">Search (ID, Phone)</Label>
                        <Input id="search" v-model="filters.keyword" placeholder="Booking ID, email, phone..." />
                    </div>

                    <div class="flex items-end space-x-2 pb-1" v-if="role != 'CUSTOMER'">
                        <div class="flex items-center space-x-2">
                            <Switch 
                            id="show-inactive" 
                            :checked="filters.isInactive === 'y'"
                            @update:checked="(val: boolean) => filters.isInactive = val ? 'y' : 'n'"
                            />
                            <Label for="show-inactive">Show Inactive</Label>
                        </div>
                    </div>
                    
                    <div class="flex items-end gap-2 lg:col-span-2">
                        <Button variant="outline" @click="resetFilters" class="w-1/2">
                            <RotateCw class="h-4 w-4 mr-2" /> Reset
                        </Button>
                        <Button @click="handleFilter" class="w-1/2" :disabled="bookingStore.loading">
                            <Loader2 v-if="bookingStore.loading" class="h-4 w-4 mr-2 animate-spin" />
                            <Search v-else class="h-4 w-4 mr-2" />
                            Search
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <Card class="rounded-2xl">
                <CardHeader>
                    <CardTitle>Booking List</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Booking ID</TableHead>
                                <TableHead>Flight</TableHead>
                                <TableHead>Class</TableHead>
                                <TableHead>Contact Info</TableHead>
                                <TableHead class="text-center">Pax</TableHead>
                                <TableHead class="text-right">Total Price</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Created At</TableHead>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            <template v-if="bookingStore.loading">
                                <TableRow>
                                    <TableCell :colspan="9" class="h-24 text-center">
                                        <Loader2 class="h-6 w-6 animate-spin text-muted-foreground mx-auto" />
                                    </TableCell>
                                </TableRow>
                            </template>
                            <template v-else-if="bookingStore.bookings.length === 0">
                                <TableRow>
                                    <TableCell :colspan="9" class="h-24 text-center">
                                        <div class="flex flex-col items-center justify-center text-muted-foreground py-6">
                                            <Search class="h-8 w-8 mb-2 opacity-50" />
                                            <p>No bookings found matching your criteria.</p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            </template>
                            <template v-else>
                                <TableRow v-for="booking in bookingStore.bookings" :key="booking.id">
                                    <TableCell class="font-medium">{{ booking.id }}</TableCell>
                                    <TableCell>
                                        <div class="font-semibold">{{ booking.flightId }}</div>
                                        <div class="text-xs text-muted-foreground">
                                            {{ booking.originAirportCode }} &rarr; {{ booking.destinationAirportCode }}
                                        </div>
                                    </TableCell>
                                    <TableCell>{{ booking.classFlight }}</TableCell>
                                    <TableCell>
                                        <div>{{ booking.contactEmail }}</div>
                                        <div class="text-xs text-muted-foreground">{{ booking.contactPhone }}</div>
                                    </TableCell>
                                    <TableCell class="text-center">{{ booking.passengerCount }}</TableCell>
                                    <TableCell class="text-right">{{ formatCurrency(booking.totalPrice) }}</TableCell>
                                    <TableCell>
                                        <Badge variant="outline" :class="getStatusClass(booking.status)">
                                            {{ getStatusText(booking.status) }}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>{{ formatDate(booking.createdAt) }}</TableCell>
                                    <TableCell>
                                        <div class="flex gap-1">
                                            <Button 
                                                variant="default" size="icon" asChild>
                                                <RouterLink :to="`/bookings/${booking.id}`">
                                                    <Eye class="h-4 w-4" />
                                                </RouterLink>
                                            </Button>
                                            <Button 
                                                v-if="booking.status === 1 || booking.status === 4"
                                                variant="outline" size="icon" asChild>
                                                <RouterLink :to="`/bookings/${booking.id}/update`">
                                                    <Pencil class="h-4 w-4" />
                                                </RouterLink>
                                            </Button>
                                            <Button
                                                v-if="(booking.status === 1) && (getFlightStatusById(booking.flightId) === 'Scheduled' || getFlightStatusById(booking.flightId) === 'Delayed')"
                                                variant="destructive"
                                                size="icon"
                                                @click="openCancelModal(booking.id)"
                                            >
                                                <XCircle class="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            </template>
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <section v-if="isCustomer" class="mt-12 pt-8 border-t">
                <FlightReminderList 
                    :reminders="reminders" 
                    :loading="isLoadingReminders" 
                />
            </section>
        </div>

        <VModal v-model="isModalOpen">
            <template #title>
                <div class="flex flex-col items-center gap-4 pt-4">
                    <div class="h-16 w-16 rounded-full bg-red-100 flex items-center justify-center border-4 border-red-200">
                        <AlertTriangle class="h-8 w-8 text-destructive" />
                    </div>
                    <span class="text-2xl font-semibold">Confirm Cancellation</span>
                </div>
            </template>
            <template #default>
                <div class="space-y-4 text-center">
                    <p class="text-muted-foreground text-lg">
                        Are you sure you want to cancel booking
                        <strong class="text-foreground">{{ selectedBookingId }}</strong>?
                    </p>
                    <Alert variant="destructive" class="text-left rounded-lg">
                        <AlertTriangle class="h-5 w-5" />
                        <AlertDescription>
                            This action cannot be undone. Check refund policy.
                        </AlertDescription>
                    </Alert>
                </div>
            </template>
            <template #footer>
                <div class="grid grid-cols-2 gap-3 w-full">
                    <Button variant="outline" size="lg" @click="isModalOpen = false">Back</Button>
                    <Button variant="destructive" size="lg" @click="handleCancelConfirm" :disabled="bookingStore.loading">
                        <Loader2 v-if="bookingStore.loading" class="h-4 w-4 mr-2 animate-spin" />
                        Confirm Cancellation
                    </Button>
                </div>
            </template>
        </VModal>
    </main>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue' // Tambahkan 'watch'
import { RouterLink, useRouter, useRoute } from 'vue-router' // Tambahkan 'useRoute'
import { useBookingStore } from '@/stores/booking.store'
import type { BookingFilterParams } from '@/stores/booking.store'
import { useFlightStore } from '@/stores/flight.store'
import { useAuthStore } from '@/stores/auth.store' 
import { getCurrentEndUser } from '@/lib/auth'

// Types & DTO
import type { FlightScheduleReminderDTO } from '@/interfaces/flight.interface'

// Komponen
import VModal from '@/components/common/VModal.vue'
import FlightReminderList from '@/components/flights/FlightReminderList.vue'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Alert, AlertDescription } from '@/components/ui/alert'

// Icons
import {
    BookCopy, BarChart, Ticket, CheckCircle, Clock, RotateCw, Search,
    Loader2, Pencil, XCircle, AlertTriangle, Eye, Plane
} from 'lucide-vue-next'

// --- Store & State ---
const bookingStore = useBookingStore()
const flightStore = useFlightStore()
const authStore = useAuthStore()
const router = useRouter()
const route = useRoute() // Gunakan route

const role = computed(() => authStore.currentEndUser?.role)
const isCustomer = computed(() => role.value === 'CUSTOMER')

// State untuk filter
const defaultFilters = {
    flightNumber: '',
    status: 'all',
    contactEmail: '',
    isInactive: 'n', 
    keyword: ''
}
const filters = ref({ ...defaultFilters })

// State untuk Reminder & Modal
const isModalOpen = ref(false)
const selectedBookingId = ref<string | null>(null)
const reminders = ref<FlightScheduleReminderDTO[]>([])
const isLoadingReminders = ref(false)

// --- Computed Stats ---
const totalBookings = computed(() => bookingStore.bookings.length)
const paidBookings = computed(() => bookingStore.bookings.filter(b => b.status === 2).length)
const unpaidBookings = computed(() => bookingStore.bookings.filter(b => b.status === 1).length)

// --- Methods ---

// 1. Fetching Reminder (Customer Only)
async function fetchCustomerReminders() {
    if (!isCustomer.value) return

    isLoadingReminders.value = true
    const userId = authStore.currentEndUser?.id
    
    const data = await flightStore.fetchFlightReminders(24, userId)
    if (data) {
        reminders.value = data
    }
    isLoadingReminders.value = false
}

// 2. Handle Filter (Kirim ke Backend)
function handleFilter() {
    const params: BookingFilterParams = {
        ...filters.value,
        status: filters.value.status === 'all' ? undefined : Number(filters.value.status),
    }
    bookingStore.fetchBookings(params)
}

function resetFilters() {
    filters.value = { ...defaultFilters }
    // Hapus query param dari URL jika ada agar bersih
    router.replace({ query: {} })
    handleFilter()
}

// 3. Modal Actions
function openCancelModal(id: string) {
    selectedBookingId.value = id
    isModalOpen.value = true
}

async function handleCancelConfirm() {
    if (!selectedBookingId.value) return
    await bookingStore.deleteBooking(selectedBookingId.value)
    
    isModalOpen.value = false
    selectedBookingId.value = null
}

// --- Helpers ---
function formatDate(dateString: string) {
    return new Date(dateString).toLocaleString('id-ID', {
        day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    })
}

function formatCurrency(value: number) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency', currency: 'IDR', minimumFractionDigits: 0
    }).format(value)
}

function getStatusText(status: number) {
    switch (status) {
        case 1: return 'Unpaid';
        case 2: return 'Paid';
        case 3: return 'Cancelled';
        case 4: return 'Rescheduled';
        default: return 'Unknown';
    }
}

function getStatusClass(status: number) {
    switch (status) {
        case 1: return 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100 border-yellow-200'
        case 2: return 'bg-green-100 text-green-800 hover:bg-green-100 border-green-200'
        case 3: return 'bg-gray-100 text-gray-800 hover:bg-gray-100 border-gray-200'
        case 4: return 'bg-blue-100 text-blue-800 hover:bg-blue-100 border-blue-200'
        default: return 'bg-gray-100 text-gray-800'
    }
}

function getFlightStatusById(id: string) {
  const flight = flightStore.flights.find(f => f.flightNumber === id);
  return flight ? flight.status : 'Unknown';
}

// --- Lifecycle & Watchers ---

onMounted(() => {
    // 1. Cek Query Param saat halaman dimuat (untuk navigasi dari Home/Email)
    if (route.query.flightNumber) {
        filters.value.flightNumber = route.query.flightNumber as string
    }

    // 2. Fetch Data Awal
    handleFilter()
    fetchCustomerReminders()
})

// 3. Watcher: Bereaksi jika user mengklik reminder SAAT SUDAH berada di halaman ini
watch(() => route.query.flightNumber, (newFlightNumber) => {
    if (newFlightNumber) {
        filters.value.flightNumber = newFlightNumber as string
        handleFilter() // Kirim ulang request ke backend
        
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }
})
</script>