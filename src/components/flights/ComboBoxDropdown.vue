<template>
  <Popover v-model:open="open">
    <PopoverTrigger as-child>
      <Button
        variant="outline"
        role="combobox"
        :aria-expanded="open"
        class="w-full justify-between font-normal"
        :disabled="props.disabled" >
        {{ value ? options.find((option) => option.value === value)?.label : placeholder }}
        <ChevronsUpDown class="ml-2 h-4 w-4 shrink-0 opacity-50" />
      </Button>
    </PopoverTrigger>
    <PopoverContent class="w-[--radix-popover-trigger-width] max-h-[--radix-popover-content-available-height] p-0">
      <Command>
        <CommandInput placeholder="Search option..." />
        <CommandEmpty>No option found.</CommandEmpty>
        <CommandGroup>
          <CommandList>
            <CommandItem
              v-for="option in options"
              :key="option.value"
              :value="option.label"
              @select="() => onSelect(option.value)"
            >
              <Check :class="cn('mr-2 h-4 w-4', value === option.value ? 'opacity-100' : 'opacity-0')" />
              {{ option.label }}
            </CommandItem>
          </CommandList>
        </CommandGroup>
      </Command>
    </PopoverContent>
  </Popover>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { PropType } from 'vue'
import { Check, ChevronsUpDown } from 'lucide-vue-next'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'

interface ComboboxOption {
    value: string;
    label: string;
}

// Props & Emits
const props = defineProps({
    modelValue: {
        type: String,
        required: false
    },
    options: {
        type: Array as PropType<ComboboxOption[]>,
        required: true,
        default: () => []
    },
    placeholder: {
        type: String,
        default: "Select an option"
    },
    disabled: {
        type: Boolean,
        default: false
    }
})

const emit = defineEmits(['update:modelValue'])

const open = ref(false)
const value = computed(() => props.modelValue)

function onSelect(currentValue: string) {
    emit('update:modelValue', currentValue === value.value ? '' : currentValue)
    open.value = false
}
</script>