<script setup lang="ts">
import {
    computed,
    nextTick,
    onBeforeUnmount,
    onMounted,
    ref,
    watch,
} from 'vue';
import type { Component } from 'vue';
import { Check, ChevronDown } from 'lucide-vue-next';

import type { SelectOption } from '../../types/ui';

const props = withDefaults(
    defineProps<{
        modelValue: string | number | boolean | null;
        options: SelectOption[];
        icon?: Component;
        size?: 'sm' | 'md';
        disabled?: boolean;
        ariaLabel?: string;
    }>(),
    {
        size: 'md',
        disabled: false,
    },
);

const emit = defineEmits<{
    'update:modelValue': [value: string | number | boolean | null];
    change: [value: string | number | boolean | null];
}>();

defineOptions({ inheritAttrs: false });

const open = ref(false);
const activeIndex = ref(-1);

const triggerRef = ref<HTMLButtonElement | null>(null);
const panelRef = ref<HTMLDivElement | null>(null);

const panelStyle = ref<Record<string, string>>({
    left: '0px',
    top: '0px',
    width: '0px',
    maxHeight: '18rem',
});

function normalize(value: unknown): string {
    return value === null || value === undefined ? '' : String(value);
}

const selectedIndex = computed(() =>
    props.options.findIndex(
        (option) => normalize(option.value) === normalize(props.modelValue),
    ),
);

const selectedOption = computed<SelectOption | null>(
    () => props.options[selectedIndex.value] ?? null,
);

const sizeClass = computed(() =>
    props.size === 'sm' ? '!min-h-0 !py-2 !text-xs' : '',
);

function updatePosition(): void {
    const trigger = triggerRef.value;

    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const gap = 8;
    const spaceBelow = window.innerHeight - rect.bottom - 16;
    const spaceAbove = rect.top - 16;
    const openUp = spaceBelow < 190 && spaceAbove > spaceBelow;
    const maxHeight = Math.max(150, Math.min(300, openUp ? spaceAbove : spaceBelow));

    panelStyle.value = {
        left: `${rect.left}px`,
        width: `${rect.width}px`,
        maxHeight: `${maxHeight}px`,
        ...(openUp
            ? { bottom: `${window.innerHeight - rect.top + gap}px` }
            : { top: `${rect.bottom + gap}px` }),
    };
}

function openDropdown(): void {
    if (props.disabled || open.value) return;

    open.value = true;
    activeIndex.value = selectedIndex.value;

    void nextTick(() => updatePosition());
}

function closeDropdown(): void {
    open.value = false;
}

function toggle(): void {
    if (open.value) {
        closeDropdown();
    } else {
        openDropdown();
    }
}

function choose(option: SelectOption): void {
    if (option.disabled) return;

    emit('update:modelValue', option.value);
    emit('change', option.value);
    closeDropdown();
    triggerRef.value?.focus();
}

function moveActive(direction: 1 | -1): void {
    const count = props.options.length;

    if (count === 0) return;

    let index = activeIndex.value;

    for (let attempt = 0; attempt < count; attempt += 1) {
        index = (index + direction + count) % count;

        if (!props.options[index]?.disabled) {
            activeIndex.value = index;
            return;
        }
    }
}

function chooseActive(): void {
    const option = props.options[activeIndex.value];

    if (option) {
        choose(option);
    }
}

function onKeydown(event: KeyboardEvent): void {
    if (props.disabled) return;

    if (!open.value) {
        if (
            event.key === 'ArrowDown' ||
            event.key === 'ArrowUp' ||
            event.key === 'Enter' ||
            event.key === ' '
        ) {
            event.preventDefault();
            openDropdown();
        }

        return;
    }

    switch (event.key) {
        case 'ArrowDown':
            event.preventDefault();
            moveActive(1);
            break;
        case 'ArrowUp':
            event.preventDefault();
            moveActive(-1);
            break;
        case 'Home':
            event.preventDefault();
            activeIndex.value = -1;
            moveActive(1);
            break;
        case 'End':
            event.preventDefault();
            activeIndex.value = 0;
            moveActive(-1);
            break;
        case 'Enter':
        case ' ':
            event.preventDefault();
            chooseActive();
            break;
        case 'Escape':
            event.preventDefault();
            closeDropdown();
            break;
        case 'Tab':
            closeDropdown();
            break;
    }
}

function onPointerDown(event: PointerEvent): void {
    if (!open.value) return;

    const target = event.target as Node;

    if (
        triggerRef.value?.contains(target) ||
        panelRef.value?.contains(target)
    ) {
        return;
    }

    closeDropdown();
}

function onWindowChange(): void {
    if (open.value) updatePosition();
}

watch(
    () => props.disabled,
    (disabled) => {
        if (disabled) closeDropdown();
    },
);

watch(
    () => props.options,
    () => {
        if (open.value) void nextTick(updatePosition);
    },
);

onMounted(() => {
    document.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('scroll', onWindowChange, true);
    window.addEventListener('resize', onWindowChange);
});

onBeforeUnmount(() => {
    document.removeEventListener('pointerdown', onPointerDown, true);
    window.removeEventListener('scroll', onWindowChange, true);
    window.removeEventListener('resize', onWindowChange);
});
</script>

<template>
    <div class="relative">
        <button
            ref="triggerRef"
            v-bind="$attrs"
            type="button"
            role="combobox"
            :aria-label="ariaLabel"
            :aria-expanded="open"
            aria-haspopup="listbox"
            :disabled="disabled"
            :class="[
                'input-base select-base flex items-center text-left',
                sizeClass,
                icon ? 'select-with-icon' : '',
                open ? '!border-brand-500 !bg-white ring-4 ring-brand-100' : '',
                disabled ? 'cursor-not-allowed opacity-60' : '',
            ]"
            @click="toggle"
            @keydown="onKeydown"
        >
            <component
                :is="icon"
                v-if="icon"
                :size="17"
                :stroke-width="1.9"
                class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition-colors duration-200"
                :class="open ? '!text-brand-600' : ''"
            />

            <span class="block w-full truncate">
                {{ selectedOption?.label ?? 'Selecciona una opción' }}
            </span>

            <ChevronDown
                :size="16"
                :stroke-width="2.2"
                class="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition-transform duration-200"
                :class="open ? 'rotate-180 !text-brand-600' : ''"
            />
        </button>

        <Teleport to="body">
            <Transition name="dropdown">
                <div
                    v-if="open"
                    ref="panelRef"
                    role="listbox"
                    :aria-label="ariaLabel"
                    class="fixed z-[140] overflow-y-auto rounded-xl border border-slate-200/90 bg-white/95 p-1.5 shadow-[0_26px_60px_-24px_rgba(4,36,26,0.45)] backdrop-blur-xl"
                    :style="panelStyle"
                >
                    <button
                        v-for="(option, index) in options"
                        :key="normalize(option.value)"
                        type="button"
                        role="option"
                        :aria-selected="index === selectedIndex"
                        :disabled="option.disabled"
                        class="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-[13px] font-semibold transition-colors duration-100"
                        :class="[
                            option.disabled
                                ? 'cursor-not-allowed text-slate-300'
                                : index === selectedIndex
                                  ? 'bg-brand-50 text-brand-800'
                                  : index === activeIndex
                                    ? 'bg-slate-100 text-slate-900'
                                    : 'text-slate-600 hover:bg-slate-50',
                        ]"
                        @click="choose(option)"
                        @mouseenter="activeIndex = index"
                    >
                        <span class="truncate">{{ option.label }}</span>
                        <Check
                            v-if="index === selectedIndex"
                            :size="14"
                            :stroke-width="2.6"
                            class="shrink-0 text-brand-600"
                        />
                    </button>
                </div>
            </Transition>
        </Teleport>
    </div>
</template>

<style scoped>
.dropdown-enter-active,
.dropdown-leave-active {
    transition:
        opacity 0.15s ease,
        transform 0.15s ease;
    transform-origin: top center;
}

.dropdown-enter-from,
.dropdown-leave-to {
    opacity: 0;
    transform: translateY(-4px) scale(0.98);
}
</style>
