<template>
  <main class="container max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
    <div class="space-y-8">

      <header class="flex flex-col gap-2">
        <div class="flex items-center justify-between">
          <div class="space-y-1">
            <h1 class="text-3xl font-bold tracking-tight flex items-center gap-2 text-primary">
              <BarChart3 class="h-8 w-8" />
              Financial & Booking Analytics
            </h1>
            <p class="text-lg text-muted-foreground">
              Comprehensive report on flight performance and revenue generation.
            </p>
          </div>
          
          <div v-if="!isLoading && stats" class="hidden md:flex flex-col items-end">
            <span class="text-sm text-muted-foreground">Current Period</span>
            <div class="px-4 py-1.5 bg-blue-50 text-blue-700 font-semibold rounded-full border border-blue-100 flex items-center gap-2">
              <CalendarDays class="h-4 w-4" />
              {{ periodLabel }}
            </div>
          </div>
        </div>
      </header>

      <Card class="rounded-2xl shadow-sm border-muted">
        <CardContent class="flex flex-col md:flex-row md:items-end gap-4 pt-6">
          <div class="space-y-1 w-full md:w-48">
            <Label for="month">Month</Label>
            <Select v-model.number="selectedMonth">
              <SelectTrigger id="month" class="h-10">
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
              <SelectTrigger id="year" class="h-10">
                <SelectValue placeholder="Select year" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="year in yearOptions" :key="year" :value="year">
                  {{ year }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="flex gap-2 w-full md:w-auto ml-auto">
            <Button @click="handleGenerate" :disabled="isLoading" size="lg" class="w-full md:w-auto bg-primary hover:bg-primary/90">
              <Loader2 v-if="isLoading" class="h-4 w-4 mr-2 animate-spin" />
              <Search v-else class="h-4 w-4 mr-2" />
              Analyze Data
            </Button>

          <Button @click="handleGenerate" :disabled="isLoading" size="lg" class="w-full md:w-auto">
            <Loader2 v-if="isLoading" class="h-4 w-4 mr-2 animate-spin" />
            <RefreshCw v-else class="h-4 w-4 mr-2" />
            Refresh
          </Button>

          </div>
        </CardContent>
      </Card>

      <div v-if="isLoading" class="flex flex-col justify-center items-center h-80 gap-4">
        <Loader2 class="h-12 w-12 animate-spin text-primary" />
        <span class="text-lg text-muted-foreground font-medium">Gathering flight data...</span>
      </div>

      <div v-else-if="stats && stats.flights && stats.flights.length > 0" class="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card class="rounded-2xl bg-gradient-to-br from-blue-50 to-white border-blue-100 shadow-sm">
            <CardHeader class="pb-2">
              <CardTitle class="text-sm font-medium text-blue-900 tracking-wider flex items-center gap-2">
                <Ticket class="h-4 w-4" /> TOTAL BOOKINGS
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div class="text-4xl font-bold text-blue-700">{{ stats.summaryTotalBookings }}</div>
              <p class="text-sm text-blue-600/80 mt-1">Paid & Unpaid reservations</p>
            </CardContent>
          </Card>
          
          <Card class="rounded-2xl bg-gradient-to-br from-emerald-50 to-white border-emerald-100 shadow-sm">
            <CardHeader class="pb-2">
              <CardTitle class="text-sm font-medium text-emerald-900 tracking-wider flex items-center gap-2">
                <Wallet class="h-4 w-4" /> TOTAL REVENUE
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div class="text-4xl font-bold text-emerald-700">{{ formatCurrency(stats.summaryTotalRevenue) }}</div>
              <p class="text-sm text-emerald-600/80 mt-1">Gross income estimate</p>
            </CardContent>
          </Card>

          <Card class="rounded-2xl bg-gradient-to-br from-purple-50 to-white border-purple-100 shadow-sm">
            <CardHeader class="pb-2">
              <CardTitle class="text-sm font-medium text-purple-900 tracking-wider flex items-center gap-2">
                <Trophy class="h-4 w-4" /> TOP FLIGHT
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div class="text-xl font-bold text-purple-700 truncate" :title="stats.topPerformer">
                {{ stats.topPerformer }}
              </div>
              <p class="text-sm text-purple-600/80 mt-1">Highest booking volume</p>
            </CardContent>
          </Card>
        </div>

        <Card class="rounded-2xl shadow-sm">
          <CardHeader class="flex flex-row items-center justify-between pb-6">
            <div>
              <CardTitle class="text-xl flex items-center gap-2">
                <LineChart class="h-5 w-5 text-primary" />
                Revenue Analysis
              </CardTitle>
              <CardDescription>
                Revenue comparison per flight for {{ periodLabel }}.
              </CardDescription>
            </div>
            
            <div class="flex items-center bg-muted/50 p-1 rounded-lg border">
              <button 
                @click="chartType = 'bar'"
                :class="[
                  'px-3 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2',
                  chartType === 'bar' ? 'bg-white shadow-sm text-primary' : 'text-muted-foreground hover:text-foreground'
                ]"
              >
                <BarChart3 class="h-4 w-4" /> Bar
              </button>
              <button 
                @click="chartType = 'line'"
                :class="[
                  'px-3 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2',
                  chartType === 'line' ? 'bg-white shadow-sm text-primary' : 'text-muted-foreground hover:text-foreground'
                ]"
              >
                <TrendingUp class="h-4 w-4" /> Line
              </button>
            </div>
          </CardHeader>
          <CardContent class="h-[450px] w-full">
            <component 
              :is="chartComponent" 
              :data="revenueChartData" 
              :options="chartOptions" 
            />
          </CardContent>
        </Card>

        <Card class="rounded-2xl shadow-sm overflow-hidden">
          <CardHeader>
            <CardTitle class="text-xl flex items-center gap-2">
              <Table2 class="h-5 w-5 text-primary" />
              Detailed Statistics
            </CardTitle>
            <CardDescription>
              Breakdown of bookings and revenue by flight route.
            </CardDescription>
          </CardHeader>
          <CardContent class="p-0">
            <Table>
              <TableHeader class="bg-muted/30">
                <TableRow>
                  <TableHead class="pl-6 w-[120px]">Flight ID</TableHead>
                  <TableHead>Airline</TableHead>
                  <TableHead>Route</TableHead>
                  <TableHead class="text-center">Bookings</TableHead>
                  <TableHead class="text-right">Total Revenue</TableHead>
                  <TableHead class="text-right pr-6">Avg / Booking</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow 
                  v-for="flight in sortedFlights" 
                  :key="flight.flightId"
                  class="hover:bg-muted/40 transition-colors"
                >
                  <TableCell class="pl-6 font-medium font-mono text-primary">{{ flight.flightId }}</TableCell>
                  <TableCell>{{ flight.airlineName }}</TableCell>
                  <TableCell>
                    <div class="flex items-center gap-2 text-sm">
                      <span class="font-semibold">{{ flight.origin }}</span>
                      <ArrowRight class="h-3 w-3 text-muted-foreground" />
                      <span class="font-semibold">{{ flight.destination }}</span>
                    </div>
                  </TableCell>
                  <TableCell class="text-center">
                    <Badge variant="secondary" class="bg-blue-50 text-blue-700 hover:bg-blue-100">
                      {{ flight.totalBookings }}
                    </Badge>
                  </TableCell>
                  <TableCell class="text-right font-medium text-emerald-600">
                    {{ formatCurrency(flight.totalRevenue) }}
                  </TableCell>
                  <TableCell class="text-right pr-6 text-muted-foreground">
                    {{ calculateAverage(flight.totalRevenue, flight.totalBookings) }}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>

      </div>

      <div v-else class="text-center py-20 flex flex-col justify-center items-center bg-white rounded-2xl border-2 border-dashed border-muted-foreground/20">
        <div class="h-20 w-20 bg-muted/50 rounded-full flex items-center justify-center mb-4">
          <PackageOpen class="h-10 w-10 text-muted-foreground" />
        </div>
        <h3 class="text-2xl font-bold text-foreground">No Data Found</h3>
        <p class="text-muted-foreground max-w-md mx-auto mt-2 text-lg">
          We couldn't find any transaction data for <strong>{{ periodLabel }}</strong>. <br/>Try selecting a different month or year.
        </p>
      </div>

    </div>
  </main>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useBookingStore } from '@/stores/booking.store'
import type { BookingChartResponseDTO } from '@/interfaces/helper/bookingStatistics.inteface'

// Chart.js imports
import { Bar, Line } from 'vue-chartjs'
import { 
  Chart as ChartJS, 
  Title, 
  Tooltip, 
  Legend, 
  BarElement, 
  LineElement, // Import Line Element
  PointElement, // Import Point Element for Line Chart
  CategoryScale, 
  LinearScale,
  Filler // Untuk area chart effect (opsional)
} from 'chart.js'

// Shadcn/UI Components
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

// Icons
import { 
  BarChart3, 
  LineChart, 
  Search, 
  RefreshCw,
  Loader2, 
  PackageOpen, 
  CalendarDays,
  Ticket,
  Wallet,
  Trophy,
  ArrowRight,
  TrendingUp,
  Table2
} from 'lucide-vue-next'

// Register ChartJS Components
ChartJS.register(
  Title, Tooltip, Legend, 
  BarElement, LineElement, PointElement, 
  CategoryScale, LinearScale, Filler
)

const bookingStore = useBookingStore()
const currentJsYear = new Date().getFullYear()
const selectedMonth = ref(new Date().getMonth() + 1)
const selectedYear = ref(currentJsYear)
const stats = ref<BookingChartResponseDTO | null>(null)
const chartType = ref<'bar' | 'line'>('bar') // State untuk toggle chart

const isLoading = computed(() => bookingStore.loading)

// --- Options for Dropdowns ---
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
  const endYear = currentJsYear + 1
  const years = []
  for (let i = endYear; i >= startYear; i--) {
    years.push(i)
  }
  return years
})

// --- Computed Logic ---

// Label Periode: "October 2024"
const periodLabel = computed(() => {
  const monthName = monthOptions.find(m => m.value === selectedMonth.value)?.label || ''
  return `${monthName} ${selectedYear.value}`
})

// Komponen Chart Dinamis (Bar/Line)
const chartComponent = computed(() => {
  return chartType.value === 'bar' ? Bar : Line
})

// Mengurutkan data penerbangan berdasarkan pendapatan tertinggi
const sortedFlights = computed(() => {
  if (!stats.value || !stats.value.flights) return []
  return [...stats.value.flights].sort((a, b) => b.totalRevenue - a.totalRevenue)
})

// Konfigurasi Data Chart (REVENUE)
const revenueChartData = computed(() => {
  const labels = sortedFlights.value.map(f => `${f.flightId}`)
  const data = sortedFlights.value.map(f => f.totalRevenue)

  // Warna gradasi atau solid tergantung tipe chart
  const backgroundColor = chartType.value === 'bar' ? 'rgba(16, 185, 129, 0.7)' : 'rgba(16, 185, 129, 0.2)'
  const borderColor = 'rgba(5, 150, 105, 1)'

  return {
    labels: labels,
    datasets: [
      {
        label: 'Total Revenue (IDR)',
        data: data,
        backgroundColor: backgroundColor,
        borderColor: borderColor,
        borderWidth: 2,
        borderRadius: chartType.value === 'bar' ? 6 : 0,
        fill: chartType.value === 'line', // Fill area bawah garis jika Line Chart
        tension: 0.3, // Kurva halus untuk Line Chart
        pointBackgroundColor: '#ffffff',
        pointBorderColor: borderColor,
        pointRadius: 4,
        pointHoverRadius: 6
      }
    ]
  }
})

// Opsi Chart
const chartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { 
      display: true,
      position: 'top' as const,
      align: 'end' as const,
      labels: {
        boxWidth: 10,
        usePointStyle: true
      }
    },
    tooltip: {
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      titleColor: '#1e293b',
      bodyColor: '#475569',
      borderColor: '#e2e8f0',
      borderWidth: 1,
      padding: 12,
      displayColors: false,
      callbacks: {
        label: function(context: any) {
          let label = context.dataset.label || '';
          if (label) label += ': ';
          if (context.parsed.y !== null) {
            label += formatCurrency(context.parsed.y);
          }
          return label;
        }
      }
    }
  },
  scales: {
    y: {
      beginAtZero: true,
      grid: {
        color: '#f1f5f9',
      },
      ticks: { 
        callback: (value: any) => {
          // Format sumbu Y agar tidak terlalu panjang (e.g., 10M, 1M, 500K)
          if(value >= 1000000) return 'Rp' + (value/1000000).toFixed(1) + 'M';
          if(value >= 1000) return 'Rp' + (value/1000).toFixed(0) + 'K';
          return value;
        },
        font: { size: 11 },
        color: '#64748b'
      },
      border: { display: false } // Hilangkan garis border axis
    },
    x: {
      grid: { display: false },
      ticks: {
        autoSkip: false,
        maxRotation: 45,
        minRotation: 45,
        font: { size: 11 },
        color: '#64748b'
      },
      border: { display: false }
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
    maximumFractionDigits: 0
  }).format(value || 0)
}

function calculateAverage(totalRevenue: number, totalBookings: number) {
  if (!totalBookings || totalBookings === 0) return formatCurrency(0)
  return formatCurrency(totalRevenue / totalBookings)
}

onMounted(() => {
  handleGenerate()
})
</script>