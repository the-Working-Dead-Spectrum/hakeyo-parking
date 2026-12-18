<script setup lang="ts">
import { computed, useId } from 'vue';

const props = withDefaults(
  defineProps<{
    modelValue: string;
    type?: string;
    placeholder?: string;
    disabled?: boolean;
    required?: boolean;
    error?: string;
    label?: string;
    hint?: string;
    id?: string;
    name?: string;
    autocomplete?: string;
    mono?: boolean;
    large?: boolean;
    class?: string;
  }>(),
  {
    type: 'text',
    disabled: false,
    required: false,
    mono: false,
    large: false,
    placeholder: '',
    error: undefined,
    label: undefined,
    hint: undefined,
    id: undefined,
    name: undefined,
    autocomplete: undefined,
    class: ''
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: string];
  blur: [];
  focus: [];
}>();

const generatedId = useId();
const inputId = computed(() => props.id || props.name || generatedId);
const describedBy = computed(() => {
  const ids: string[] = [];
  if (props.error) ids.push(`${inputId.value}-error`);
  if (props.hint) ids.push(`${inputId.value}-hint`);
  return ids.length ? ids.join(' ') : undefined;
});

function onInput(event: Event): void {
  const target = event.target;
  if (target instanceof HTMLInputElement) {
    emit('update:modelValue', target.value);
  }
}
</script>

<template>
  <div :class="props.class">
    <label v-if="props.label" :for="inputId" class="pk-label mb-1.5 flex flex-col gap-0">
      <span>{{ props.label }}<span v-if="props.required" class="ml-0.5 text-danger">*</span></span>
    </label>
    <input
      :id="inputId"
      :name="props.name"
      :type="props.type"
      :placeholder="props.placeholder"
      :value="props.modelValue"
      :disabled="props.disabled"
      :required="props.required"
      :autocomplete="props.autocomplete"
      :aria-describedby="describedBy"
      :aria-invalid="!!props.error"
      :class="large ? 'pk-input-lg' : mono ? 'pk-input pk-input-mono' : 'pk-input'"
      @input="onInput"
      @blur="$emit('blur')"
      @focus="$emit('focus')"
    >
    <p v-if="props.hint && !props.error" :id="`${inputId}-hint`" class="pk-hint mt-1.5">{{ props.hint }}</p>
    <p v-if="props.error" :id="`${inputId}-error`" class="mt-1.5 text-label-md text-danger" role="alert">{{ props.error }}</p>
  </div>
</template>
