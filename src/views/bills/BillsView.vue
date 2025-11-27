<template>
  <main class="container max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
    <div class="space-y-6">

      <header class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 class="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Receipt class="h-7 w-7 text-primary" />
            Billing & Invoices
          </h1>
          <p class="text-lg text-muted-foreground">
            Manage your payments and transaction history.
          </p>
        </div>
        <Button
            variant="outline"
            size="lg"
            @click="handleRefresh"
            :disabled="billStore.loading"
        >
            <RotateCw :class="['h-4 w-4 mr-2', billStore.loading ? 'animate-spin' : '']" />
            Refresh Data
        </Button>
      </header>

      <Card class="rounded-2xl">
        <CardContent class="grid grid-cols-1 md:grid-cols-4 gap-4 pt-6">
            
            <div class="space-y-1">
                <Label>Status</Label>
                <Select v-model="filters.status">
                    <SelectTrigger>
                        <SelectValue placeholder="All Status" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="-1">All Status</SelectItem>
                        <SelectItem value="0">Unpaid</SelectItem>
                        <SelectItem value="1">Paid</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div v-if="!isCustomer" class="space-y-1">
                <Label>Service Type</Label>
                <Select v-model="filters.serviceName">
                    <SelectTrigger>
                        <SelectValue placeholder="All Services" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Services</SelectItem>
                        <SelectItem value="Flight">Flight</SelectItem>
                        <SelectItem value="Accommodation">Accommodation</SelectItem>
                        <SelectItem value="VehicleRental">Vehicle Rental</SelectItem>
                        <SelectItem value="TourPackage">Tour Package</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div v-if="isCustomer" class="space-y-1">
                <Label>Sort By Date</Label>
                <Select v-model="filters.sortDirection">
                    <SelectTrigger>
                        <SelectValue placeholder="Sort" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="desc">Newest First</SelectItem>
                        <SelectItem value="asc">Oldest First</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div class="space-y-1 flex items-end">
                <Button class="w-full" @click="handleFilter">
                    Apply Filter
                </Button>
            </div>
        </CardContent>
      </Card>

      <Card class="rounded-2xl">
        <CardHeader>
            <CardTitle>Transactions</CardTitle>
        </CardHeader>
        <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Bill ID</TableHead>
                        <TableHead>Service</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead class="text-right">Action</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    <template v-if="billStore.loading">
                        <TableRow>
                            <TableCell :colspan="7" class="h-32 text-center">
                                <Loader2 class="h-8 w-8 animate-spin text-primary mx-auto" />
                                <span class="text-muted-foreground mt-2 block">Loading bills...</span>
                            </TableCell>
                        </TableRow>
                    </template>

                    <template v-else-if="billStore.bills.length === 0">
                        <TableRow>
                            <TableCell :colspan="7" class="h-32 text-center text-muted-foreground">
                                <PackageOpen class="h-8 w-8 mx-auto mb-2 opacity-50" />
                                No bills found matching your criteria.
                            </TableCell>
                        </TableRow>
                    </template>

                    <template v-else>
                        <TableRow v-for="bill in billStore.bills" :key="bill.id">
                            <TableCell class="font-mono text-xs">{{ bill.id.split('-').pop() }}...</TableCell>
                            <TableCell>
                                <div class="font-medium">{{ bill.serviceName }}</div>
                                <div class="text-xs text-muted-foreground">Ref: {{ bill.serviceReferenceId.split('-').pop() }}</div>
                            </TableCell>
                            <TableCell class="max-w-[200px] truncate" :title="bill.description">
                                {{ bill.description }}
                            </TableCell>
                            <TableCell class="font-semibold">
                                {{ formatCurrency(bill.amount) }}
                            </TableCell>
                            <TableCell>
                                <Badge :variant="bill.status === 1 ? 'default' : 'secondary'" class="rounded-md">
                                    {{ bill.status === 1 ? 'PAID' : 'UNPAID' }}
                                </Badge>
                            </TableCell>
                            <TableCell>
                                <div class="flex flex-col text-xs">
                                    <span>{{ formatDate(bill.createdDate) }}</span>
                                    <span v-if="bill.paymentTimestamp" class="text-green-600">
                                        Paid: {{ formatDate(bill.paymentTimestamp) }}
                                    </span>
                                </div>
                            </TableCell>
                            <TableCell class="text-right">
                                <Button 
                                    v-if="isCustomer && bill.status === 0" 
                                    size="sm" 
                                    class="bg-green-600 hover:bg-green-700"
                                    @click="openPayModal(bill)"
                                >
                                    <CreditCard class="h-4 w-4 mr-2" /> Pay
                                </Button>
                                <Button v-else variant="outline" size="sm" disabled>
                                    <CheckCircle2 v-if="bill.status === 1" class="h-4 w-4 mr-2 text-green-600" />
                                    {{ bill.status === 1 ? 'Completed' : 'View' }}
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
                Pay Bill
            </span>
        </template>
        <template #description>
            <span v-if="selectedBill">
                Review payment details for {{ selectedBill.serviceName }}.
            </span>
        </template>
        
        <template #default>
            <div v-if="selectedBill" class="space-y-4">
                <div class="bg-muted/50 p-4 rounded-lg space-y-2">
                    <div class="flex justify-between text-sm">
                        <span class="text-muted-foreground">Service</span>
                        <span class="font-medium">{{ selectedBill.serviceName }}</span>
                    </div>
                    <div class="flex justify-between text-sm">
                        <span class="text-muted-foreground">Description</span>
                        <span class="font-medium truncate max-w-[200px]">{{ selectedBill.description }}</span>
                    </div>
                    <Separator class="my-2" />
                    <div class="flex justify-between items-center">
                        <span class="text-lg font-semibold">Total Amount</span>
                        <span class="text-xl font-bold text-primary">{{ formatCurrency(selectedBill.amount) }}</span>
                    </div>
                </div>

                <div class="space-y-2">
                    <Label for="coupon">Coupon Code (Optional)</Label>
                    <Input 
                        id="coupon" 
                        v-model="couponCode" 
                        placeholder="e.g. SUMMER25" 
                    />
                    <p class="text-xs text-muted-foreground">Enter a valid coupon code to get a discount.</p>
                </div>
            </div>
        </template>

        <template #footer>
            <div class="grid grid-cols-2 gap-3 w-full">
                <Button variant="outline" @click="isPaymentModalOpen = false">Cancel</Button>
                <Button @click="handleConfirmPayment" :disabled="billStore.loading">
                    <Loader2 v-if="billStore.loading" class="h-4 w-4 mr-2 animate-spin" />
                    Confirm Payment
                </Button>
            </div>
        </template>
    </VModal>

  </main>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useBillStore } from '@/stores/bill.store'
import { useAuthStore } from '@/stores/auth.store'
import type { BillResponseDTO } from '@/interfaces/bill.interface'

// Shadcn & UI Components
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import VModal from '@/components/common/VModal.vue'

// Icons
import { Receipt, RotateCw, Loader2, PackageOpen, CreditCard, CheckCircle2 } from 'lucide-vue-next'

const billStore = useBillStore()
const authStore = useAuthStore()

// State
const filters = ref({
    status: '-1', // -1 for All
    serviceName: 'all',
    sortDirection: 'desc'
})

const isPaymentModalOpen = ref(false)
const selectedBill = ref<BillResponseDTO | null>(null)
const couponCode = ref('')

// Computed
const isCustomer = computed(() => authStore.currentEndUser?.role === 'CUSTOMER')

// Methods
async function fetchData() {
    await billStore.fetchBills({
        status: filters.value.status === '-1' ? undefined : parseInt(filters.value.status),
        serviceName: filters.value.serviceName,
        sortBy: 'createdDate',
        sortDirection: filters.value.sortDirection
    })
}

function handleFilter() {
    fetchData()
}

function handleRefresh() {
    fetchData()
}

function openPayModal(bill: BillResponseDTO) {
    selectedBill.value = bill
    couponCode.value = ''
    isPaymentModalOpen.value = true
}

async function handleConfirmPayment() {
    if (!selectedBill.value) return

    const success = await billStore.payBill(selectedBill.value.id, couponCode.value)
    if (success) {
        isPaymentModalOpen.value = false
    }
}

// Helpers
function formatCurrency(value: number) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(value)
}

function formatDate(dateString: string) {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleDateString('id-ID', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
    })
}

onMounted(() => {
    fetchData()
})
</script>