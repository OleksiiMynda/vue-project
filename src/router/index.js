import { createRouter, createWebHistory } from 'vue-router';
import StartScreen from '../components/StartScreen.vue';
import MapView from '../views/MapView.vue';

const routes = [
  {
    path: '/',
    name: 'Home',
    component: StartScreen
  },
  {
    path: '/map/:id',
    name: 'Map',
    component: MapView,
    props: true
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

export default router;