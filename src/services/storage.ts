import { Preferences } from '@capacitor/preferences';
 
// Simpan data apa pun (objek/array) sebagai teks JSON
export async function simpanJSON(kunci: string, nilai: unknown): Promise<void> {
  await Preferences.set({ key: kunci, value: JSON.stringify(nilai) });
}
 
// Ambil data JSON; hasilnya null jika belum pernah disimpan
export async function ambilJSON<T>(kunci: string): Promise<T | null> {
  const { value } = await Preferences.get({ key: kunci });
  return value ? (JSON.parse(value) as T) : null;
}
 
// Hapus satu kunci
export async function hapusData(kunci: string): Promise<void> {
  await Preferences.remove({ key: kunci });
}
