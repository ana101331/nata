import api from './api';
import { simpanSesi, hapusSesi } from './sesi';
import type { User } from './sesi';
import { hapusCache } from './tugasService';
 
// Bentuk data user di db.json (ada password-nya)
interface UserDb extends User {
  password: string;
}
 
export async function login(username: string, password: string): Promise<User> {
  // json-server: GET /users?username=...&password=...
  const res = await api.get<UserDb[]>('/users', { params: { username, password } });
 
  if (res.data.length === 0) {
    throw new Error('Username atau password salah.');
  }
 
  const u = res.data[0];
  const user: User = { id: u.id, username: u.username, nama: u.nama };
 
  // SIMULASI token. Pada backend sungguhan, token (mis. JWT) dikirim oleh server.
  const token = btoa(`${user.id}:${Date.now()}`);
 
  await simpanSesi({ token, user });
  return user;
}
 
export async function logout(): Promise<void> {
  await hapusSesi();
  await hapusCache();
}
