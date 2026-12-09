<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>Tugas Kuliah</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="keluar">
            <ion-icon slot="icon-only" :icon="logOutOutline"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <ion-refresher slot="fixed" @ionRefresh="segarkan($event)">
        <ion-refresher-content></ion-refresher-content>
      </ion-refresher>

      <!-- Banner mode offline -->
      <div v-if="!online || dariCache" class="banner-offline">
        <ion-icon :icon="cloudOfflineOutline"></ion-icon>
        <span v-if="!online">Anda sedang offline. Menampilkan data tersimpan.</span>
        <span v-else>Server tidak terjangkau. Menampilkan data tersimpan.</span>
      </div>

      <!-- Kartu ringkasan -->
      <ion-card>
        <ion-card-header>
          <ion-card-subtitle>Halo, {{ namaUser }}</ion-card-subtitle>
          <ion-card-title>{{ jumlahBelum }} tugas belum selesai</ion-card-title>
        </ion-card-header>
        <ion-card-content>
          Total tugas: {{ tugas.length }} &bull; Berjalan di: <b>{{ platform }}</b>
        </ion-card-content>
      </ion-card>

      <!-- Form tambah tugas -->
      <ion-item>
        <ion-input
          v-model="judulBaru"
          label="Tugas baru"
          label-placement="floating"
          placeholder="Contoh: Laporan Praktikum"
          :disabled="!bisaUbah"
          @keyup.enter="tambahTugas"
        ></ion-input>
        <ion-button slot="end" :disabled="menyimpan || !bisaUbah" @click="tambahTugas"> Tambah </ion-button>
      </ion-item>

      <!-- Filter tampilan -->
      <ion-segment v-model="filter" class="ion-margin-top">
        <ion-segment-button value="semua">
          <ion-label>Semua</ion-label>
        </ion-segment-button>
        <ion-segment-button value="belum">
          <ion-label>Belum</ion-label>
        </ion-segment-button>
        <ion-segment-button value="selesai">
          <ion-label>Selesai</ion-label>
        </ion-segment-button>
      </ion-segment>

      <div v-if="loading" class="tengah">
        <ion-spinner name="crescent"></ion-spinner>
        <p>Memuat data...</p>
      </div>

      <div v-else-if="errorMuat" class="tengah">
        <p>{{ errorMuat }}</p>
        <ion-button fill="outline" @click="muatData()">Coba Lagi</ion-button>
      </div>

      <ion-list v-else>
        <ion-item-sliding v-for="t in tugasTampil" :key="t.id">
          <ion-item>
            <ion-button slot="start" fill="clear" :disabled="!bisaUbah" @click="toggleSelesai(t)">
              <ion-icon slot="icon-only" :icon="t.selesai ? checkmarkCircle : ellipseOutline"></ion-icon>
            </ion-button>
            <ion-label>
              <h3 :class="{ selesai: t.selesai }">{{ t.judul }}</h3>
              <p v-if="t.deadline" :class="{ 'deadline-mendesak': mendesak(t) }">
                <ion-icon :icon="timeOutline"></ion-icon>
                {{ formatDeadline(t.deadline) }}
              </p>
            </ion-label>
            <ion-icon v-if="t.fotos?.length" :icon="imageOutline" color="medium"></ion-icon>
            <ion-button slot="end" fill="clear" :router-link="`/tugas/${t.id}`">
              <ion-icon slot="icon-only" :icon="chevronForward"></ion-icon>
            </ion-button>
          </ion-item>
          <ion-item-options side="end">
            <ion-item-option color="danger" :disabled="!bisaUbah" @click="hapusTugas(t)">
              <ion-icon slot="icon-only" :icon="trash"></ion-icon>
            </ion-item-option>
          </ion-item-options>
        </ion-item-sliding>
      </ion-list>

      <p v-if="!loading && !errorMuat && tugasTampil.length === 0" class="kosong">Belum ada tugas di sini.</p>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonContent,
  IonRefresher,
  IonRefresherContent,
  IonCard,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonCardContent,
  IonItem,
  IonInput,
  IonButton,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonList,
  IonItemSliding,
  IonItemOptions,
  IonItemOption,
  IonIcon,
  IonSpinner,
  alertController,
  onIonViewWillEnter,
  useIonRouter,
} from '@ionic/vue';
import type { RefresherCustomEvent } from '@ionic/vue';
import {
  trash,
  checkmarkCircle,
  ellipseOutline,
  logOutOutline,
  cloudOfflineOutline,
  chevronForward,
  imageOutline,
  timeOutline,
} from 'ionicons/icons';
import { Capacitor } from '@capacitor/core';
import type { PluginListenerHandle } from '@capacitor/core';
import { Network } from '@capacitor/network';
import * as tugasApi from '../services/tugasService';
import { pesanError } from '../services/api';
import { ambilSesi } from '../services/sesi';
import { logout } from '../services/authService';
import { tampilkanToast } from '../utils/toast';
import type { Tugas } from '../types/tugas';

// 1. State
const tugas = ref<Tugas[]>([]);
const judulBaru = ref('');
const filter = ref('semua');
const loading = ref(false);
const menyimpan = ref(false);
const errorMuat = ref('');
const platform = Capacitor.getPlatform();
const namaUser = ref('');
const online = ref(true); // status jaringan perangkat
const dariCache = ref(false); // data yang tampil berasal dari cache?
const ionRouter = useIonRouter();

// 2. Data turunan
const jumlahBelum = computed(() => tugas.value.filter((t) => !t.selesai).length);
const tugasTampil = computed(() => {
  if (filter.value === 'belum') return tugas.value.filter((t) => !t.selesai);
  if (filter.value === 'selesai') return tugas.value.filter((t) => t.selesai);
  return tugas.value;
});
// Tambah/ubah/hapus hanya boleh saat online dan server terjangkau
const bisaUbah = computed(() => online.value && !dariCache.value);

// 3. Setiap data berubah, perbarui cache di Preferences
watch(tugas, (nilai) => tugasApi.simpanCache(nilai), { deep: true });

// 4. GET dengan fallback cache
async function muatData(tampilkanLoading = true) {
  if (tampilkanLoading) loading.value = true;
  errorMuat.value = '';
  try {
    const hasil = await tugasApi.ambilSemua();
    tugas.value = hasil.data;
    dariCache.value = hasil.dariCache;
  } catch (err) {
    errorMuat.value = pesanError(err);
  } finally {
    loading.value = false;
  }
}

onIonViewWillEnter(async () => {
  const sesi = await ambilSesi();
  namaUser.value = sesi?.user.nama ?? '';
  muatData();
});

async function segarkan(ev: RefresherCustomEvent) {
  await muatData(false);
  ev.target.complete();
}

// 5. Pantau status jaringan (plugin @capacitor/network)
let listenerJaringan: PluginListenerHandle | null = null;

onMounted(async () => {
  const status = await Network.getStatus();
  online.value = status.connected;

  listenerJaringan = await Network.addListener('networkStatusChange', (s) => {
    online.value = s.connected;
    if (s.connected) {
      tampilkanToast('Kembali online. Menyinkronkan data...', 'success');
      muatData(false);
    } else {
      tampilkanToast('Koneksi terputus. Beralih ke mode offline.', 'warning');
    }
  });
});

onUnmounted(() => {
  listenerJaringan?.remove();
});

// 6. Aksi CRUD (sama seperti pertemuan 10)
async function tambahTugas() {
  const judul = judulBaru.value.trim();
  if (judul === '') {
    await tampilkanToast('Judul tugas tidak boleh kosong.', 'warning');
    return;
  }
  menyimpan.value = true;
  try {
    const baru = await tugasApi.tambah({ judul, selesai: false });
    tugas.value.unshift(baru);
    judulBaru.value = '';
    await tampilkanToast('Tugas berhasil ditambahkan.', 'success');
  } catch (err) {
    await tampilkanToast(pesanError(err), 'danger');
  } finally {
    menyimpan.value = false;
  }
}

async function toggleSelesai(t: Tugas) {
  try {
    const hasil = await tugasApi.ubah({ ...t, selesai: !t.selesai });
    const i = tugas.value.findIndex((x) => x.id === t.id);
    if (i !== -1) tugas.value[i] = hasil;
  } catch (err) {
    await tampilkanToast(pesanError(err), 'danger');
  }
}

async function hapusTugas(t: Tugas) {
  const alert = await alertController.create({
    header: 'Hapus tugas?',
    message: `"${t.judul}" akan dihapus dari server.`,
    buttons: [
      { text: 'Batal', role: 'cancel' },
      { text: 'Hapus', role: 'destructive' },
    ],
  });
  await alert.present();
  const { role } = await alert.onDidDismiss();
  if (role !== 'destructive') return;

  try {
    await tugasApi.hapus(t.id);
    tugas.value = tugas.value.filter((x) => x.id !== t.id);
    await tampilkanToast('Tugas dihapus.', 'medium');
  } catch (err) {
    await tampilkanToast(pesanError(err), 'danger');
  }
}

// 7. Logout: hapus sesi + cache, lalu kembali ke halaman login
async function keluar() {
  const alert = await alertController.create({
    header: 'Keluar?',
    message: 'Sesi login dan data tersimpan di perangkat akan dihapus.',
    buttons: [
      { text: 'Batal', role: 'cancel' },
      { text: 'Keluar', role: 'confirm' },
    ],
  });
  await alert.present();
  const { role } = await alert.onDidDismiss();
  if (role !== 'confirm') return;

  await logout();
  ionRouter.navigate('/login', 'root', 'replace');
}

// P14 Latihan 1: format deadline untuk daftar
function formatDeadline(nilai: string) {
  return new Date(nilai).toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

// true jika deadline kurang dari 24 jam lagi (atau sudah lewat) dan tugas belum selesai
function mendesak(t: { deadline?: string; selesai: boolean }): boolean {
  if (!t.deadline || t.selesai) return false;
  const sisa = new Date(t.deadline).getTime() - Date.now();
  return sisa < 24 * 60 * 60 * 1000;
}
</script>

<style scoped>
.selesai {
  text-decoration: line-through;
  color: var(--ion-color-medium);
}
.deadline-mendesak {
  color: var(--ion-color-danger) !important;
  font-weight: 600;
}
.kosong,
.tengah {
  text-align: center;
  color: var(--ion-color-medium);
  margin-top: 24px;
}
.banner-offline {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  margin-bottom: 8px;
  border-radius: 8px;
  background: var(--ion-color-warning-tint);
  color: var(--ion-color-warning-contrast);
  font-size: 14px;
}
</style>
