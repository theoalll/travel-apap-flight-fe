<template>
    <Card class="rounded-2xl">
        <CardHeader>
            <CardTitle class="text-xl flex items-center gap-2">
                <Settings2 class="h-5 w-5" />
                Additional Information
            </CardTitle>
            <CardDescription>
                Baggage allowance and facilities.
            </CardDescription>
        </CardHeader>
        <CardContent class="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <div class="space-y-2">
                <Label for="terminal">Terminal *</Label>
                <Input id="terminal" v-model="localForm.terminal" placeholder="e.g. T1, Gate G12" />
            </div>

            <div class="space-y-2">
                <Label for="gate">Gate *</Label>
                <Input id="gate" v-model="localForm.gate" placeholder="e.g. A12" />
            </div>

            <div class="space-y-2">
                <Label for="baggage">Baggage Allowance (kg) *</Label>
                <Input id="baggage" type="number" v-model.number="localForm.baggageAllowance" placeholder="e.g. 20" />
            </div>

            <div class="space-y-2">
                <Label for="facilities">Facilities</Label>
                <Input id="facilities" v-model="localForm.facilities" placeholder="e.g. WiFi, Meal, Entertainment" />
                <p class="text-sm text-muted-foreground">
                    Separate multiple facilities with commas.
                </p>
            </div>

        </CardContent>
    </Card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
// Shadcn
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Settings2 } from 'lucide-vue-next'

// --- Props & Emits (v-model) ---
const props = defineProps<{
    modelValue: {
        terminal: string;
        gate: string;
        baggageAllowance: number;
        facilities: string;
    };
}>()

const emit = defineEmits(['update:modelValue'])

const localForm = computed({
    get: () => props.modelValue,
    set: (value) => emit('update:modelValue', value)
})
</script>