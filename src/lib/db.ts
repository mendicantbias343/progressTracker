import Dexie, { type Table } from 'dexie';

export interface CheckIn {
  id?: number;
  date: string; // ISO date YYYY-MM-DD
  weight: number; // kg
  measurements: {
    neck: number;
    chest: number;
    leftBicep: number;
    rightBicep: number;
    waist: number;
    hips: number;
    leftThigh: number;
    rightThigh: number;
    leftCalf: number;
    rightCalf: number;
  };
  photos: {
    front?: Blob;
    side?: Blob;
    back?: Blob;
  };
  createdAt: number; // timestamp
}

class ProgressDB extends Dexie {
  checkIns!: Table<CheckIn>;

  constructor() {
    super('progressTracker');
    this.version(1).stores({
      checkIns: '++id, date, createdAt',
    });
  }
}

export const db = new ProgressDB();
