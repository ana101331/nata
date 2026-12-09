import { toastController } from '@ionic/vue';
 
// Menampilkan pesan singkat di bagian bawah layar
export async function tampilkanToast(pesan: string, warna = 'dark') {
  const toast = await toastController.create({
    message: pesan,
    duration: 2000,
    color: warna,
    position: 'bottom',
  });
  await toast.present();
}
