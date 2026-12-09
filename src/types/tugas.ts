// P14: koordinat GPS tempat tugas dikerjakan
export interface Lokasi {
  lat: number;
  lng: number;
  akurasi: number; // dalam meter
}

export interface Tugas {
  id: number;
  judul: string;
  selesai: boolean;
  fotos?: string[];
  lokasi?: Lokasi;
  deadline?: string;
  ingatMenit?: number; // P14 Latihan 3: berapa menit sebelum deadline
}

// Bentuk data satu tugas (sama dengan isi server/db.json)
export interface Tugas {
  id: number;
  judul: string;
  selesai: boolean;
  foto?: string; // P13: foto dalam format data URL (base64)
  lokasi?: Lokasi; // P14: lokasi GPS
  deadline?: string; // P14: format 'YYYY-MM-DDTHH:mm'
}

// Data tugas baru belum punya id (id dibuat otomatis oleh server)
export type TugasBaru = Omit<Tugas, 'id'>;
