import HomeView from '@/views/HomeView.vue';
import { createRouter, createWebHistory } from 'vue-router';
import AirplanesView from '../views/airplanes/AirplanesView.vue';
import CreateAirplaneView from '@/views/airplanes/CreateAirplaneView.vue';
import FlightsView from '@/views/flights/FlightsView.vue';
import DetailflightView from '@/views/flights/DetailflightView.vue';
import CreateFlightView from '@/views/flights/CreateFlightView.vue';
import UpdateFlightView from '@/views/flights/UpdateFlightView.vue';
import BookingsView from '@/views/bookings/BookingsView.vue';
import UpdateBookingView from '@/views/bookings/UpdateBookingView.vue';
import StatisticsBookingView from '@/views/bookings/StatisticsBookingView.vue';
import CreateBookingView from '@/views/bookings/CreateBookingView.vue';
import DetailBookingView from '@/views/bookings/DetailBookingView.vue';
import DetailAirplanesView from '@/views/airplanes/DetailAirplanesView.vue';
import LoginView from '@/views/auth/LoginView.vue';
import RegisterView from '@/views/auth/RegisterView.vue';
import BillsView from '@/views/bills/BillsView.vue';

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/login',
      name: 'login',
      component: LoginView,
    },
    {
      path: '/register',
      name: 'register',
      component: RegisterView,
    },
    {
      path: '/airplanes',
      name: 'airplanes',
      component: AirplanesView,
    },
    {
      path: '/airplanes/:id',
      name: 'detailAirplanes',
      component: DetailAirplanesView,
    },
    {
      path: '/airplanes/create',
      name: 'createAirplane',
      component: CreateAirplaneView,
    },
    {
      path: '/flight/all',
      name: 'flight',
      component: FlightsView,
    },
    {
      path: '/flight/:id',
      name: 'detailFlight',
      component: DetailflightView,
    },
    {
      path: '/flight/create',
      name: 'createFlight',
      component: CreateFlightView,
    },
    {
      path: '/flight/:id/update',
      name: 'updateFlight',
      component: UpdateFlightView,
    },
    {
      path: '/bookings',
      name: 'bookings',
      component: BookingsView,
    },
    {
      path: '/bookings/create',
      name: 'createBooking',
      component: CreateBookingView,
    },
    {
      path: '/bookings/:id/update',
      name: 'updateBooking',
      component: UpdateBookingView,
    },
    {
      path: '/bookings/:id',
      name: 'detailBooking',
      component: DetailBookingView,
    },
    {
      path: '/statistics/bookings',
      name: 'statisticsBooking',
      component: StatisticsBookingView,
    },
    {
      path: '/bill',
      name: 'bill',
      component: BillsView,
    },
    {
      path: '/bill',
      name: 'bill',
      component: BillsView,
    },
    {
      path: '/bill/:id',
      name: 'detailBill',
      component: () => import('@/views/bills/DetailBillView.vue'),
    },
  ],
});
