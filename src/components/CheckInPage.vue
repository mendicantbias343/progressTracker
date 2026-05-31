<script setup lang="ts">
import { ref, onMounted } from 'vue';
import CheckInForm from './CheckInForm.vue';
import CheckInDetail from './CheckInDetail.vue';

const mode = ref<'form' | 'detail' | null>(null);

onMounted(() => {
  const id = new URLSearchParams(window.location.search).get('id');
  mode.value = id ? 'detail' : 'form';
});
</script>

<template>
  <CheckInDetail v-if="mode === 'detail'" />
  <CheckInForm v-else-if="mode === 'form'" />
</template>
