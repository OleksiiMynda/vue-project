<template>
  <div class="app-layout">
    <Sidebar 
      :showGrid="isGridVisible" 
      :markers="allMarkers"
      :markerTypes="markerTypes"
      :currentTypeId="currentTypeId"
      @toggle-grid="isGridVisible = !isGridVisible" 
      @search-coords="handleSearch"
      @focus-marker="handleSearch"
      @update-type="currentTypeId = $event"
      @add-new-type="addNewMarkerType"
      @delete-marker="deleteMarker"
      @exit-map="exitToMenu"
    />
    <GameMap 
      v-if="mapConfig.url"
      ref="mapComponent"
      :mapUrl="mapConfig.url"
      :mapSize="mapConfig.size"
      :showGrid="isGridVisible" 
      :currentTypeId="currentTypeId"
      :markerTypes="markerTypes"
      :markers="allMarkers"
      @marker-added="addMarker"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { db } from '../firebase';
import { doc, getDoc, collection, addDoc, deleteDoc, query, where, onSnapshot } from 'firebase/firestore';

import Sidebar from '../components/Sidebar.vue';
import GameMap from '../components/GameMap.vue';

const route = useRoute();
const router = useRouter();
const mapId = route.params.id; 

const isGridVisible = ref(true);
const allMarkers = ref([]);
const mapComponent = ref(null);
const mapConfig = ref({ id: '', url: '', size: 0 });
const currentTypeId = ref('base');

const markerTypes = ref([
  { id: 'base', name: 'База', emoji: '🏕️' },
  { id: 'military', name: 'Військовий об\'єкт', emoji: '🪖' },
  { id: 'medical', name: 'Медицина', emoji: '💊' },
  { id: 'loot', name: 'Лут', emoji: '📦' }
]);

let unsubscribe = null; 

onMounted(async () => {
  const mapRef = doc(db, "maps", mapId);
  const mapSnap = await getDoc(mapRef);

  if (mapSnap.exists()) {
    mapConfig.value = { id: mapSnap.id, ...mapSnap.data() };
    
    listenToMarkers();
  } else {
    alert("Карту не знайдено або посилання недійсне!");
    router.push('/');
  }
});

onUnmounted(() => {
  if (unsubscribe) unsubscribe(); 
});

function listenToMarkers() {
  const q = query(collection(db, "markers"), where("mapId", "==", mapId));
  
  unsubscribe = onSnapshot(q, (snapshot) => {
    const markers = [];
    snapshot.forEach((doc) => {
      markers.push({ id: doc.id, ...doc.data() });
    });
    allMarkers.value = markers; 
  });
}

async function addMarker(newMarkerData) {
  try {
    await addDoc(collection(db, "markers"), {
      mapId: mapId,
      name: newMarkerData.name,
      coords: newMarkerData.coords,
      type: newMarkerData.type,
      createdAt: Date.now()
    });
  } catch (e) {
    console.error("Помилка додавання мітки: ", e);
  }
}

async function deleteMarker(markerId) {
  try {
    await deleteDoc(doc(db, "markers", markerId));
  } catch (e) {
    console.error("Помилка видалення мітки: ", e);
  }
}

function exitToMenu() {
  router.push('/');
}

function handleSearch(coords) {
  if (mapComponent.value) {
    mapComponent.value.goToCoords(coords);
  }
}

function addNewMarkerType(newType) {
  markerTypes.value.push(newType);
  currentTypeId.value = newType.id;
}
</script>

<style scoped>
.app-layout { display: flex; width: 100vw; height: 100vh; overflow: hidden; background-color: #0f1418; }
</style>