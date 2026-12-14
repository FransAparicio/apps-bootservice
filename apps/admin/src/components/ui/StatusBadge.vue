<script setup lang="ts">
withDefaults(
    defineProps<{
        label: string;
        tone?:
            | 'success'
            | 'danger'
            | 'info'
            | 'violet'
            | 'warning'
            | 'neutral';
        dot?: boolean;
    }>(),
    {
        tone: 'neutral',
        dot: true,
    },
);

const toneClass: Record<string, string> = {
    success: 'badge-success',
    danger: 'badge-danger',
    info: 'badge-info',
    violet: 'badge-violet',
    warning: 'badge-warning',
    neutral: 'badge-neutral',
};
</script>

<template>
    <span class="badge" :class="toneClass[tone]">
        <span
            v-if="dot"
            class="h-1.5 w-1.5 rounded-full bg-current"
            aria-hidden="true"
        />
        {{ label }}
    </span>
</template>
