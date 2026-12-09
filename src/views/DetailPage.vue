<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start">
          <ion-back-button default-href="/home"></ion-back-button>
        </ion-buttons>
        <ion-title>Detail Tugas</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <div v-if="loading" class="tengah">
        <ion-spinner name="crescent"></ion-spinner>
      </div>

      <template v-else-if="tugas">
        <h2 class="judul">{{ tugas.judul }}</h2>
        <ion-badge :color="tugas.selesai ? 'success' : 'warning'">
          {{ tugas.selesai ? 'Selesai' : 'Belum selesai' }}
        </ion-badge>

        <!-- ===== FOTO (Pertemuan 13 + latihan) ===== -->
        <ion-card>
          <ion-card-header>
            <ion-card-subtitle>Foto Bukti / Catatan</ion-card-subtitle>
          </ion-card-header>

          <div v-if="daftarFoto.length" class="grid-foto">
            <div v-for="(f, i) in daftarFoto" :key="i" class="item-foto">
              <img :src="f" alt="Foto tugas" @click="indeksPenuh = i" />
              <ion-button
                class="tombol-hapus"
                size="small"
                color="danger"
                :disabled="menyimpan"
                @click.stop="hapusFoto(i)"
              >
                <ion-icon slot="icon-only" :icon="trash"></ion-icon>
              </ion-button>
            </div>
          </div>

          <ion-card-content>
            <p v-if="!daftarFoto.length">Belum ada foto. Ambil foto papan tulis, catatan, atau bukti tugas.</p>
            <ion-note v-else> {{ daftarFoto.length }} foto, total {{ ukuranFotoKb }} KB </ion-note>

            <ion-button expand="block" :disabled="menyimpan" @click="pilihSumberFoto">
              <ion-icon slot="start" :icon="add"></ion-icon>
              Tambah Foto
            </ion-button>
          </ion-card-content>
        </ion-card>

        <!-- ===== LOKASI (Pertemuan 14) ===== -->
        <ion-card>
          <ion-card-header>
            <ion-card-subtitle>Lokasi Pengerjaan</ion-card-subtitle>
          </ion-card-header>
          <ion-card-content>
            <div v-if="tugas.lokasi">
              <p>Lat: {{ tugas.lokasi.lat.toFixed(6) }}, Lng: {{ tugas.lokasi.lng.toFixed(6) }}</p>
              <p>Akurasi &plusmn; {{ Math.round(tugas.lokasi.akurasi) }} meter</p>
              <ion-button fill="clear" size="small" @click="bukaPeta"> Buka di Google Maps </ion-button>
              <ion-button fill="clear" size="small" :disabled="menghitungJarak" @click="cekJarak">
                <ion-icon slot="start" :icon="navigate"></ion-icon>
                {{ menghitungJarak ? 'Menghitung...' : 'Hitung Jarak dari Sini' }}
              </ion-button>
              <p v-if="jarakMeter !== null" class="info">Jarak dari posisi Anda: {{ formatJarak(jarakMeter) }}</p>
            </div>
            <p v-else>Lokasi belum ditandai.</p>
            <ion-button expand="block" :disabled="mencariLokasi || menyimpan" @click="tandaiLokasi">
              <ion-icon slot="start" :icon="locate"></ion-icon>
              {{ mencariLokasi ? 'Mencari lokasi...' : 'Tandai Lokasi Saat Ini' }}
            </ion-button>
          </ion-card-content>
        </ion-card>

        <!-- ===== PANTAU POSISI LIVE (P14 Latihan 5) ===== -->
        <ion-card>
          <ion-card-header>
            <ion-card-subtitle>Pantau Posisi Langsung</ion-card-subtitle>
          </ion-card-header>
          <ion-card-content>
            <div v-if="posisiLive">
              <p>Lat: {{ posisiLive.lat.toFixed(6) }}, Lng: {{ posisiLive.lng.toFixed(6) }}</p>
              <p>Akurasi &plusmn; {{ Math.round(posisiLive.akurasi) }} meter</p>
              <p class="info">Diperbarui: {{ posisiLive.waktu }} ({{ jumlahUpdate }}x)</p>
            </div>
            <p v-else>{{ memantau ? 'Menunggu sinyal GPS...' : 'Pemantauan belum dimulai.' }}</p>

            <ion-button v-if="!memantau" expand="block" fill="outline" @click="mulaiPantau">
              <ion-icon slot="start" :icon="pulse"></ion-icon>
              Mulai Pantau
            </ion-button>
            <ion-button v-else expand="block" fill="outline" color="danger" @click="hentikanPantau">
              <ion-icon slot="start" :icon="stop"></ion-icon>
              Hentikan Pantau
            </ion-button>
          </ion-card-content>
        </ion-card>

        <!-- ===== DEADLINE & PENGINGAT (Pertemuan 14) ===== -->
        <ion-card>
          <ion-card-header>
            <ion-card-subtitle>Deadline &amp; Pengingat</ion-card-subtitle>
          </ion-card-header>
          <ion-card-content>
            <ion-item lines="none">
              <ion-input
                v-model="deadlineInput"
                type="datetime-local"
                label="Deadline"
                label-placement="stacked"
              ></ion-input>
            </ion-item>
            <ion-item lines="none">
              <ion-select v-model="ingatMenit" label="Ingatkan" label-placement="stacked" interface="action-sheet">
                <ion-select-option v-for="p in pilihanIngat" :key="p.nilai" :value="p.nilai">
                  {{ p.label }}
                </ion-select-option>
              </ion-select>
            </ion-item>
            <p v-if="tugas.deadline" class="info">
              Pengingat aktif: {{ labelIngat(tugas.ingatMenit ?? 60) }} (deadline {{ formatTanggal(tugas.deadline) }})
            </p>
            <ion-button expand="block" :disabled="menyimpan" @click="aturPengingat">
              <ion-icon slot="start" :icon="notifications"></ion-icon>
              Simpan &amp; Ingatkan
            </ion-button>
            <ion-button expand="block" fill="outline" @click="tesNotifikasi"> Tes Notifikasi (10 detik) </ion-button>
            <ion-button v-if="tugas.deadline" expand="block" fill="clear" color="medium" @click="batalPengingat">
              Batalkan Pengingat
            </ion-button>
          </ion-card-content>
        </ion-card>

        <!-- ===== PENGINGAT AKTIF (P14 Latihan 4) ===== -->
        <ion-card>
          <ion-card-header>
            <ion-card-subtitle>Pengingat Aktif ({{ daftarPengingat.length }})</ion-card-subtitle>
          </ion-card-header>
          <ion-card-content>
            <p v-if="!daftarPengingat.length">Tidak ada pengingat yang menunggu.</p>
            <ion-list v-else lines="full">
              <ion-item v-for="p in daftarPengingat" :key="p.id">
                <ion-label>
                  <h3>{{ p.title }}</h3>
                  <p>{{ p.waktu }}</p>
                </ion-label>
              </ion-item>
            </ion-list>
            <ion-button fill="clear" size="small" @click="muatPengingat">Segarkan</ion-button>
          </ion-card-content>
        </ion-card>
      </template>

      <p v-else class="tengah">Tugas tidak ditemukan.</p>

      <!-- Modal foto penuh -->
      <ion-modal :is-open="indeksPenuh !== null" @didDismiss="indeksPenuh = null">
        <ion-header>
          <ion-toolbar color="dark">
            <ion-title>Foto {{ (indeksPenuh ?? 0) + 1 }} / {{ daftarFoto.length }}</ion-title>
            <ion-buttons slot="end">
              <ion-button @click="indeksPenuh = null">
                <ion-icon slot="icon-only" :icon="close"></ion-icon>
              </ion-button>
            </ion-buttons>
          </ion-toolbar>
        </ion-header>
        <ion-content color="dark">
          <div class="modal-foto">
            <img v-if="fotoModal" :src="fotoModal" alt="Foto penuh" />
          </div>
        </ion-content>
      </ion-modal>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, onBeforeUnmount } from 'vue';
import { useRoute } from 'vue-router';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonBackButton,
  IonContent,
  IonSpinner,
  IonBadge,
  IonCard,
  IonCardHeader,
  IonCardSubtitle,
  IonCardContent,
  IonButton,
  IonIcon,
  IonItem,
  IonInput,
  IonModal,
  IonNote,
  IonSelect,
  IonSelectOption,
  IonList,
  IonLabel,
  actionSheetController,
  onIonViewWillEnter,
  onIonViewWillLeave,
} from '@ionic/vue';
import { camera, images, close, trash, add, locate, notifications, navigate, pulse, stop } from 'ionicons/icons';
import { Capacitor } from '@capacitor/core';
import { Camera, MediaTypeSelection } from '@capacitor/camera';
import { Geolocation } from '@capacitor/geolocation';
import { LocalNotifications } from '@capacitor/local-notifications';
import * as tugasApi from '../services/tugasService';
import { pesanError } from '../services/api';
import { tampilkanToast } from '../utils/toast';
import { kompresGambar } from '../utils/gambar';
import { hitungJarak } from '../utils/jarak';
import type { Tugas } from '../types/tugas';

const route = useRoute();
const tugas = ref<Tugas | null>(null);
const loading = ref(true);
const menyimpan = ref(false);
const mencariLokasi = ref(false);
const deadlineInput = ref('');
const jarakMeter = ref<number | null>(null);
const menghitungJarak = ref(false);
const indeksPenuh = ref<number | null>(null);

// P14 Latihan 4: daftar pengingat yang masih aktif
interface Pengingat {
  id: number;
  title: string;
  waktu: string;
}
const daftarPengingat = ref<Pengingat[]>([]);

// P14 Latihan 5: pantau posisi langsung
interface PosisiLive {
  lat: number;
  lng: number;
  akurasi: number;
  waktu: string;
}
const memantau = ref(false);
const posisiLive = ref<PosisiLive | null>(null);
const jumlahUpdate = ref(0);
let watchId: string | null = null;

// P14 Latihan 3: pilihan waktu pengingat
const ingatMenit = ref(60);
const pilihanIngat = [
  { nilai: 10, label: '10 menit sebelumnya' },
  { nilai: 60, label: '1 jam sebelumnya' },
  { nilai: 1440, label: '1 hari sebelumnya' },
];
function labelIngat(menit: number): string {
  return pilihanIngat.find((p) => p.nilai === menit)?.label ?? `${menit} menit sebelumnya`;
}

const daftarFoto = computed<string[]>(() => tugas.value?.fotos ?? []);
const fotoModal = computed(() => (indeksPenuh.value === null ? '' : (daftarFoto.value[indeksPenuh.value] ?? '')));
const ukuranFotoKb = computed(() => {
  const totalByte = daftarFoto.value.reduce((jml, f) => jml + f.length * 0.75, 0);
  return Math.round(totalByte / 1024);
});

// 1. Ambil data tugas (+ migrasi foto lama ke fotos)
async function muat() {
  loading.value = true;
  try {
    const data = await tugasApi.ambilSatu(Number(route.params.id));
    const lama = data as Tugas & { foto?: string };
    if (lama.foto) {
      lama.fotos = [...(lama.fotos ?? []), lama.foto];
      delete lama.foto;
    }
    tugas.value = lama;
    deadlineInput.value = lama.deadline ?? '';
    ingatMenit.value = lama.ingatMenit ?? 60;
    await muatPengingat();
  } catch (err) {
    tugas.value = null;
    await tampilkanToast(pesanError(err), 'danger');
  } finally {
    loading.value = false;
  }
}
onIonViewWillEnter(muat);

// 2. Simpan perubahan sebagian
async function simpan(perubahan: Partial<Tugas>, pesanSukses: string) {
  if (!tugas.value) return;
  menyimpan.value = true;
  try {
    tugas.value = await tugasApi.ubah({ ...tugas.value, ...perubahan });
    await tampilkanToast(pesanSukses, 'success');
  } catch (err) {
    await tampilkanToast(pesanError(err), 'danger');
  } finally {
    menyimpan.value = false;
  }
}

// 3. Izin kamera
async function izinKamera(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return true;

  let status = await Camera.checkPermissions();
  if (status.camera !== 'granted') {
    status = await Camera.requestPermissions({ permissions: ['camera'] });
  }
  if (status.camera === 'granted') return true;

  await tampilkanToast('Izin kamera ditolak. Aktifkan lewat Pengaturan > Aplikasi > Tugas Kuliah > Izin.', 'warning');
  return false;
}

// 4. Proses foto (banyak sekaligus)
async function prosesFoto(daftarPath: (string | undefined)[]) {
  const valid = daftarPath.filter((p): p is string => !!p);
  if (valid.length === 0) return;
  const baru = await Promise.all(valid.map((p) => kompresGambar(p)));
  await simpan({ fotos: [...daftarFoto.value, ...baru] }, `${baru.length} foto ditambahkan.`);
}

function dibatalkan(err: unknown): boolean {
  const pesan = err instanceof Error ? err.message : String(err);
  return pesan.toLowerCase().includes('cancel');
}

// 5. Kamera (dengan crop)
async function ambilDariKamera() {
  if (!(await izinKamera())) return;
  try {
    const hasil = await Camera.takePhoto({
      quality: 80,
      correctOrientation: true,
      editable: 'in-app',
    });
    await prosesFoto([hasil.webPath]);
  } catch (err) {
    if (dibatalkan(err)) return;
    await tampilkanToast('Gagal mengambil foto: ' + pesanError(err), 'danger');
  }
}

// 6. Galeri (boleh banyak)
async function ambilDariGaleri() {
  try {
    const hasil = await Camera.chooseFromGallery({
      mediaType: MediaTypeSelection.Photo,
      allowMultipleSelection: true,
      quality: 80,
    });
    await prosesFoto(hasil.results.map((r) => r.webPath));
  } catch (err) {
    if (dibatalkan(err)) return;
    await tampilkanToast('Gagal memilih foto: ' + pesanError(err), 'danger');
  }
}

// 7. Action sheet Kamera / Galeri
async function pilihSumberFoto() {
  const sheet = await actionSheetController.create({
    header: 'Tambah Foto',
    buttons: [
      {
        text: 'Kamera',
        icon: camera,
        handler: () => {
          ambilDariKamera();
        },
      },
      {
        text: 'Galeri',
        icon: images,
        handler: () => {
          ambilDariGaleri();
        },
      },
      { text: 'Batal', icon: close, role: 'cancel' },
    ],
  });
  await sheet.present();
}

async function hapusFoto(index: number) {
  indeksPenuh.value = null;
  const sisa = daftarFoto.value.filter((_, i) => i !== index);
  await simpan({ fotos: sisa }, 'Foto dihapus.');
}

/* ================= PERTEMUAN 14: GEOLOCATION ================= */

async function izinLokasi(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return true;
  let izin = await Geolocation.checkPermissions();
  if (izin.location !== 'granted') {
    izin = await Geolocation.requestPermissions({ permissions: ['location'] });
  }
  if (izin.location !== 'granted') {
    await tampilkanToast('Izin lokasi ditolak.', 'warning');
    return false;
  }
  return true;
}

async function tandaiLokasi() {
  mencariLokasi.value = true;
  try {
    if (!(await izinLokasi())) return;

    const posisi = await Geolocation.getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0,
    });

    jarakMeter.value = null;
    await simpan(
      {
        lokasi: {
          lat: posisi.coords.latitude,
          lng: posisi.coords.longitude,
          akurasi: posisi.coords.accuracy,
        },
      },
      'Lokasi tersimpan.',
    );
  } catch (err) {
    await tampilkanToast('Gagal membaca lokasi: ' + pesanError(err) + ' Pastikan GPS/Lokasi aktif.', 'danger');
  } finally {
    mencariLokasi.value = false;
  }
}

function bukaPeta() {
  if (!tugas.value?.lokasi) return;
  const { lat, lng } = tugas.value.lokasi;
  window.open(`https://www.google.com/maps?q=${lat},${lng}`, '_blank');
}

// Latihan 2: jarak ke lokasi tugas
async function cekJarak() {
  if (!tugas.value?.lokasi) return;
  menghitungJarak.value = true;
  try {
    if (!(await izinLokasi())) return;

    const posisi = await Geolocation.getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0,
    });

    jarakMeter.value = hitungJarak(
      posisi.coords.latitude,
      posisi.coords.longitude,
      tugas.value.lokasi.lat,
      tugas.value.lokasi.lng,
    );
  } catch (err) {
    await tampilkanToast('Gagal menghitung jarak: ' + pesanError(err), 'danger');
  } finally {
    menghitungJarak.value = false;
  }
}

function formatJarak(m: number): string {
  return m < 1000 ? `${Math.round(m)} meter` : `${(m / 1000).toFixed(2)} km`;
}

// Latihan 5: pantau posisi terus-menerus
async function mulaiPantau() {
  if (memantau.value) return;
  if (!(await izinLokasi())) return;

  try {
    jumlahUpdate.value = 0;
    posisiLive.value = null;
    memantau.value = true;

    watchId = await Geolocation.watchPosition(
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
      (pos, err) => {
        if (err) {
          tampilkanToast('Gagal memantau lokasi: ' + pesanError(err), 'danger');
          return;
        }
        if (!pos) return;

        posisiLive.value = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          akurasi: pos.coords.accuracy,
          waktu: new Date().toLocaleTimeString('id-ID'),
        };
        jumlahUpdate.value++;

        // jika lokasi tugas sudah ditandai, jarak ikut diperbarui
        if (tugas.value?.lokasi) {
          jarakMeter.value = hitungJarak(
            pos.coords.latitude,
            pos.coords.longitude,
            tugas.value.lokasi.lat,
            tugas.value.lokasi.lng,
          );
        }
      },
    );
  } catch (err) {
    memantau.value = false;
    await tampilkanToast('Gagal memulai pemantauan: ' + pesanError(err), 'danger');
  }
}

async function hentikanPantau() {
  if (watchId !== null) {
    const id = watchId;
    watchId = null;
    try {
      await Geolocation.clearWatch({ id });
    } catch {
      // abaikan: watch sudah berhenti
    }
  }
  memantau.value = false;
}

// Hentikan saat meninggalkan halaman (Ionic menyimpan halaman di stack) dan saat dibongkar
onIonViewWillLeave(hentikanPantau);
onBeforeUnmount(hentikanPantau);

/* ============== PERTEMUAN 14: LOCAL NOTIFICATIONS ============== */

function formatTanggal(nilai: string) {
  return new Date(nilai).toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

async function izinNotifikasi(): Promise<boolean> {
  let izin = await LocalNotifications.checkPermissions();
  if (izin.display !== 'granted') {
    izin = await LocalNotifications.requestPermissions();
  }
  if (izin.display !== 'granted') {
    await tampilkanToast('Izin notifikasi ditolak.', 'warning');
    return false;
  }
  return true;
}

async function jadwalkan(id: number, waktu: Date, judul: string, isi: string) {
  await LocalNotifications.schedule({
    notifications: [
      {
        id,
        title: judul,
        body: isi,
        schedule: { at: waktu, allowWhileIdle: true },
        extra: { tugasId: tugas.value?.id },
      },
    ],
  });
}

// Latihan 4: daftar pengingat yang masih menunggu
async function muatPengingat() {
  try {
    const { notifications } = await LocalNotifications.getPending();
    daftarPengingat.value = notifications
      .map((n) => ({
        id: n.id,
        title: n.title ?? '',
        waktu: n.schedule?.at ? formatTanggal(String(n.schedule.at)) : '-',
      }))
      .sort((a, b) => a.id - b.id);
  } catch {
    daftarPengingat.value = []; // misalnya saat dijalankan di browser
  }
}

async function aturPengingat() {
  if (!tugas.value) return;
  if (!deadlineInput.value) {
    await tampilkanToast('Isi tanggal dan jam deadline terlebih dahulu.', 'warning');
    return;
  }

  const deadline = new Date(deadlineInput.value);
  if (deadline.getTime() <= Date.now()) {
    await tampilkanToast('Deadline harus di masa depan.', 'warning');
    return;
  }

  let waktuIngat = new Date(deadline.getTime() - ingatMenit.value * 60 * 1000);
  if (waktuIngat.getTime() <= Date.now()) {
    waktuIngat = new Date(Date.now() + 5000);
  }

  if (!(await izinNotifikasi())) return;

  try {
    await LocalNotifications.cancel({ notifications: [{ id: tugas.value.id }] });
    await jadwalkan(
      tugas.value.id,
      waktuIngat,
      'Deadline tugas sebentar lagi!',
      `"${tugas.value.judul}" deadline ${formatTanggal(deadlineInput.value)}`,
    );
    await simpan(
      { deadline: deadlineInput.value, ingatMenit: ingatMenit.value },
      `Pengingat dijadwalkan: ${waktuIngat.toLocaleString('id-ID')}`,
    );
    await muatPengingat();
  } catch (err) {
    await tampilkanToast('Gagal menjadwalkan: ' + pesanError(err), 'danger');
  }
}

async function tesNotifikasi() {
  if (!tugas.value) return;
  if (!(await izinNotifikasi())) return;
  await jadwalkan(
    tugas.value.id + 100000,
    new Date(Date.now() + 10000),
    'Tes Notifikasi',
    `Ini notifikasi uji untuk "${tugas.value.judul}"`,
  );
  await muatPengingat();
  await tampilkanToast('Notifikasi muncul 10 detik lagi. Coba keluar dari aplikasi.', 'success');
}

async function batalPengingat() {
  if (!tugas.value) return;
  await LocalNotifications.cancel({ notifications: [{ id: tugas.value.id }] });
  deadlineInput.value = '';
  await simpan({ deadline: undefined }, 'Pengingat dibatalkan.');
  await muatPengingat();
}
</script>

<style scoped>
.judul {
  margin: 4px 0 8px;
}
.info {
  color: var(--ion-color-primary);
  font-size: 13px;
}
.tengah {
  text-align: center;
  color: var(--ion-color-medium);
  margin-top: 24px;
}
.modal-foto {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}
.modal-foto img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}
.grid-foto {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px;
  padding: 0 16px;
}
.item-foto {
  position: relative;
  aspect-ratio: 1 / 1;
}
.item-foto img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 6px;
  cursor: pointer;
}
.tombol-hapus {
  position: absolute;
  top: 0;
  right: 0;
  --padding-start: 4px;
  --padding-end: 4px;
  margin: 2px;
}
</style>
