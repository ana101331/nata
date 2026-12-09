import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';
import HomePage from '../views/HomePage.vue';
import { ambilSesi } from '../services/sesi';

const routes: Array<RouteRecordRaw> = [
  { path: '/', redirect: '/home' },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/LoginPage.vue'),
  },
  {
    path: '/home',
    name: 'Home',
    component: HomePage,
    meta: { butuhLogin: true },
  },
  {
    path: '/tugas/:id',
    name: 'Detail',
    component: () => import('../views/DetailPage.vue'),
    meta: { butuhLogin: true },
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

// Penjaga rute (navigation guard): cek sesi sebelum pindah halaman
router.beforeEach(async (to) => {
  const sesi = await ambilSesi();
  if (to.meta.butuhLogin && !sesi) return '/login'; // belum login
  if (to.path === '/login' && sesi) return '/home'; // sudah login
  return true;
});

export default router;