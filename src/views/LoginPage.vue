<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>Masuk</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <div class="logo">
        <ion-icon :icon="school" color="primary"></ion-icon>
        <h2>Tugas Kuliah</h2>
        <p>Masuk untuk melihat daftar tugas Anda</p>
      </div>

      <ion-list>
        <ion-item>
          <ion-input
            v-model="username"
            label="Username"
            label-placement="floating"
            autocomplete="username"
          ></ion-input>
        </ion-item>
        <ion-item>
          <ion-input
            v-model="password"
            type="password"
            label="Password"
            label-placement="floating"
            @keyup.enter="masuk"
          >
            <ion-input-password-toggle slot="end"></ion-input-password-toggle>
          </ion-input>
        </ion-item>
      </ion-list>

      <ion-text color="danger" v-if="errorMsg">
        <p class="ion-padding-start">{{ errorMsg }}</p>
      </ion-text>

      <ion-button expand="block" class="ion-margin-top" :disabled="loading" @click="masuk">
        <ion-spinner v-if="loading" name="crescent"></ion-spinner>
        <span v-else>Masuk</span>
      </ion-button>

      <p class="petunjuk">Akun uji: <b>mahasiswa</b> / <b>123456</b></p>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem,
  IonInput, IonInputPasswordToggle, IonButton, IonSpinner, IonIcon, IonText,
  useIonRouter,
} from '@ionic/vue';
import { school } from 'ionicons/icons';
import { simpanSesi } from '../services/sesi';
import { tampilkanToast } from '../utils/toast';

const username = ref('');
const password = ref('');
const errorMsg = ref('');
const loading = ref(false);
const ionRouter = useIonRouter();

async function masuk() {
  errorMsg.value = '';

  if (!username.value.trim() || !password.value) {
    await tampilkanToast('Username dan password wajib diisi.', 'warning');
    return;
  }

  loading.value = true;
  try {
    if (username.value.trim() === 'mahasiswa' && password.value === '123456') {
      // Simpan sesi lewat service yang sama dengan router, interceptor, dan logout
      await simpanSesi({
        token: 'token-lokal-mahasiswa',
        user: { id: 1, username: 'mahasiswa', nama: 'Nata' },
      });

      password.value = '';
      await tampilkanToast('Selamat datang, Nata!', 'success');
      ionRouter.navigate('/home', 'root', 'replace'); // tidak bisa "back" ke login
    } else {
      errorMsg.value = 'Nama pengguna atau password salah!';
    }
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.logo {
  text-align: center;
  margin: 32px 0 16px;
}
.logo ion-icon {
  font-size: 64px;
}
.logo p,
.petunjuk {
  color: var(--ion-color-medium);
  text-align: center;
}
</style>
