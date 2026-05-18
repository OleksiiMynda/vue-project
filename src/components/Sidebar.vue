<template>
  <aside class="sidebar">
    <h2>Управління</h2>
    
    <div class="section">
      <h3>Сітка</h3>
      <button @click="$emit('toggle-grid')" class="btn-main">
        {{ showGrid ? 'Приховати сітку' : 'Показати сітку' }}
      </button>
    </div>

    <div class="section">
      <h3>Пошук (X / Y)</h3>
      <div class="search-box">
        <input v-model.number="searchX" type="number" placeholder="X" />
        <input v-model.number="searchY" type="number" placeholder="Y" />
        <button @click="onSearch" class="btn-action">Перейти</button>
      </div>
    </div>

    <div class="section">
      <h3>Створити новий тип</h3>
      <div class="search-box">
        <input v-model="newTypeName" type="text" placeholder="Назва" />
        <input v-model="newTypeEmoji" type="text" placeholder="Смайл" style="width: 70px;" />
        <button @click="createType" class="btn-action">+</button>
      </div>
    </div>

    <div class="section">
      <h3>Тип мітки для додавання</h3>
      <select v-model="selectedType">
        <option v-for="t in markerTypes" :key="t.id" :value="t.id">
          {{ t.emoji }} {{ t.name }}
        </option>
      </select>
    </div>

    <div class="section">
      <h3>Список міток</h3>
      <div class="marker-list">
        <div v-for="m in markers" :key="m.id" class="marker-item">
          <span class="marker-info" @click="$emit('focus-marker', m.coords)">
            {{ getEmojiForType(m.type) }} {{ m.name }} [{{ Math.round(m.coords[0]) }}, {{ Math.round(m.coords[1]) }}]
          </span>
          <button class="btn-delete" @click.stop="$emit('delete-marker', m.id)">❌</button>
        </div>
      </div>
    </div>
    <div class="section" style="margin-top: auto;">
      <button @click="$emit('exit-map')" class="btn-main" style="background-color: #c0392b;">
        Вийти в меню
      </button>
    </div>
  </aside>
</template>

<script setup>
import { ref, watch } from 'vue';

const props = defineProps({
  showGrid: Boolean,
  markers: Array,
  markerTypes: Array,
  currentTypeId: String
});

const emit = defineEmits(['toggle-grid', 'search-coords', 'focus-marker', 'update-type', 'add-new-type', 'delete-marker', 'exit-map']);

const searchX = ref(0);
const searchY = ref(0);
const selectedType = ref(props.currentTypeId);

const newTypeName = ref('');
const newTypeEmoji = ref('');

watch(selectedType, (val) => {
  emit('update-type', val);
});

watch(() => props.currentTypeId, (val) => {
  selectedType.value = val;
});

function onSearch() {
  emit('search-coords', [searchX.value, searchY.value]);
}

function createType() {
  if (newTypeName.value && newTypeEmoji.value) {
    emit('add-new-type', {
      id: 'type_' + Date.now(),
      name: newTypeName.value,
      emoji: newTypeEmoji.value
    });
    newTypeName.value = '';
    newTypeEmoji.value = '';
  }
}

function getEmojiForType(typeId) {
  const t = props.markerTypes.find(type => type.id === typeId);
  return t ? t.emoji : '📍';
}
</script>

<style scoped>
.sidebar { width: 320px; background-color: #1e272e; color: #ecf0f1; padding: 20px; display: flex; flex-direction: column; gap: 20px; z-index: 1000; box-shadow: 2px 0 10px rgba(0,0,0,0.5); overflow-y: auto; }
.section h3 { font-size: 14px; text-transform: uppercase; color: #bdc3c7; margin-bottom: 10px; }
.search-box { display: flex; gap: 5px; }
input, select { width: 100%; padding: 8px; background: #2f3640; border: 1px solid #485460; color: white; border-radius: 4px; }
.btn-main, .btn-action { padding: 10px; cursor: pointer; border-radius: 4px; font-weight: bold; border: none; }
.btn-main { width: 100%; background-color: #3498db; color: white; }
.btn-action { background-color: #27ae60; color: white; }
.marker-list { max-height: 200px; overflow-y: auto; display: flex; flex-direction: column; gap: 5px; }
.marker-item { padding: 8px; background: #353b48; border-radius: 4px; font-size: 12px; display: flex; justify-content: space-between; align-items: center; }
.marker-info { cursor: pointer; flex-grow: 1; }
.btn-delete { background: none; border: none; cursor: pointer; font-size: 12px; padding: 0 5px; }
</style>