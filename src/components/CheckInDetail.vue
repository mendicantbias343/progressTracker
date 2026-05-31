<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { db, type CheckIn } from '../lib/db';

const checkIn = ref<CheckIn | null>(null);
const prevCheckIn = ref<CheckIn | null>(null);
const photoUrls = ref<{ front?: string; side?: string; back?: string }>({});
const loading = ref(true);
const showDeleteConfirm = ref(false);

onMounted(async () => {
  const id = Number(new URLSearchParams(window.location.search).get('id'));
  if (!id) return;

  const all = await db.checkIns.orderBy('date').toArray();
  const idx = all.findIndex(c => c.id === id);
  if (idx === -1) { loading.value = false; return; }

  checkIn.value = all[idx];
  prevCheckIn.value = idx > 0 ? all[idx - 1] : null;

  const photos = checkIn.value.photos;
  if (photos.front) photoUrls.value.front = URL.createObjectURL(photos.front);
  if (photos.side)  photoUrls.value.side  = URL.createObjectURL(photos.side);
  if (photos.back)  photoUrls.value.back  = URL.createObjectURL(photos.back);

  loading.value = false;
});

const weightChange = computed(() => {
  if (!checkIn.value || !prevCheckIn.value) return null;
  return +(checkIn.value.weight - prevCheckIn.value.weight).toFixed(1);
});

const formattedDate = computed(() => {
  if (!checkIn.value) return '';
  const d = new Date(checkIn.value.date + 'T00:00:00');
  return d.toLocaleDateString('en', { month: 'long', day: 'numeric', year: 'numeric' });
});

const measurements = computed(() => {
  if (!checkIn.value) return [];
  const m = checkIn.value.measurements;
  return [
    { label: 'Neck',     value: m.neck },
    { label: 'Chest',    value: m.chest },
    { label: 'L. Bicep', value: m.leftBicep },
    { label: 'R. Bicep', value: m.rightBicep },
    { label: 'Waist',    value: m.waist },
    { label: 'Hips',     value: m.hips },
    { label: 'L. Thigh', value: m.leftThigh },
    { label: 'R. Thigh', value: m.rightThigh },
    { label: 'L. Calf',  value: m.leftCalf },
    { label: 'R. Calf',  value: m.rightCalf },
  ].filter(row => row.value);
});

async function deleteCheckIn() {
  if (!checkIn.value?.id) return;
  await db.checkIns.delete(checkIn.value.id);
  window.location.href = '/';
}
</script>

<template>
  <div class="flex flex-col min-h-screen">
    <!-- Header -->
    <header class="bg-white dark:bg-surface-800 border-b border-surface-200 dark:border-surface-700 px-5 pt-12 pb-4">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3">
          <a href="/" class="w-8 h-8 flex items-center justify-center -ml-1">
            <svg class="w-5 h-5 text-surface-600 dark:text-surface-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
            </svg>
          </a>
          <h1 class="text-lg font-semibold">{{ formattedDate }}</h1>
        </div>
        <button
          @click="showDeleteConfirm = true"
          class="text-surface-400 hover:text-red-500 transition-colors"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
          </svg>
        </button>
      </div>
    </header>

    <!-- Loading -->
    <div v-if="loading" class="flex-1 flex items-center justify-center">
      <p class="text-surface-400 text-sm">Loading…</p>
    </div>

    <!-- Not found -->
    <div v-else-if="!checkIn" class="flex-1 flex flex-col items-center justify-center gap-3">
      <p class="text-surface-400">Check-in not found.</p>
      <a href="/" class="text-brand-500 font-medium text-sm">← Back home</a>
    </div>

    <!-- Content -->
    <div v-else class="px-5 pt-5 pb-24 flex-1 space-y-5">
      <!-- Weight card -->
      <div class="bg-white dark:bg-surface-800 rounded-2xl border border-surface-200 dark:border-surface-700 p-5">
        <h3 class="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-3">Weight</h3>
        <p class="text-3xl font-bold text-surface-900 dark:text-white">
          {{ checkIn.weight }}
          <span class="text-lg font-normal text-surface-500 dark:text-surface-400">kg</span>
        </p>
        <p v-if="weightChange !== null" class="text-sm font-medium mt-1"
          :class="weightChange <= 0 ? 'text-brand-600 dark:text-brand-400' : 'text-red-500 dark:text-red-400'">
          {{ weightChange > 0 ? '↑' : '↓' }} {{ Math.abs(weightChange) }} kg from last week
        </p>
      </div>

      <!-- Measurements -->
      <div v-if="measurements.length" class="bg-white dark:bg-surface-800 rounded-2xl border border-surface-200 dark:border-surface-700 p-5">
        <h3 class="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-4">Measurements</h3>
        <div class="grid grid-cols-2 gap-x-6 gap-y-3">
          <div v-for="row in measurements" :key="row.label" class="flex justify-between">
            <span class="text-sm text-surface-500 dark:text-surface-400">{{ row.label }}</span>
            <span class="text-sm font-medium text-surface-900 dark:text-white">{{ row.value }} cm</span>
          </div>
        </div>
      </div>

      <!-- Photos -->
      <div class="bg-white dark:bg-surface-800 rounded-2xl border border-surface-200 dark:border-surface-700 p-5">
        <h3 class="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-4">Photos</h3>
        <div class="grid grid-cols-3 gap-3">
          <div v-for="slot in (['front', 'side', 'back'] as const)" :key="slot" class="flex flex-col items-center gap-2">
            <div class="w-full rounded-xl overflow-hidden" style="aspect-ratio: 3/4;">
              <img v-if="photoUrls[slot]" :src="photoUrls[slot]" :alt="slot" class="w-full h-full object-cover" />
              <div v-else class="w-full h-full bg-surface-100 dark:bg-surface-700 flex items-center justify-center">
                <svg class="w-8 h-8 text-surface-300 dark:text-surface-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                </svg>
              </div>
            </div>
            <span class="text-xs font-medium text-surface-500 dark:text-surface-400 capitalize">{{ slot }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Delete confirm modal -->
    <div v-if="showDeleteConfirm" class="fixed inset-0 bg-black/60 z-50 flex items-end justify-center pb-8 px-5">
      <div class="bg-white dark:bg-surface-800 rounded-2xl p-6 w-full max-w-md shadow-xl">
        <h3 class="text-lg font-semibold mb-2">Delete Check-in?</h3>
        <p class="text-surface-500 dark:text-surface-400 text-sm mb-6">This will permanently delete this check-in and all its photos.</p>
        <div class="flex gap-3">
          <button
            @click="showDeleteConfirm = false"
            class="flex-1 py-3 rounded-xl bg-surface-100 dark:bg-surface-700 text-surface-700 dark:text-surface-300 font-semibold"
          >Cancel</button>
          <button
            @click="deleteCheckIn"
            class="flex-1 py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white font-semibold transition-colors"
          >Delete</button>
        </div>
      </div>
    </div>
  </div>
</template>
