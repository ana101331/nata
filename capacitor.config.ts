import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'id.ac.kampus.tugaskuliah.24010056', // ganti dengan NIM Anda
  appName: 'Tugas Kuliah',
  webDir: 'dist',
  server: {
    cleartext: true, // tetap diaktifkan untuk HTTP lokal
  },
  android: {
    allowMixedContent: true, // tetap diaktifkan untuk HTTP lokal
  },
};

export default config;