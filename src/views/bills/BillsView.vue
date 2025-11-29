<template>
  <main class="container max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
    <div class="space-y-6">

      <header class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 class="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Receipt class="h-7 w-7 text-primary" />
            {{ pageTitle }}
          </h1>
          <p class="text-lg text-muted-foreground">
            {{ pageDescription }}
          </p>
        </div>
        <Button variant="outline" size="lg" @click="handleRefresh" :disabled="billStore.loading">
            <RotateCw :class="['h-4 w-4 mr-2', billStore.loading ? 'animate-spin' : '']" />
            Refresh
        </Button>
      </header>

      <Alert v-if="billStore.error" variant="destructive" class="rounded-lg">
        <AlertTriangle class="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>{{ billStore.error }}</AlertDescription>
      </Alert>

      <Card class="rounded-2xl">
        <CardContent class="pt-6">
            <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
                
                <div class="space-y-1">
                    <Label>Status</Label>
                    <Select v-model="filters.status">
                        <SelectTrigger>
                            <SelectValue placeholder="Select Status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="-1">All Status</SelectItem>
                            <SelectItem value="0">Unpaid</SelectItem>
                            <SelectItem value="1">Paid</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div v-if="isCustomer" class="space-y-1">
                    <Label>Sort By</Label>
                    <Select v-model="filters.sortBy">
                        <SelectTrigger>
                            <SelectValue placeholder="Sort By" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="createdDate">Created Date</SelectItem>
                            <SelectItem value="serviceName">Service Name</SelectItem>
                            </SelectContent>
                    </Select>
                </div>

                <div v-if="isCustomer" class="space-y-1">
                    <Label>Sort Direction</Label>
                    <Select v-model="filters.sortDirection">
                        <SelectTrigger>
                            <SelectValue placeholder="Sort Direction" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="asc">Ascending</SelectItem>
                            <SelectItem value="desc">Descending</SelectItem>
                            </SelectContent>
                    </Select>
                </div>

                <div v-if="isSuperAdmin" class="space-y-1">
                    <Label>Service Name</Label>
                    <Select v-model="filters.serviceName">
                        <SelectTrigger>
                            <SelectValue placeholder="All Services" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Services</SelectItem>
                            <SelectItem value="Flight">Flight</SelectItem>
                            <SelectItem value="Accommodation">Accommodation</SelectItem>
                            <SelectItem value="VehicleRental">Vehicle Rental</SelectItem>
                            <SelectItem value="Insurance">Insurance</SelectItem>
                            <SelectItem value="TourPackage">Tour Package</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div v-if="!isCustomer" class="space-y-1">
                    <Label>Customer ID</Label>
                    <Input v-model="filters.customerId" placeholder="Search by UUID..." />
                </div>

                <div class="space-y-1 flex items-end">
                    <Button class="w-full" @click="handleFilter" :disabled="billStore.loading">
                        <Search class="h-4 w-4 mr-2" /> Filter
                    </Button>
                </div>
            </div>
        </CardContent>
      </Card>

      <Card class="rounded-2xl">
        <CardHeader>
            <CardTitle>Bill List</CardTitle>
        </CardHeader>
        <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>ID Tagihan</TableHead>
                        
                        <TableHead v-if="!isCustomer">ID Pelanggan</TableHead>

                        <TableHead v-if="isProvider">ID Reference</TableHead>
                        
                        <TableHead v-if="isCustomer || isProvider">Deskripsi</TableHead>
                        
                        <TableHead>Layanan</TableHead>
                        
                        <TableHead v-if="isCustomer || isProvider">Tanggal</TableHead>
                        
                        <TableHead>Jumlah</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead v-if="isProvider">Dibayar pada</TableHead>
                        <TableHead class="text-right">Action</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    <template v-if="billStore.loading">
                        <TableRow>
                            <TableCell :colspan="colSpanCount" class="h-32 text-center">
                                <Loader2 class="h-8 w-8 animate-spin text-primary mx-auto" />
                                <span class="text-muted-foreground mt-2 block">Loading data...</span>
                            </TableCell>
                        </TableRow>
                    </template>

                    <template v-else-if="billStore.bills.length === 0">
                        <TableRow>
                            <TableCell :colspan="colSpanCount" class="h-32 text-center text-muted-foreground">
                                <PackageOpen class="h-8 w-8 mx-auto mb-2 opacity-50" />
                                No bills found.
                            </TableCell>
                        </TableRow>
                    </template>

                    <template v-else>
                        <TableRow v-for="bill in billStore.bills" :key="bill.id">
                            <TableCell class="font-mono text-xs font-medium">
                                {{ bill.id }}
                            </TableCell>

                            <TableCell v-if="!isCustomer" class="font-mono text-xs text-muted-foreground">
                                {{ bill.customerId }}
                            </TableCell>

                            <TableCell v-if="isProvider" class="font-mono text-xs text-muted-foreground">
                                {{ bill.serviceReferenceId }}
                            </TableCell>

                            <TableCell v-if="isCustomer || isProvider" class="max-w-[200px] truncate" :title="bill.description">
                                {{ bill.description }}
                            </TableCell>

                            <TableCell>
                                <Badge variant="outline">{{ bill.serviceName }}</Badge>
                            </TableCell>

                            <TableCell v-if="isCustomer || isProvider">
                                <span class="font-medium text-xs">{{ formatDate(bill.createdDate) }}</span>
                            </TableCell>

                            <TableCell class="font-bold">
                                {{ formatCurrency(bill.amount) }}
                            </TableCell>

                            <TableCell>
                                <Badge :variant="getStatusVariant(bill.status)" class="rounded-md px-2 py-1">
                                    {{ getStatusLabel(bill.status) }}
                                </Badge>
                            </TableCell>

                            <TableCell v-if="isProvider">
                                <span class="font-medium text-green-600" v-if="bill.paymentTimestamp">
                                    {{ formatDate(bill.paymentTimestamp) }}
                                </span>
                                <span v-else class="text-muted-foreground text-xs">-</span>
                            </TableCell>

                            <TableCell class="text-right flex items-center justify-end gap-2">
                                <Button 
                                    v-if="isCustomer && bill.status === 0" 
                                    size="sm" 
                                    class="bg-green-600 hover:bg-green-700"
                                    @click="openPayModal(bill)"
                                >
                                    <CreditCard class="h-3 w-3 mr-1" />
                                    Bayar
                                </Button>

                                <Button size="sm" variant="secondary" asChild>
                                    <RouterLink :to="`/bill/${bill.id}`">
                                        Detail
                                        <ArrowRight class="h-3 w-3 ml-1" />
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

    <VModal v-model="isPaymentModalOpen">
        <template #title>
            <span class="flex items-center gap-2">
                <CreditCard class="h-6 w-6 text-primary" />
                Konfirmasi Pembayaran
            </span>
        </template>
        <template #description>
            <span v-if="selectedBill">
                Review pembayaran untuk layanan <strong>{{ selectedBill.serviceName }}</strong>.
            </span>
        </template>
        
        <template #default>
            <div v-if="selectedBill" class="space-y-4">
                <div class="bg-muted/50 p-4 rounded-lg space-y-2 border">
                    <div class="flex justify-between text-sm">
                        <span class="text-muted-foreground">Deskripsi</span>
                        <span class="font-medium truncate max-w-[200px]">{{ selectedBill.description }}</span>
                    </div>
                    <div class="flex justify-between text-sm">
                        <span class="text-muted-foreground">Tagihan</span>
                        <span class="font-medium">{{ formatCurrency(selectedBill.amount) }}</span>
                    </div>
                    
                    <div class="border-t my-2 border-dashed"></div>
                    
                    <div class="flex justify-between items-center">
                        <span class="text-lg font-semibold">Total Bayar</span>
                        <span class="text-xl font-bold text-green-600">{{ formatCurrency(selectedBill.amount) }}</span>
                    </div>
                </div>

                <div class="space-y-2">
                    <Label for="coupon">Kode Kupon (Opsional)</Label>
                    <Input 
                        id="coupon" 
                        v-model="couponCode" 
                        placeholder="Contoh: PROMO10" 
                    />
                    <p class="text-xs text-muted-foreground">Masukkan kode kupon untuk mendapatkan potongan harga.</p>
                </div>
            </div>
        </template>

        <template #footer>
            <div class="grid grid-cols-2 gap-3 w-full">
                <Button variant="outline" @click="isPaymentModalOpen = false" :disabled="isProcessing">
                    Batal
                </Button>
                <Button @click="handleConfirmPayment" :disabled="isProcessing" class="bg-green-600 hover:bg-green-700">
                    <Loader2 v-if="isProcessing" class="h-4 w-4 mr-2 animate-spin" />
                    Bayar Sekarang
                </Button>
            </div>
        </template>
    </VModal>

  </main>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useBillStore } from '@/stores/bill.store'
import { useAuthStore } from '@/stores/auth.store'
import type { BillResponseDTO } from '@/interfaces/bill.interface' //

// UI Components
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert'
import VModal from '@/components/common/VModal.vue' //

// Icons
import { Receipt, RotateCw, Loader2, PackageOpen, Search, ArrowRight, AlertTriangle, CreditCard } from 'lucide-vue-next'

const billStore = useBillStore()
const authStore = useAuthStore()

// --- Role Logic ---
const role = computed(() => authStore.currentEndUser?.role || '')

const isCustomer = computed(() => role.value === 'CUSTOMER')
const isSuperAdmin = computed(() => role.value === 'SUPERADMIN')
const isProvider = computed(() => role.value === 'TOUR_PACKAGE_VENDOR' || role.value === 'RENTAL_VENDOR' || role.value === 'FLIGHT_AIRLINE' || role.value === 'ACCOMMODATION_OWNER' || role.value === 'INSURANCE_PROVIDER' )

// --- Page Text ---
const pageTitle = computed(() => {
    if (isCustomer.value) return 'Tagihan Saya'
    if (isSuperAdmin.value) return 'Manajemen Tagihan'
    return 'Laporan Tagihan Layanan'
})
const pageDescription = computed(() => {
    if (isCustomer.value) return 'Lihat dan bayar tagihan layanan Anda.'
    if (isSuperAdmin.value) return 'Pantau seluruh transaksi di sistem.'
    return 'Daftar invoice untuk layanan Anda.'
})

// --- Filters State ---
const filters = ref({
    status: '-1',
    serviceName: 'all',
    customerId: '',
    sortBy: 'createdDate',
    sortDirection: 'desc'
})

// --- Modal State ---
const isPaymentModalOpen = ref(false)
const selectedBill = ref<BillResponseDTO | null>(null)
const couponCode = ref('')
const isProcessing = ref(false)

// --- Table Column Span logic ---
const colSpanCount = computed(() => {
    // Customer: ID, Deskripsi, Layanan, Tanggal, Jumlah, Status, Action = 7
    // Admin: ID, Pelanggan, Layanan, Jumlah, Status, Action = 6
    // Provider: ID, Reference, Deskripsi, Layanan, Tanggal, Jumlah, Status, Dibayar, Action = 9
    if (isCustomer.value) return 7
    if (isProvider.value) return 9
    return 6
})

// --- Methods ---
async function fetchData() {
    await billStore.fetchBills({
        status: filters.value.status === '-1' ? undefined : parseInt(filters.value.status),
        serviceName: filters.value.serviceName,
        customerId: filters.value.customerId || undefined,
        sortBy: filters.value.sortBy as any,
        sortDirection: filters.value.sortDirection as any
    })
}

function handleFilter() {
    fetchData()
}

function handleRefresh() {
    fetchData()
}

// --- Payment Logic ---
function openPayModal(bill: BillResponseDTO) {
    selectedBill.value = bill
    couponCode.value = ''
    isPaymentModalOpen.value = true
}

async function handleConfirmPayment() {
    if (!selectedBill.value) return

    isProcessing.value = true
    // Memanggil store action payBill
    const success = await billStore.payBill(selectedBill.value.id, couponCode.value)
    
    if (success) {
        // Jika berhasil, notifikasi sudah dihandle oleh store (toast.success)
        isPaymentModalOpen.value = false
        // Data di tabel otomatis reaktif karena store mengupdate local state
    }
    // Jika gagal, store juga sudah menampilkan toast.error dengan pesan validasi API
    isProcessing.value = false
}

// --- Helpers ---
function formatCurrency(value: number) {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value)
}

function formatDate(dateString: string) {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
}

function getStatusLabel(status: number) {
    return status === 1 ? 'PAID' : 'UNPAID'
}

function getStatusVariant(status: number) {
    return status === 1 ? 'default' : 'destructive' 
}

onMounted(() => {
    fetchData()
})
</script>