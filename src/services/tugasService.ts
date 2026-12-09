import api from './api';
import { simpanJSON, ambilJSON, hapusData } from './storage';
import type { Tugas, TugasBaru } from '../types/tugas';
 
const KUNCI_CACHE = 'cache-tugas';
 
export interface HasilTugas {
  data: Tugas[];
  dariCache: boolean; // true = server tidak terjangkau, data diambil dari cache
}
 
// GET /tugas dengan strategi "network first, fallback ke cache"
export async function ambilSemua(): Promise<HasilTugas> {
  try {
    const res = await api.get<Tugas[]>('/tugas', {
      params: { _sort: 'id', _order: 'desc' },
    });
    await simpanCache(res.data); // simpan salinan terbaru
    return { data: res.data, dariCache: false };
  } catch (err) {
    const cache = await ambilJSON<Tugas[]>(KUNCI_CACHE);
    if (cache) {
      return { data: cache, dariCache: true };
    }
    throw err; // tidak ada cache sama sekali -> teruskan error
  }
}
 
export function simpanCache(data: Tugas[]) {
  return simpanJSON(KUNCI_CACHE, data);
}
 
export function hapusCache() {
  return hapusData(KUNCI_CACHE);
}
 
// GET /tugas/:id
export async function ambilSatu(id: number): Promise<Tugas> {
  const res = await api.get<Tugas>(`/tugas/${id}`);
  return res.data;
}
 
// POST /tugas
export async function tambah(data: TugasBaru): Promise<Tugas> {
  const res = await api.post<Tugas>('/tugas', data);
  return res.data;
}
 
// PUT /tugas/:id
export async function ubah(tugas: Tugas): Promise<Tugas> {
  const res = await api.put<Tugas>(`/tugas/${tugas.id}`, tugas);
  return res.data;
}
 
// DELETE /tugas/:id
export async function hapus(id: number): Promise<void> {
  await api.delete(`/tugas/${id}`);
}
