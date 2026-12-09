// Mengecilkan foto lalu mengubahnya menjadi data URL (base64 JPEG)
// agar ukurannya kecil saat dikirim ke server.
export function kompresGambar(webPath: string, lebarMaks = 800, kualitas = 0.6): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const skala = Math.min(1, lebarMaks / img.width);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * skala);
      canvas.height = Math.round(img.height * skala);
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas tidak didukung.'));
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', kualitas));
    };
    img.onerror = () => reject(new Error('Gagal membaca file foto.'));
    img.src = webPath;
  });
}
