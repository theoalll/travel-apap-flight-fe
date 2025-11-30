<template>
  <main class="container max-w-3xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
    
    <div v-if="isLoading" class="flex justify-center items-center h-96">
      <Loader2 class="h-12 w-12 animate-spin text-primary" />
      <span class="ml-4 text-lg text-muted-foreground">Memuat detail tagihan...</span>
    </div>

    <div v-else-if="!bill" class="text-center py-10">
      <div class="h-16 w-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
        <AlertTriangle class="h-8 w-8" />
      </div>
      <h2 class="text-2xl font-semibold text-foreground">Tagihan Tidak Ditemukan</h2>
      <p class="text-muted-foreground mt-2">ID tagihan yang Anda cari tidak tersedia atau Anda tidak memiliki akses.</p>
      <Button variant="outline" class="mt-6" @click="router.back()">
        <ArrowLeft class="h-4 w-4 mr-2" /> Kembali
      </Button>
    </div>

    <div v-else class="space-y-6">
      
      <Button variant="ghost" class="pl-0 hover:bg-transparent hover:text-primary transition-colors" @click="router.back()">
        <ArrowLeft class="h-4 w-4 mr-2" /> Kembali ke Daftar Tagihan
      </Button>

      <Card class="rounded-2xl overflow-hidden shadow-sm border-t-4" 
            :class="bill.status === 1 ? 'border-t-green-500' : 'border-t-orange-500'">
        
        <CardHeader class="pb-4 bg-muted/20">
            <div class="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div>
                    <div class="flex items-center gap-2 mb-1">
                        <Receipt class="h-5 w-5 text-muted-foreground" />
                        <span class="text-sm font-medium text-muted-foreground tracking-wide uppercase">Invoice Detail</span>
                    </div>
                    <CardTitle class="text-2xl font-bold font-mono tracking-tight">{{ bill.id }}</CardTitle>
                </div>
                <Badge :variant="bill.status === 1 ? 'default' : 'secondary'" 
                       class="text-sm px-4 py-1.5 rounded-full capitalize"
                       :class="bill.status === 1 ? 'bg-green-600 hover:bg-green-700' : 'bg-orange-500 hover:bg-orange-600 text-white'">
                    {{ bill.status === 1 ? 'Lunas (Paid)' : 'Belum Bayar (Unpaid)' }}
                </Badge>
            </div>
        </CardHeader>

        <CardContent class="space-y-8 pt-6">
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="space-y-1.5">
                    <Label class="text-muted-foreground text-xs uppercase tracking-wider">Layanan</Label>
                    <div class="font-semibold text-lg flex items-center gap-2">
                        {{ bill.serviceName }}
                    </div>
                </div>
                <div class="space-y-1.5">
                    <Label class="text-muted-foreground text-xs uppercase tracking-wider">ID Referensi Layanan</Label>
                    <div class="font-mono text-base bg-muted/50 w-fit px-2 py-0.5 rounded">
                        {{ bill.serviceReferenceId }}
                    </div>
                </div>
                <div class="space-y-1.5 md:col-span-2">
                    <Label class="text-muted-foreground text-xs uppercase tracking-wider">ID Customer</Label>
                    <div class="font-mono text-base bg-muted/50 w-fit px-2 py-0.5 rounded">
                        {{ bill.customerId }}
                    </div>
                </div>
                <div class="space-y-1.5 md:col-span-2">
                    <Label class="text-muted-foreground text-xs uppercase tracking-wider">Deskripsi</Label>
                    <p class="text-base leading-relaxed">{{ bill.description }}</p>
                </div>
            </div>

            <Separator />

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="space-y-1">
                    <Label class="text-muted-foreground text-xs">Tanggal Dibuat</Label>
                    <div class="font-medium flex items-center gap-2">
                        <CalendarDays class="h-4 w-4 text-muted-foreground" />
                        {{ formatDate(bill.createdDate) }}
                    </div>
                </div>
                
                <div v-if="bill.status === 1" class="space-y-1">
                    <Label class="text-muted-foreground text-xs">Dibayar Pada</Label>
                    <div class="font-medium flex items-center gap-2 text-green-600 bg-green-50 w-fit px-2 py-0.5 rounded-md">
                        <CheckCircle2 class="h-4 w-4" />
                        {{ formatDate(bill.paymentTimestamp || '') }}
                    </div>
                </div>
            </div>

            <Separator />

            <div class="flex flex-col items-end gap-1 bg-muted/30 p-6 rounded-xl border border-muted">
                <span class="text-sm font-medium text-muted-foreground uppercase">Total Tagihan</span>
                <span class="text-4xl font-bold text-primary tracking-tight">
                    {{ formatCurrency(bill.amount) }}
                </span>
            </div>

        </CardContent>
        
        <CardFooter v-if="canPay && role === 'CUSTOMER'" class="bg-muted/10 flex justify-end gap-3 p-6 border-t">
            <Button size="lg" class="w-full md:w-auto bg-green-600 hover:bg-green-700 shadow-lg shadow-green-200" @click="isPayModalOpen = true">
                <CreditCard class="h-5 w-5 mr-2" />
                Bayar Sekarang
            </Button>
        </CardFooter>
      </Card>
    </div>

    <VModal v-model="isPayModalOpen">
        <template #title>
            <div class="flex items-center gap-3">
                <div class="p-2 bg-green-100 rounded-full">
                    <CreditCard class="h-6 w-6 text-green-600" />
                </div>
                <span>Konfirmasi Pembayaran</span>
            </div>
        </template>
        
        <template #default>
            <div class="space-y-5 py-2">
                <p class="text-muted-foreground">
                    Anda akan melakukan pembayaran untuk tagihan layanan <strong>{{ bill?.serviceName }}</strong>.
                </p>
                
                <div class="bg-muted/50 p-4 rounded-lg border space-y-2">
                    <div class="flex justify-between text-sm">
                        <span>Tagihan</span>
                        <span class="font-medium">{{ formatCurrency(bill?.amount || 0) }}</span>
                    </div>
                    <Separator class="my-2"/>
                    <div class="flex justify-between items-center">
                        <span class="font-semibold">Total Bayar</span>
                        <span class="text-xl font-bold text-green-600">{{ formatCurrency(bill?.amount || 0) }}</span>
                    </div>
                </div>

                <div class="space-y-2">
                    <Label for="coupon">Kode Kupon (Opsional)</Label>
                    <Input 
                        id="coupon" 
                        v-model="couponCode" 
                        placeholder="Contoh: DISKON10" 
                        class="uppercase"
                    />
                    <p class="text-xs text-muted-foreground">Masukkan kode jika Anda memiliki voucher promo.</p>
                </div>
            </div>
        </template>

        <template #footer>
            <div class="grid grid-cols-2 gap-3 w-full">
                <Button variant="outline" @click="isPayModalOpen = false" :disabled="isProcessing">
                    Batal
                </Button>
                <Button @click="handlePayment" :disabled="isProcessing" class="bg-green-600 hover:bg-green-700">
                    <Loader2 v-if="isProcessing" class="h-4 w-4 mr-2 animate-spin" />
                    {{ isProcessing ? 'Memproses...' : 'Konfirmasi Bayar' }}
                </Button>
            </div>
        </template>
    </VModal>

  </main>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useBillStore } from '@/stores/bill.store'
import { useAuthStore } from '@/stores/auth.store'
import type { BillResponseDTO } from '@/interfaces/bill.interface'

import { getCurrentEndUser } from '@/lib/auth'

// UI Components
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Input } from '@/components/ui/input'
import VModal from '@/components/common/VModal.vue'

// Icons
import { 
    Loader2, ArrowLeft, CreditCard, Receipt, 
    CalendarDays, Clock, CheckCircle2, AlertTriangle 
} from 'lucide-vue-next'

// --- State ---
const route = useRoute()
const router = useRouter()
const billStore = useBillStore()
const authStore = useAuthStore()
const role = getCurrentEndUser()?.role;

const bill = ref<BillResponseDTO | null>(null)
const isLoading = ref(true)
const isPayModalOpen = ref(false)
const isProcessing = ref(false)
const couponCode = ref('')

// --- Computed ---
// Cek apakah user adalah Customer dan status tagihan masih Unpaid (0)
const canPay = computed(() => {
    // return authStore.currentEndUser?.role === 'CUSTOMER' && bill.value?.status === 0
    return bill.value?.status === 0
})

// --- Methods ---
async function loadData() {
    isLoading.value = true
    const id = route.params.id as string
    
    // Menggunakan action getBillById dari store (pastikan sudah ada di store)
    const res = await billStore.getBillById(id)
    
    if (res) {
        bill.value = res
    }
    isLoading.value = false
}

async function handlePayment() {
    if (!bill.value) return

    isProcessing.value = true
    // Panggil action payBill di store
    const success = await billStore.payBill(bill.value.id, couponCode.value)
    
    if (success) {
        isPayModalOpen.value = false
        // Refresh data untuk mendapatkan status terbaru (Paid) dan Timestamp
        await loadData()
    }
    
    isProcessing.value = false
}

// --- Helpers ---
function formatDate(dateStr: string) {
    if (!dateStr) return '-'
    return new Date(dateStr).toLocaleString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    })
}

function formatCurrency(val: number) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(val)
}

// --- Lifecycle ---
onMounted(() => {
    loadData()
})
</script>