<script setup lang="ts">
import { ref, onMounted } from 'vue';
import JSZip from 'jszip';
import { db } from '../lib/db';

// --- Dark mode ---
const isDark = ref(true);

onMounted(() => {
  isDark.value = document.documentElement.classList.contains('dark');
  loadStorage();
});

function toggleDarkMode() {
  isDark.value = !isDark.value;
  if (isDark.value) {
    document.documentElement.classList.add('dark');
    localStorage.setItem('theme', 'dark');
  } else {
    document.documentElement.classList.remove('dark');
    localStorage.setItem('theme', 'light');
  }
}

// --- Storage ---
const storageBytes = ref<number | null>(null);

async function loadStorage() {
  if ('storage' in navigator && 'estimate' in navigator.storage) {
    const { usage } = await navigator.storage.estimate();
    storageBytes.value = usage ?? null;
  }
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// --- Export ---
const exporting = ref(false);

async function exportZip() {
  exporting.value = true;
  try {
    const checkIns = await db.checkIns.orderBy('date').toArray();
    const zip = new JSZip();
    const photos = zip.folder('photos')!;

    const jsonData = checkIns.map(ci => {
      const photoNames: Record<string, string> = {};
      for (const pos of ['front', 'side', 'back'] as const) {
        if (ci.photos[pos]) {
          const name = `checkin-${ci.id}-${pos}.jpg`;
          photos.file(name, ci.photos[pos] as Blob);
          photoNames[pos] = `photos/${name}`;
        }
      }
      const { photos: _p, ...rest } = ci;
      return { ...rest, photos: photoNames };
    });

    zip.file('check-ins.json', JSON.stringify(jsonData, null, 2));

    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `progress-tracker-${new Date().toISOString().slice(0, 10)}.zip`;
    a.click();
    URL.revokeObjectURL(url);
  } finally {
    exporting.value = false;
  }
}

// --- Calendar reminder ---
const reminderDay = ref('Sunday');
const reminderTime = ref('08:00');
const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function buildCalendarUrl() {
  // Google Calendar "Add recurring event" deep link
  const dayMap: Record<string, string> = {
    Sunday: 'SU', Monday: 'MO', Tuesday: 'TU', Wednesday: 'WE',
    Thursday: 'TH', Friday: 'FR', Saturday: 'SA',
  };
  const rrule = `RRULE:FREQ=WEEKLY;BYDAY=${dayMap[reminderDay.value]}`;
  // Use a near-future date matching the chosen weekday as start
  const today = new Date();
  const targetDay = days.indexOf(reminderDay.value);
  const diff = (targetDay - today.getDay() + 7) % 7 || 7;
  const start = new Date(today);
  start.setDate(today.getDate() + diff);
  const [h, m] = reminderTime.value.split(':').map(Number);
  start.setHours(h, m, 0, 0);
  const end = new Date(start.getTime() + 30 * 60 * 1000);

  const fmt = (d: Date) =>
    d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: 'Weekly Progress Check-in',
    details: 'Record your weekly body weight, measurements, and progress photos.',
    dates: `${fmt(start)}/${fmt(end)}`,
    recur: rrule,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

// --- Danger zone ---
const showDangerConfirm = ref(false);

async function deleteAllData() {
  await db.checkIns.clear();
  showDangerConfirm.value = false;
  window.location.href = '/';
}
</script>

<template>
  <div class="flex-1 overflow-y-auto pb-24">
    <header class="px-5 pt-8 pb-5">
      <h1 class="text-2xl font-bold">Settings</h1>
    </header>

    <!-- Appearance -->
    <div class="px-5 mb-4">
      <div class="bg-white dark:bg-surface-800 rounded-2xl p-5 border border-surface-200 dark:border-surface-700">
        <h2 class="text-sm font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider mb-4">Appearance</h2>
        <div class="flex items-center justify-between">
          <div>
            <p class="font-medium text-surface-900 dark:text-white">Dark Mode</p>
            <p class="text-xs text-surface-400 mt-0.5">{{ isDark ? 'On' : 'Off' }}</p>
          </div>
          <button
            @click="toggleDarkMode"
            class="relative w-12 h-6 rounded-full transition-colors duration-200 focus:outline-none"
            :class="isDark ? 'bg-brand-500' : 'bg-surface-300'"
          >
            <span
              class="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200"
              :class="isDark ? 'translate-x-6' : 'translate-x-0'"
            />
          </button>
        </div>
      </div>
    </div>

    <!-- Export -->
    <div class="px-5 mb-4">
      <div class="bg-white dark:bg-surface-800 rounded-2xl p-5 border border-surface-200 dark:border-surface-700">
        <h2 class="text-sm font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider mb-2">Export</h2>
        <p class="text-surface-400 text-sm mb-4">Download all check-ins as a ZIP file containing JSON data and your progress photos.</p>
        <button
          @click="exportZip"
          :disabled="exporting"
          class="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm transition-colors disabled:opacity-60"
        >
          {{ exporting ? 'Exporting…' : 'Export as ZIP' }}
        </button>
      </div>
    </div>

    <!-- Weekly Reminder -->
    <div class="px-5 mb-4">
      <div class="bg-white dark:bg-surface-800 rounded-2xl p-5 border border-surface-200 dark:border-surface-700">
        <h2 class="text-sm font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider mb-4">Weekly Reminder</h2>
        <div class="flex gap-3 mb-4">
          <div class="flex-1">
            <label class="text-xs text-surface-500 dark:text-surface-400 mb-1 block">Day</label>
            <select
              v-model="reminderDay"
              class="w-full bg-surface-50 dark:bg-surface-700 border border-surface-200 dark:border-surface-600 rounded-xl px-3 py-2.5 text-sm text-surface-900 dark:text-white"
            >
              <option v-for="d in days" :key="d">{{ d }}</option>
            </select>
          </div>
          <div class="flex-1">
            <label class="text-xs text-surface-500 dark:text-surface-400 mb-1 block">Time</label>
            <input
              v-model="reminderTime"
              type="time"
              class="w-full bg-surface-50 dark:bg-surface-700 border border-surface-200 dark:border-surface-600 rounded-xl px-3 py-2.5 text-sm text-surface-900 dark:text-white"
            />
          </div>
        </div>
        <a
          :href="buildCalendarUrl()"
          target="_blank"
          rel="noopener noreferrer"
          class="flex items-center justify-center gap-2 w-full py-3 rounded-xl border border-surface-200 dark:border-surface-600 text-surface-700 dark:text-surface-200 font-semibold text-sm hover:bg-surface-50 dark:hover:bg-surface-700 transition-colors"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
          </svg>
          Add to Google Calendar
        </a>
      </div>
    </div>

    <!-- Storage -->
    <div class="px-5 mb-4">
      <div class="bg-white dark:bg-surface-800 rounded-2xl p-5 border border-surface-200 dark:border-surface-700">
        <h2 class="text-sm font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider mb-3">Storage</h2>
        <p class="text-surface-900 dark:text-white text-sm">
          <span class="font-medium">Used:</span>
          {{ storageBytes !== null ? formatBytes(storageBytes) : 'Calculating…' }}
        </p>
        <p class="text-surface-400 text-xs mt-1">All data is stored locally on this device.</p>
      </div>
    </div>

    <!-- Danger zone -->
    <div class="px-5 mb-4">
      <div class="bg-white dark:bg-surface-800 rounded-2xl p-5 border border-red-200 dark:border-red-900">
        <h2 class="text-sm font-semibold text-red-500 uppercase tracking-wider mb-3">Danger Zone</h2>
        <p class="text-surface-400 text-sm mb-4">Permanently delete all check-ins and photos. This cannot be undone.</p>
        <button
          v-if="!showDangerConfirm"
          @click="showDangerConfirm = true"
          class="w-full py-3 rounded-xl border border-red-500 text-red-500 font-semibold text-sm hover:bg-red-500 hover:text-white transition-colors"
        >
          Delete All Data
        </button>
        <div v-else class="flex gap-3">
          <button
            @click="showDangerConfirm = false"
            class="flex-1 py-3 rounded-xl bg-surface-100 dark:bg-surface-700 text-surface-700 dark:text-surface-300 font-semibold text-sm"
          >
            Cancel
          </button>
          <button
            @click="deleteAllData"
            class="flex-1 py-3 rounded-xl bg-red-600 text-white font-semibold text-sm hover:bg-red-700 transition-colors"
          >
            Confirm Delete
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
