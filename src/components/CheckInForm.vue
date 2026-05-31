<template>
  <div class="flex flex-col min-h-[calc(100vh-8rem)]">
    <!-- Step indicator -->
    <div class="px-5 pt-5">
      <div class="flex items-center justify-center gap-0">
        <div
          v-for="(label, i) in steps"
          :key="i"
          class="flex items-center"
        >
          <div
            class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all"
            :class="i <= step ? 'bg-brand-500 text-white' : 'bg-surface-700 text-surface-400'"
          >{{ i + 1 }}</div>
          <div
            v-if="i < steps.length - 1"
            class="h-0.5 w-12 transition-all"
            :class="i < step ? 'bg-brand-500' : 'bg-surface-700'"
          ></div>
        </div>
      </div>
      <div class="flex justify-between mt-2 px-2">
        <span v-for="label in steps" :key="label" class="text-xs text-surface-500 dark:text-surface-400 w-12 text-center">{{ label }}</span>
      </div>
    </div>

    <!-- Step 0: Weight -->
    <div v-if="step === 0" class="px-5 pt-6 pb-32 flex-1 fade-in flex flex-col gap-5">
      <div>
        <h2 class="text-xl font-semibold mb-1">Body Weight</h2>
        <p class="text-surface-500 dark:text-surface-400 text-sm">Record your morning weight</p>
      </div>

      <div class="bg-white dark:bg-surface-800 rounded-2xl border border-surface-200 dark:border-surface-700 p-6 flex flex-col gap-5">
        <div>
          <label class="block text-sm font-medium text-surface-600 dark:text-surface-400 mb-2">Weight</label>
          <div class="flex items-end gap-2">
            <input
              v-model.number="weightDisplay"
              type="number"
              step="0.1"
              min="0"
              placeholder="0.0"
              class="text-4xl font-bold w-32 border-b-2 border-brand-500 focus:outline-none text-center pb-1 bg-transparent text-surface-900 dark:text-white"
            />
            <div class="flex gap-1 pb-2">
              <button
                v-for="u in ['kg', 'lbs']"
                :key="u"
                class="text-xs px-2 py-0.5 rounded-full border transition-colors"
                :class="weightUnit === u ? 'border-brand-500 text-brand-400 bg-brand-900/30' : 'border-surface-600 text-surface-400'"
                @click="switchWeightUnit(u)"
              >{{ u }}</button>
            </div>
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium text-surface-600 dark:text-surface-400 mb-2">Date</label>
          <input
            v-model="form.date"
            type="date"
            class="w-full bg-surface-50 dark:bg-surface-700 rounded-xl px-4 py-3 border border-surface-200 dark:border-surface-600 text-surface-800 dark:text-surface-200 focus:outline-none focus:border-brand-500"
          />
        </div>
      </div>

      <p v-if="error" class="text-red-400 text-sm">{{ error }}</p>
      <button
        class="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold py-3.5 rounded-xl transition-colors"
        @click="next"
      >Next: Measurements →</button>
    </div>

    <!-- Step 1: Measurements -->
    <div v-if="step === 1" class="px-5 pt-6 pb-32 flex-1 fade-in flex flex-col gap-5">
      <div>
        <h2 class="text-xl font-semibold mb-1">Measurements</h2>
        <p class="text-surface-500 dark:text-surface-400 text-sm">
          All measurements in
          <button
            v-for="u in ['cm', 'in']"
            :key="u"
            class="text-xs px-2 py-0.5 rounded-full border transition-colors mx-0.5"
            :class="measUnit === u ? 'border-brand-500 text-brand-400 bg-brand-900/30' : 'border-surface-600 text-surface-400'"
            @click="switchMeasUnit(u)"
          >{{ u }}</button>
        </p>
      </div>

      <div class="bg-white dark:bg-surface-800 rounded-2xl border border-surface-200 dark:border-surface-700 p-5 space-y-4">
        <div v-for="field in measurementFields" :key="field.key" class="flex items-center justify-between">
          <label class="text-sm font-medium text-surface-700 dark:text-surface-300">{{ field.label }}</label>
          <div class="flex items-center gap-1.5">
            <input
              v-model.number="measDisplay[field.key]"
              type="number"
              step="0.1"
              min="0"
              placeholder="—"
              class="w-20 text-right bg-surface-50 dark:bg-surface-700 rounded-lg px-3 py-2 border border-surface-200 dark:border-surface-600 text-sm text-surface-900 dark:text-white focus:outline-none focus:border-brand-500"
            />
            <span class="text-xs text-surface-400 w-5">{{ measUnit }}</span>
          </div>
        </div>
      </div>

      <div class="flex gap-3">
        <button class="flex-1 bg-surface-100 dark:bg-surface-700 text-surface-700 dark:text-surface-300 font-semibold py-3.5 rounded-xl hover:bg-surface-200 dark:hover:bg-surface-600 transition-colors" @click="step--">← Back</button>
        <button class="flex-1 bg-brand-600 text-white font-semibold py-3.5 rounded-xl hover:bg-brand-700 transition-colors" @click="step++">Next: Photos →</button>
      </div>
    </div>

    <!-- Step 2: Photos -->
    <div v-if="step === 2" class="px-5 pt-6 pb-32 flex-1 fade-in flex flex-col gap-5">
      <div>
        <h2 class="text-xl font-semibold mb-1">Progress Photos</h2>
        <p class="text-surface-500 dark:text-surface-400 text-sm">Take or upload front, side, and back photos</p>
      </div>

      <div class="grid grid-cols-3 gap-3">
        <div v-for="photo in photoFields" :key="photo.key" class="flex flex-col items-center gap-2">
          <div class="w-full" style="aspect-ratio: 3/4">
            <img
              v-if="photoPreviews[photo.key]"
              :src="photoPreviews[photo.key]"
              class="w-full h-full object-cover rounded-xl"
            />
            <label
              v-else
              class="w-full h-full bg-surface-100 dark:bg-surface-800 rounded-xl border-2 border-dashed border-surface-300 dark:border-surface-600 flex flex-col items-center justify-center cursor-pointer hover:border-brand-400 hover:bg-brand-50 dark:hover:bg-brand-900/20 transition-colors"
            >
              <svg class="w-8 h-8 text-surface-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/><circle cx="12" cy="13" r="3" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/></svg>
              <span class="text-xs text-surface-400 mt-1">Tap</span>
              <input type="file" accept="image/*" capture="environment" class="hidden" @change="handlePhoto($event, photo.key)" />
            </label>
          </div>
          <button
            v-if="photoPreviews[photo.key]"
            class="text-xs text-red-400 hover:text-red-300"
            @click="removePhoto(photo.key)"
          >Remove</button>
          <span v-else class="text-xs font-medium text-surface-600 dark:text-surface-400">{{ photo.label }}</span>
        </div>
      </div>

      <div class="bg-surface-50 dark:bg-surface-800 rounded-xl p-4 border border-surface-200 dark:border-surface-700">
        <div class="flex items-start gap-3">
          <svg class="w-5 h-5 text-surface-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          <p class="text-xs text-surface-500 dark:text-surface-400 leading-relaxed">Photos are stored privately on your device only. They won't appear in your gallery or sync to any cloud service.</p>
        </div>
      </div>

      <p v-if="error" class="text-red-400 text-sm">{{ error }}</p>
      <div class="flex gap-3">
        <button class="flex-1 bg-surface-100 dark:bg-surface-700 text-surface-700 dark:text-surface-300 font-semibold py-3.5 rounded-xl hover:bg-surface-200 dark:hover:bg-surface-600 transition-colors" @click="step--">← Back</button>
        <button
          class="flex-1 font-semibold py-3.5 rounded-xl transition-colors"
          :class="saving ? 'bg-surface-700 text-surface-400' : 'bg-brand-600 text-white hover:bg-brand-700'"
          :disabled="saving"
          @click="save"
        >{{ saving ? 'Saving…' : 'Save Check-in ✓' }}</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue';
import { db } from '../lib/db';

const CM_TO_IN = 0.393701;
const IN_TO_CM = 2.54;
const KG_TO_LBS = 2.20462;
const LBS_TO_KG = 0.453592;

const steps = ['Weight', 'Measure', 'Photos'];
const step = ref(0);
const saving = ref(false);
const error = ref('');

const weightUnit = ref<'kg' | 'lbs'>('kg');
const measUnit = ref<'cm' | 'in'>('cm');

const today = new Date().toISOString().slice(0, 10);

const form = reactive({
  date: today,
  weightKg: null as number | null,
  measurements: {
    neck: null as number | null,
    chest: null as number | null,
    leftBicep: null as number | null,
    rightBicep: null as number | null,
    waist: null as number | null,
    hips: null as number | null,
    leftThigh: null as number | null,
    rightThigh: null as number | null,
    leftCalf: null as number | null,
    rightCalf: null as number | null,
  },
  photos: {
    front: null as Blob | null,
    side: null as Blob | null,
    back: null as Blob | null,
  },
});

const weightDisplay = computed({
  get() {
    if (form.weightKg === null) return null;
    return weightUnit.value === 'kg'
      ? form.weightKg
      : Math.round(form.weightKg * KG_TO_LBS * 10) / 10;
  },
  set(v: number | null) {
    if (v === null || isNaN(v as number)) { form.weightKg = null; return; }
    form.weightKg = weightUnit.value === 'kg' ? v : Math.round(v * LBS_TO_KG * 10) / 10;
  },
});

function switchWeightUnit(u: string) {
  weightUnit.value = u as 'kg' | 'lbs';
}

const measDisplay = computed(() => {
  const result: Record<string, number | null> = {};
  for (const key of Object.keys(form.measurements) as Array<keyof typeof form.measurements>) {
    const cm = form.measurements[key];
    result[key] = cm === null ? null
      : measUnit.value === 'cm' ? cm
      : Math.round(cm * CM_TO_IN * 10) / 10;
  }
  return new Proxy(result, {
    set(target, key: string, val) {
      target[key] = val;
      const num = val === null || val === '' || isNaN(Number(val)) ? null : Number(val);
      (form.measurements as Record<string, number | null>)[key] =
        num === null ? null
        : measUnit.value === 'cm' ? num
        : Math.round(num * IN_TO_CM * 10) / 10;
      return true;
    },
  });
});

function switchMeasUnit(u: string) {
  measUnit.value = u as 'cm' | 'in';
}

const measurementFields = [
  { key: 'neck', label: 'Neck' },
  { key: 'chest', label: 'Chest' },
  { key: 'leftBicep', label: 'Left Bicep' },
  { key: 'rightBicep', label: 'Right Bicep' },
  { key: 'waist', label: 'Waist' },
  { key: 'hips', label: 'Hips' },
  { key: 'leftThigh', label: 'Left Thigh' },
  { key: 'rightThigh', label: 'Right Thigh' },
  { key: 'leftCalf', label: 'Left Calf' },
  { key: 'rightCalf', label: 'Right Calf' },
];

const photoFields = [
  { key: 'front', label: 'Front' },
  { key: 'side', label: 'Side' },
  { key: 'back', label: 'Back' },
];

const photoPreviews = reactive<Record<string, string>>({});

function handlePhoto(event: Event, key: string) {
  const file = (event.target as HTMLInputElement).files?.[0];
  if (!file) return;
  (form.photos as Record<string, Blob | null>)[key] = file;
  photoPreviews[key] = URL.createObjectURL(file);
}

function removePhoto(key: string) {
  (form.photos as Record<string, Blob | null>)[key] = null;
  if (photoPreviews[key]) {
    URL.revokeObjectURL(photoPreviews[key]);
    delete photoPreviews[key];
  }
}

function next() {
  error.value = '';
  if (!form.weightKg) { error.value = 'Enter weight to continue.'; return; }
  step.value++;
}

async function save() {
  if (saving.value) return;
  error.value = '';
  if (!form.weightKg) { error.value = 'Weight required.'; return; }

  saving.value = true;
  try {
    const measurements: Record<string, number> = {};
    for (const f of measurementFields) {
      measurements[f.key] = (form.measurements as Record<string, number | null>)[f.key] ?? 0;
    }
    await db.checkIns.add({
      date: form.date,
      weight: form.weightKg,
      measurements: measurements as any,
      photos: {
        front: form.photos.front ?? undefined,
        side: form.photos.side ?? undefined,
        back: form.photos.back ?? undefined,
      },
      createdAt: Date.now(),
    });
    window.location.href = '/';
  } catch (e) {
    error.value = 'Save failed. Try again.';
    console.error(e);
  } finally {
    saving.value = false;
  }
}
</script>
