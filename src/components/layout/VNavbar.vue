<template>
  <header class="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
    <div class="container flex h-16 max-w-7xl items-center px-4 sm:px-6 lg:px-8">
      <RouterLink to="/" class="mr-6 flex items-center gap-2">
        <Plane class="h-6 w-6 text-primary" />
        <span class="font-bold text-lg hidden sm:inline-block">Flight Management</span>
      </RouterLink>

      <NavigationMenu class="hidden md:flex flex-1">
        <NavigationMenuList class="w-full">
          <NavigationMenuItem v-for="link in navigationLinks" :key="link.name">
            <NavigationMenuLink asChild>
              <RouterLink
                :to="link.href"
                :active-class="'text-primary font-medium'"
                class="px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-primary"
              >
                {{ link.name }}
              </RouterLink>
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>

      <div class="flex flex-1 items-center justify-end md:hidden">
        <Sheet v-model:open="isSheetOpen">
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon">
              <Menu class="h-5 w-5" />
              <span class="sr-only">Toggle Menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="right" class="w-[300px] sm:w-[400px]">
            <SheetHeader class="mb-6">
              <SheetTitle>
                <span class="flex items-center gap-2 text-lg">
                  <Plane class="h-6 w-6 text-primary" />
                  Flight Management
                </span>
              </SheetTitle>
            </SheetHeader>
            
            <nav class="flex flex-col gap-3">
              <RouterLink
                v-for="link in navigationLinks"
                :key="`mobile-${link.name}`"
                :to="link.href"
                :active-class="'text-primary font-medium bg-secondary rounded-md'"
                class="px-3 py-2 text-lg text-muted-foreground transition-colors hover:text-primary"
                @click="isSheetOpen = false"
              >
                {{ link.name }}
              </RouterLink>
            </nav>
          </SheetContent>
        </Sheet>
      </div>

    </div>
  </header>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { Plane, Menu } from 'lucide-vue-next'

// Shadcn/ui Components
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, } from '@/components/ui/sheet'
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from '@/components/ui/navigation-menu'

// State untuk menu mobile
const isSheetOpen = ref(false)

// Definisi link navigasi
const navigationLinks = [
  { name: 'Home', href: '/' },
  { name: 'Airplanes', href: '/airplanes' },
  { name: 'Flights', href: '/flight/all' },
  { name: 'Flight Bookings', href: '/bookings' },
]
</script>

<style scoped>
</style>