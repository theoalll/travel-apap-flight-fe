<template>
  <main class="container max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
    <div class="space-y-6">

      <header>
        <h1 class="text-3xl font-bold tracking-tight flex items-center gap-2">
          <BarChart class="h-7 w-7 text-primary" />
          Booking Statistics
        </h1>
        <p class="text-lg text-muted-foreground">
          Flight booking revenue and performance analytics dashboard.
        </p>
      </header>

      <Card class="rounded-2xl">
        <CardHeader class="pb-4">
          <CardTitle class="text-lg">Select Period</CardTitle>
        </CardHeader>
        <CardContent class="flex flex-col md:flex-row md:items-end gap-4">
          <div class="space-y-1 w-full md:w-48">
            <Label for="month">Month *</Label>
            <Select v-model.number="selectedMonth">
              <SelectTrigger id="month">
                <SelectValue placeholder="Select month" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="month in monthOptions" :key="month.value" :value="month.value">
                  {{ month.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div class="space-y-1 w-full md:w-40">
            <Label for="year">Year *</Label>
            <Select v-model.number="selectedYear">
              <SelectTrigger id="year">
                <SelectValue placeholder="Select year" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="year in yearOptions" :key="year" :value="year">
                  {{ year }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button @click="handleGenerate" :disabled="isLoading" size="lg" class="w-full md:w-auto">
            <Loader2 v-if="isLoading" class="h-4 w-4 mr-2 animate-spin" />
            <RefreshCw v-else class="h-4 w-4 mr-2" />
            Generate
          </Button>
        </CardContent>
      </Card>

      <div v-if="isLoading" class="flex justify-center items-center h-64">
        <Loader2 class="h-10 w-10 animate-spin text-primary" />
        <span class="ml-4 text-lg text-muted-foreground">Loading statistics...</span>
      </div>

      <div v-else-if="stats" class="space-y-6">
        <Badge variant="secondary" class="rounded-lg">
          <CalendarDays class="h-4 w-4 mr-2" />
          Showing data for {{ stats.month }} {{ selectedYear }}
        </Badge>
        
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card class="rounded-2xl">
            <CardHeader class="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle class="text-sm font-medium">TOTAL BOOKINGS</CardTitle>
              <Ticket class="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div class="text-4xl font-bold">{{ stats.totalBooking }}</div>
              <p class="text-xs text-muted-foreground">Paid & Unpaid bookings</p>
            </CardContent>
          </Card>
          
          <Card class="rounded-2xl">
            <CardHeader class="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle class="text-sm font-medium">TOTAL REVENUE</CardTitle>
              <DollarSign class="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div class="text-4xl font-bold">{{ formatCurrency(stats.totalRevenue) }}</div>
              <p class="text-xs text-muted-foreground">Potential earnings in period</p>
            </CardContent>
          </Card>

          <Card class="rounded-2xl">
            <CardHeader class="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle class="text-sm font-medium">TOP PERFORMANCE</CardTitle>
              <Plane class="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div class="text-4xl font-bold truncate">{{ stats.topPerformanceFlight }}</div>
              <p class="text-xs text-muted-foreground">{{ stats.topPerformanceFlightBookings }} bookings</p>
            </CardContent>
          </Card>
        </div>

        <Card class="rounded-2xl">
          <CardHeader>
            <CardTitle>Performance Analysis (by Bookings)</CardTitle>
            <CardDescription>
              Shows the total number of bookings for the top performing flight.
              (Note: API only provides data for the single top flight)
            </CardDescription>
          </CardHeader>
          <CardContent class="h-96">
            <Bar
              v-if="stats.totalBooking > 0 && stats.topPerformanceFlight !== 'No data'"
              :data="chartData"
              :options="chartOptions"
            />
            <div
              v-else
              class="flex h-full flex-col items-center justify-center text-muted-foreground"
            >
              <PackageOpen class="h-10 w-10" />
              <p class="mt-2 text-lg font-medium">No booking data to analyze for this period.</p>
            </div>
            </CardContent>
        </Card>
      </div>

      <div v-else class="text-center h-64 flex flex-col justify-center items-center bg-muted rounded-2xl">
        <PackageOpen class="h-12 w-12 text-muted-foreground" />
        <h3 class="text-xl font-semibold mt-2">No Data</h3>
        <p class="text-muted-foreground">Select a month and click "Generate" to see statistics.</p>
      </div>

    </div>
  </main>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useBookingStore } from '@/stores/booking.store'
import type { BookingStatisticsDTO } from '@/interfaces/helper/bookingStatistics.inteface'

// Chart.js Imports
import { Bar } from 'vue-chartjs'
import { 
  Chart as ChartJS, Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale 
} from 'chart.js'

// Shadcn/ui Components
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

// Icons
import {
  BarChart, RefreshCw, Loader2, CalendarDays, Ticket,
  DollarSign, Plane, PackageOpen
} from 'lucide-vue-next'

// Register Chart.js components
ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale)

// --- State & Stores ---
const bookingStore = useBookingStore()
const currentJsYear = new Date().getFullYear()
const selectedMonth = ref(new Date().getMonth() + 1)
const selectedYear = ref(currentJsYear)
const stats = ref<BookingStatisticsDTO | null>(null)

const isLoading = computed(() => bookingStore.loading)

// --- Opsi Dropdown ---
const monthOptions = [
  { value: 1, label: 'January' }, { value: 2, label: 'February' },
  { value: 3, label: 'March' }, { value: 4, label: 'April' },
  { value: 5, label: 'May' }, { value: 6, label: 'June' },
  { value: 7, label: 'July' }, { value: 8, label: 'August' },
  { value: 9, label: 'September' }, { value: 10, label: 'October' },
  { value: 11, label: 'November' }, { value: 12, label: 'December' },
]

const yearOptions = computed(() => {
  const startYear = 2023
  const endYear = currentJsYear + 2
  const years = []
  for (let i = endYear; i >= startYear; i--) {
    years.push(i)
  }
  return years
})

// --- Chart Data ---
const chartData = computed(() => {
  // Pengecekan ini memastikan kita tidak error jika stats.value null
  if (!stats.value || stats.value.topPerformanceFlight === 'No data') {
    return { labels: [], datasets: [] }
  }
  
  return {
    labels: [stats.value.topPerformanceFlight],
    datasets: [
      {
        label: 'Total Bookings',
        data: [stats.value.topPerformanceFlightBookings],
        backgroundColor: 'hsl(var(--primary))',
        borderRadius: 4,
      }
    ]
  }
})

const chartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    title: { 
      display: true, 
      text: `Top Flight Bookings - ${stats.value?.month ?? ''} ${selectedYear.value}`
    },
  },
  scales: {
    y: {
      beginAtZero: true,
      ticks: {
        stepSize: 1 
      }
    }
  }
}))

// --- Methods ---
async function handleGenerate() {
  stats.value = null // Selalu reset stats ke null agar v-else/v-if ter-trigger
  const result = await bookingStore.getStatistics(selectedMonth.value, selectedYear.value)
  if (result) {
    stats.value = result
  }
  // Jika result null (karena error), stats.value akan tetap null
  // dan v-else block akan tampil (Empty State)
}

// --- Lifecycle ---
onMounted(() => {
  handleGenerate() // Load data awal
})

// --- Helper Functions ---
function formatCurrency(value: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(value || 0)
}
</script>