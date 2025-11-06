<template>
    <div classs="space-y-6">
        <h2 class="text-2xl font-semibold flex items-center gap-2">
            <Ticket class="h-6 w-6" />
            Bookings for this Flight
        </h2>

        <Card class="rounded-2xl">
            <CardHeader>
                <CardTitle>Passenger Bookings</CardTitle>
                <CardDescription>
                    List of all passenger bookings associated with this flight. Click a row to see passenger details.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Booking ID</TableHead>
                            <TableHead>Contact Email</TableHead>
                            <TableHead class="text-center">Pax</TableHead>
                            <TableHead>Class</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead class="text-right">Total Price</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        <template v-if="bookings.length === 0">
                            <TableRow>
                                <TableCell :colspan="6" class="h-24 text-center">
                                    No bookings found for this flight.
                                </TableCell>
                            </TableRow>
                        </template>
                        <template v-else>
                            <TableRow 
                                v-for="booking in bookings" 
                                :key="booking.id" 
                                class="cursor-pointer hover:bg-muted/50"
                                @click="openPassengerModal(booking)"
                            >
                                <TableCell class="font-medium">{{ booking.id.split('-').pop() }}</TableCell>
                                <TableCell>{{ booking.contactEmail }}</TableCell>
                                <TableCell class="text-center">{{ booking.passengerCount }}</TableCell>
                                <TableCell>{{ booking.classFlight }}</TableCell>
                                <TableCell>
                                    <Badge :variant="getStatusVariant(booking.status)">
                                        {{ getStatusText(booking.status) }}
                                    </Badge>
                                </TableCell>
                                <TableCell class="text-right">{{ formatCurrency(booking.totalPrice) }}</TableCell>
                            </TableRow>
                        </template>
                    </TableBody>
                </Table>
            </CardContent>
        </Card>

        <VModal v-model="isModalOpen">
            <template #title>
                <span class="text-2xl font-semibold">Passenger Details</span>
            </template>
            <template #description>
                Passengers for Booking ID: <strong>{{ selectedBooking?.id }}</strong>
            </template>
            
            <template #default>
                <div v-if="selectedBooking" class="space-y-3 max-h-96 overflow-y-auto">
                    <Card 
                        v-for="passenger in selectedBooking.passengerList" 
                        :key="passenger.id" 
                        class="rounded-lg"
                    >
                        <CardHeader class="p-4">
                            <div class="flex justify-between items-center">
                                <div>
                                    <CardTitle class="text-lg">{{ passenger.fullName }}</CardTitle>
                                    <CardDescription>Passport: {{ passenger.idPassport }}</CardDescription>
                                </div>
                                <Badge variant="outline" class="text-base">
                                    {{ passenger.listSeatCode.join(', ') || 'N/A' }}
                                </Badge>
                            </div>
                        </CardHeader>
                    </Card>
                </div>
            </template>

            <template #footer>
                <Button variant="outline" @click="isModalOpen = false">Close</Button>
            </template>
        </VModal>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { PropType } from 'vue'
import type { BookingResponseDTO } from '@/interfaces/booking.interface'
import VModal from '@/components/common/VModal.vue'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Ticket } from 'lucide-vue-next'

defineProps({
    bookings: {
        type: Array as PropType<BookingResponseDTO[]>,
        required: true,
        default: () => []
    }
})

const isModalOpen = ref(false)
const selectedBooking = ref<BookingResponseDTO | null>(null)

function openPassengerModal(booking: BookingResponseDTO) {
    selectedBooking.value = booking
    isModalOpen.value = true
}

function formatCurrency(value: number) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(value)
}

//
function getStatusText(status: number) {
    switch (status) {
        case 1: return 'Unpaid';
        case 2: return 'Paid';
        case 3: return 'Cancelled';
        case 4: return 'Rescheduled';
        case 5: return 'Cancelled';
        default: return 'Unknown';
    }
}

function getStatusVariant(status: number): 'default' | 'secondary' | 'destructive' | 'outline' {
    switch (status) {
        case 2: return 'default'; // Paid
        case 1: return 'secondary'; // Unpaid
        case 3:
        case 5: return 'destructive'; // Cancelled
        case 4: return 'outline'; // Rescheduled
        default: return 'secondary';
    }
}
</script>