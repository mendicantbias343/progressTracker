<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { db, type CheckIn } from '../lib/db';

const checkIns = ref<CheckIn[]>([]);

onMounted(async () => {
  checkIns.value = await db.checkIns.orderBy('date').reverse().toArray();
});

const latest = computed(() => checkIns.value[0] ?? null);
const previous = computed(() => checkIns.value[1] ?? null);

const weightChange = computed(() => {
  if (!latest.value || !previous.value) return null;
  return +(latest.value.weight - previous.value.weight).toFixed(1);
});

function formatDate(iso: string) {
  const d = new Date(iso + 'T00:00:00');
  return {
    month: d.toLocaleString('en', { month: 'short' }).toUpperCase(),
    day: d.getDate(),
    full: d.toLocaleDateString('en', { month: 'long', day: 'numeric', year: 'numeric' }),
  };
}

function photoCount(c: CheckIn) {
  return [c.photos.front, c.photos.side, c.photos.back].filter(Boolean).length;
}

function weekNumber(index: number) {
  return checkIns.value.length - index;
}
</script>

<template>
  <div class="flex-1 overflow-y-auto pb-24">
    <!-- CTA -->
    <div class="px-5 pt-10">
      <a
        href="/check-in"
        class="w-full bg-gradient-to-br from-brand-500 to-brand-700 rounded-2xl p-6 text-white flex items-center gap-5 hover:from-brand-600 hover:to-brand-800 transition-all active:scale-[0.98] shadow-lg shadow-brand-500/20"
      >
        <div class="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
          <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4"/>
          </svg>
        </div>
        <div class="text-left">
          <p class="text-lg font-bold">New Check-in</p>
          <p class="text-brand-200 text-sm">Record this week's progress</p>
        </div>
      </a>
    </div>

    <!-- Summary card -->
    <div class="px-5 pt-4" v-if="latest">
      <div class="bg-white dark:bg-surface-800 rounded-2xl p-5 border border-surface-200 dark:border-surface-700">
        <div class="flex justify-between items-start">
          <div>
            <p class="text-surface-400 text-xs font-medium uppercase tracking-wider">Current Weight</p>
            <p class="text-3xl font-bold mt-1 text-surface-900 dark:text-white">
              {{ latest.weight }}
              <span class="text-lg font-normal text-surface-500 dark:text-surface-400">kg</span>
            </p>
          </div>
          <div class="text-right" v-if="weightChange !== null">
            <p class="text-surface-400 text-xs font-medium uppercase tracking-wider">Change</p>
            <p
              class="text-xl font-semibold mt-1"
              :class="weightChange <= 0 ? 'text-brand-600 dark:text-brand-400' : 'text-red-500 dark:text-red-400'"
            >
              {{ weightChange > 0 ? '+' : '' }}{{ weightChange }} kg
            </p>
            <p class="text-surface-400 text-xs">from last week</p>
          </div>
        </div>
        <div class="mt-4 flex items-center gap-2">
          <div class="w-2 h-2 rounded-full bg-brand-500 animate-pulse"></div>
          <p class="text-surface-400 text-xs">{{ checkIns.length }} check-in{{ checkIns.length !== 1 ? 's' : '' }} recorded</p>
        </div>
      </div>
    </div>

    <!-- Check-in list -->
    <div class="px-5 pt-5">
      <div class="flex justify-between items-center mb-3">
        <h2 class="text-lg font-semibold">Check-ins</h2>
      </div>

      <div v-if="checkIns.length === 0" class="text-center py-12">
        <p class="text-surface-400 text-sm">No check-ins yet. Start your first one!</p>
      </div>

      <div class="space-y-3" v-else>
        <a
          v-for="(ci, i) in checkIns"
          :key="ci.id"
          :href="`/check-in?id=${ci.id}`"
          class="w-full bg-white dark:bg-surface-800 rounded-xl p-4 border border-surface-200 dark:border-surface-700 flex items-center gap-4 hover:border-brand-300 dark:hover:border-brand-600 transition-colors text-left"
        >
          <div class="w-12 h-12 bg-brand-50 dark:bg-brand-900/30 rounded-xl flex flex-col items-center justify-center flex-shrink-0">
            <span class="text-brand-700 dark:text-brand-400 text-xs font-semibold">{{ formatDate(ci.date).month }}</span>
            <span class="text-brand-800 dark:text-brand-300 text-lg font-bold leading-none">{{ formatDate(ci.date).day }}</span>
          </div>
          <div class="flex-1 min-w-0">
            <p class="font-medium text-surface-900 dark:text-white">Week {{ weekNumber(i) }} Check-in</p>
            <p class="text-sm text-surface-500 dark:text-surface-400">
              {{ ci.weight }} kg
              <span v-if="photoCount(ci) > 0"> · {{ photoCount(ci) }} photo{{ photoCount(ci) !== 1 ? 's' : '' }}</span>
            </p>
          </div>
          <svg class="w-5 h-5 text-surface-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
          </svg>
        </a>
      </div>
    </div>
  </div>
</template>
