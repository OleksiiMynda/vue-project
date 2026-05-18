<template>
  <div id="map-container"></div>
</template>

<script setup>
import { onMounted, watch } from 'vue';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const props = defineProps({
  mapUrl: String,
  mapSize: Number,
  showGrid: Boolean,
  currentTypeId: String,
  markerTypes: Array,
  markers: Array
});

const emit = defineEmits(['marker-added']);
let mapInstance = null;
let gridLayer = null;
const leafletMarkers = {};

function goToCoords(coords) {
  const leafletCoords = [coords[1], coords[0]];
  mapInstance.setView(leafletCoords, 2);
  L.popup().setLatLng(leafletCoords).setContent(`Пошук: [${Math.round(coords[0])}, ${Math.round(coords[1])}]`).openOn(mapInstance);
}

defineExpose({ goToCoords });

function createGridLayer() {
  const layerGroup = L.layerGroup();
  for (let i = 0; i <= props.mapSize; i += 100) {
    const opt = (i % 1000 === 0) ? { color: 'white', weight: 1.5, opacity: 0.5 } : { color: 'white', weight: 0.5, opacity: 0.1, dashArray: '2, 4' };
    L.polyline([[i, 0], [i, props.mapSize]], opt).addTo(layerGroup);
    L.polyline([[0, i], [props.mapSize, i]], opt).addTo(layerGroup);
  }
  return layerGroup;
}

function getIconForType(typeId) {
  const typeObj = props.markerTypes.find(t => t.id === typeId);
  const emoji = typeObj ? typeObj.emoji : '📍';
  
  return L.divIcon({
    html: `<div style="font-size: 24px; text-align: center; line-height: 24px; text-shadow: 0px 0px 3px black;">${emoji}</div>`,
    className: '', 
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -12]
  });
}

function renderMarker(markerData) {
  const m = L.marker([markerData.coords[1], markerData.coords[0]], { icon: getIconForType(markerData.type) })
    .addTo(mapInstance)
    .bindPopup(`<b>${markerData.name}</b>`);
  leafletMarkers[markerData.id] = m;
}

onMounted(() => {
  mapInstance = L.map('map-container', { crs: L.CRS.Simple, minZoom: -4, maxZoom: 3, zoomControl: false });
  L.control.zoom({ position: 'bottomright' }).addTo(mapInstance);

  const bounds = [[0, 0], [props.mapSize, props.mapSize]];
  L.imageOverlay(props.mapUrl, bounds).addTo(mapInstance);
  mapInstance.fitBounds(bounds);

  gridLayer = createGridLayer();
  if (props.showGrid) gridLayer.addTo(mapInstance);

  mapInstance.on('click', (e) => {
    const x = e.latlng.lng;
    const y = e.latlng.lat;
    
    if(x >= 0 && x <= props.mapSize && y >= 0 && y <= props.mapSize) {
      const name = window.prompt("Назва мітки:");
      if (name) {
        const newMarker = { id: Date.now(), name, coords: [x, y], type: props.currentTypeId };
        emit('marker-added', newMarker);
      }
    }
  });
});

watch(() => props.showGrid, (val) => val ? gridLayer.addTo(mapInstance) : mapInstance.removeLayer(gridLayer));

watch(() => props.markers, (newMarkers) => {
  Object.keys(leafletMarkers).forEach(id => {
    if (!newMarkers.some(m => m.id == id)) {
      mapInstance.removeLayer(leafletMarkers[id]);
      delete leafletMarkers[id];
    }
  });
  newMarkers.forEach(m => {
    if (!leafletMarkers[m.id]) {
      renderMarker(m);
    }
  });
}, { deep: true });
</script>

<style scoped>
#map-container { flex-grow: 1; height: 100vh; background-color: #0f1418; }
</style>