import { simpanJSON, ambilJSON, hapusData } from './storage';
 
export interface User {
  id: number;
  username: string;
  nama: string;
}
 
export interface Sesi {
  token: string;
  user: User;
}
 
const KUNCI_SESI = 'sesi-login';
 
export function simpanSesi(sesi: Sesi) {
  return simpanJSON(KUNCI_SESI, sesi);
}
 
export function ambilSesi() {
  return ambilJSON<Sesi>(KUNCI_SESI);
}
 
export function hapusSesi() {
  return hapusData(KUNCI_SESI);
}
