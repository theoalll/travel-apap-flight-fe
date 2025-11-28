<template>
  <main class="container max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
    <div class="space-y-6">

      <header>
        <h1 class="text-3xl font-bold tracking-tight flex items-center gap-2">
          <BarChart class="h-7 w-7 text-primary" />
          Booking Statistics
        </h1>
        <p class="text-lg text-muted-foreground">
          Flight performance and revenue analytics.
        </p>
      </header>

      <Card class="rounded-2xl">
        <CardContent class="flex flex-col md:flex-row md:items-end gap-4 pt-6">
          <div class="space-y-1 w-full md:w-48">
            <Label for="month">Month</Label>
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
            <Label for="year">Year</Label>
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
            Generate Chart
          </Button>
        </CardContent>
      </Card>

      <div v-if="isLoading" class="flex justify-center items-center h-64">
        <Loader2 class="h-10 w-10 animate-spin text-primary" />
        <span class="ml-4 text-lg text-muted-foreground">Analysing data...</span>
      </div>

      <div v-else-if="stats && stats.flights && stats.flights.length > 0" class="space-y-6">
        
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card class="rounded-2xl bg-blue-50 border-blue-100">
            <CardHeader class="pb-2">
              <CardTitle class="text-sm font-medium text-blue-900">TOTAL BOOKINGS</CardTitle>
            </CardHeader>
            <CardContent>
              <div class="text-4xl font-bold text-blue-700">{{ stats.summaryTotalBookings }}</div>
              <p class="text-xs text-blue-600">Paid & Unpaid</p>
            </CardContent>
          </Card>
          
          <Card class="rounded-2xl bg-green-50 border-green-100">
            <CardHeader class="pb-2">
              <CardTitle class="text-sm font-medium text-green-900">TOTAL REVENUE</CardTitle>
            </CardHeader>
            <CardContent>
              <div class="text-4xl font-bold text-green-700">{{ formatCurrency(stats.summaryTotalRevenue) }}</div>
              <p class="text-xs text-green-600">Estimated earnings</p>
            </CardContent>
          </Card>

          <Card class="rounded-2xl bg-purple-50 border-purple-100">
            <CardHeader class="pb-2">
              <CardTitle class="text-sm font-medium text-purple-900">TOP PERFORMER</CardTitle>
            </CardHeader>
            <CardContent>
              <div class="text-xl font-bold text-purple-700 truncate" :title="stats.topPerformer">
                {{ stats.topPerformer }}
              </div>
              <p class="text-xs text-purple-600">Most booked flight</p>
            </CardContent>
          </Card>
        </div>

        <Card class="rounded-2xl">
          <CardHeader>
            <CardTitle>Flight Comparison</CardTitle>
            <CardDescription>
              Comparing bookings across all flights in {{ getMonthName(selectedMonth) }} {{ selectedYear }}.
            </CardDescription>
          </CardHeader>
          <CardContent class="h-[500px]">
            <Bar :data="chartData" :options="chartOptions" />
          </CardContent>
        </Card>

      </div>

      <div v-else class="text-center h-64 flex flex-col justify-center items-center bg-muted/30 rounded-2xl border-2 border-dashed">
        <PackageOpen class="h-12 w-12 text-muted-foreground opacity-50" />
        <h3 class="text-xl font-semibold mt-4">No Data Available</h3>
        <p class="text-muted-foreground max-w-sm mx-auto mt-2">
          There are no paid or unpaid bookings for the selected period. Try changing the month or year.
        </p>
      </div>

    </div>
  </main>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useBookingStore } from '@/stores/booking.store'
import type { BookingChartResponseDTO } from '@/interfaces/helper/bookingStatistics.inteface'

import { Bar } from 'vue-chartjs'
import { 
  Chart as ChartJS, Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale 
} from 'chart.js'

// UI Components
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { BarChart, RefreshCw, Loader2, PackageOpen } from 'lucide-vue-next'

ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale)

const bookingStore = useBookingStore()
const currentJsYear = new Date().getFullYear()
const selectedMonth = ref(new Date().getMonth() + 1)
const selectedYear = ref(currentJsYear)
const stats = ref<BookingChartResponseDTO | null>(null)

const isLoading = computed(() => bookingStore.loading)

// --- Options ---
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

// --- Chart Configuration ---
const chartData = computed(() => {
  if (!stats.value || !stats.value.flights) return { labels: [], datasets: [] }
  
  // Sort flights by total bookings desc
  const sortedFlights = [...stats.value.flights].sort((a, b) => b.totalBookings - a.totalBookings);

  return {
    labels: sortedFlights.map(f => `${f.flightId} (${f.origin}-${f.destination})`),
    datasets: [
      {
        label: 'Total Bookings',
        data: sortedFlights.map(f => f.totalBookings),
        backgroundColor: 'hsl(var(--primary))',
        borderRadius: 6,
        barPercentage: 0.6
      }
    ]
  }
})

const chartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: {
        afterLabel: function(context: any) {
          // Show revenue in tooltip
          const index = context.dataIndex;
          const revenue = stats.value?.flights[index]?.totalRevenue || 0;
          return `Revenue: ${formatCurrency(revenue)}`;
        }
      }
    }
  },
  scales: {
    y: {
      beginAtZero: true,
      ticks: { precision: 0 }
    },
    x: {
      ticks: { autoSkip: false, maxRotation: 45, minRotation: 45 }
    }
  }
}))

// --- Actions ---
async function handleGenerate() {
  stats.value = null
  const result = await bookingStore.getChartStatistics(selectedMonth.value, selectedYear.value)
  if (result) {
    stats.value = result
  }
}

// --- Helpers ---
function formatCurrency(value: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(value || 0)
}

function getMonthName(val: number) {
  return monthOptions.find(m => m.value === val)?.label || ''
}

onMounted(() => {
  handleGenerate()
})
</script>