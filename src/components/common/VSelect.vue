<script setup lang="ts">
    withDefaults(defineProps<{
        id: string;
        label?: string | null;
        name?: string;
        modelValue: string | boolean;
        disabled?: boolean
    }>(), {
        modelValue: '',
    });

    const emit = defineEmits(['update:modelValue'])

    const handleInput = (e: Event) => {
        const target = e.target as HTMLInputElement;
        if (target) {
            emit('update:modelValue', target.value);
        }
    }
</script>

<template>
    <div class="flex flex-col gap-1 w-full">
        <label :for="id" v-if="label">{{ label }}</label>
        <select :id="id" :name="name"
            :value="modelValue" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
            @input="handleInput"
            :disabled="disabled"
        >
            <slot></slot>
        </select>
    </div>
</template>