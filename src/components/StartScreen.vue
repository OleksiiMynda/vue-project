<template>
  <div class="start-screen">
    <div class="card">
      <h1>ТактРадар Карти</h1>
      
      <div v-if="!isLoggedIn" class="auth-box">
        <div class="tabs">
          <button :class="{ active: authMode === 'login' }" @click="authMode = 'login'; authError = '';">Вхід</button>
          <button :class="{ active: authMode === 'register' }" @click="authMode = 'register'; authError = '';">Реєстрація</button>
        </div>
        
        <div class="form-group">
          <input v-model="authEmail" type="email" placeholder="Електронна пошта" />
          <input v-model="authPassword" type="password" placeholder="Пароль (мінімум 6 символів)" />
        </div>

        <p v-if="authError" class="error-text">{{ authError }}</p>
        
        <button class="btn-start" @click="handleAuth">
          {{ authMode === 'login' ? 'Увійти' : 'Зареєструватися' }}
        </button>
      </div>

      <div v-else class="menu-box">
        <div class="user-info">
          <span>Вітаємо, <b>{{ currentUser.name }}</b>!</span>
          <button class="btn-logout" @click="logout">Вийти</button>
        </div>

        <div class="tabs">
          <button :class="{ active: menuMode === 'list' }" @click="menuMode = 'list'">Мої карти</button>
          <button :class="{ active: menuMode === 'create' }" @click="menuMode = 'create'">+ Нова карта</button>
        </div>

        <div v-if="menuMode === 'list'" class="maps-list">
          <div v-if="existingMaps.length === 0" class="no-maps">
            У вас ще немає карт. Створіть першу!
          </div>
          
          <div v-for="map in existingMaps" :key="map.id" class="map-card-item">
            <div class="map-details">
              <h4>{{ map.title }}</h4>
              <span class="role-badge owner">Власник</span>
            </div>
            <div class="map-actions">
              <button class="btn-open" @click="openMap(map)">Відкрити</button>
              <button class="btn-delete" @click="deleteMap(map.id)" title="Видалити карту">❌</button>
            </div>
          </div>
        </div>
        

        <div v-if="menuMode === 'create'" class="create-map-form">
          <p class="instructions">
            Завантажте зображення вашої карти (бажано високої якості) та вкажіть її ігровий розмір, щоб координати збігалися з реальними.
          </p>
          <div class="form-group">
            <input v-model="newMapTitle" type="text" placeholder="Назва карти (напр. Чорнорусь)" />
            <input v-model.number="mapSize" type="number" placeholder="Розмір карти в грі (метрів)" />
            <label class="file-label">Увага: для спільного доступу використовуйте URL!</label>
            <input v-model="mapUrl" type="text" placeholder="Вставте посилання на зображення (URL)" />
          </div>
          
          <button class="btn-start" :disabled="!isMapReady" @click="createNewMap">
            Створити в хмарі
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
// Імпорти Firebase
import { auth, db } from '../firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, signOut } from 'firebase/auth';
import { collection, addDoc, getDocs, query, where, doc, deleteDoc } from 'firebase/firestore';

const router = useRouter();

// Стани
const isLoggedIn = ref(false);
const authMode = ref('login');
const authEmail = ref('');
const authPassword = ref('');
const authError = ref('');
const currentUser = ref({ name: '', email: '', uid: '' });

const menuMode = ref('list');
const newMapTitle = ref('');
const mapSize = ref(15360);
const mapUrl = ref('');
const existingMaps = ref([]);

const isMapReady = computed(() => newMapTitle.value && mapSize.value > 0 && mapUrl.value);

// Перевірка авторизації
onMounted(() => {
  onAuthStateChanged(auth, async (user) => {
    if (user) {
      currentUser.value = { name: user.email.split('@')[0], email: user.email, uid: user.uid };
      isLoggedIn.value = true;
      await loadUserMaps(user.uid);
    } else {
      isLoggedIn.value = false;
      currentUser.value = { name: '', email: '', uid: '' };
      existingMaps.value = [];
    }
  });
});

// Авторизація
async function handleAuth() {
  authError.value = '';
  try {
    if (authMode.value === 'register') {
      await createUserWithEmailAndPassword(auth, authEmail.value, authPassword.value);
    } else {
      await signInWithEmailAndPassword(auth, authEmail.value, authPassword.value);
    }
  } catch (error) {
    if (error.code === 'auth/email-already-in-use') authError.value = 'Ця пошта вже зареєстрована!';
    else if (error.code === 'auth/weak-password') authError.value = 'Пароль надто слабкий (мінімум 6 символів)!';
    else if (error.code === 'auth/invalid-login-credentials') authError.value = 'Невірний логін або пароль!';
    else authError.value = 'Помилка: ' + error.message;
  }
}

async function logout() {
  await signOut(auth);
}

// Завантаження карт
async function loadUserMaps(userId) {
  existingMaps.value = [];
  const q = query(collection(db, "maps"), where("ownerId", "==", userId));
  const querySnapshot = await getDocs(q);
  querySnapshot.forEach((doc) => {
    existingMaps.value.push({ id: doc.id, ...doc.data() });
  });
}

// Створення карти
async function createNewMap() {
  try {
    const newMapData = {
      title: newMapTitle.value,
      size: mapSize.value,
      url: mapUrl.value,
      ownerId: currentUser.value.uid,
      createdAt: Date.now()
    };
    
    const docRef = await addDoc(collection(db, "maps"), newMapData);
    
    newMapTitle.value = '';
    mapUrl.value = '';
    router.push('/map/' + docRef.id);
  } catch (error) {
    console.error("Помилка при створенні карти: ", error);
  }
}

// Видалення карти
async function deleteMap(mapId) {
  if (confirm("Ви дійсно хочете видалити цю карту?")) {
    try {
      await deleteDoc(doc(db, "maps", mapId));
      existingMaps.value = existingMaps.value.filter(map => map.id !== mapId);
    } catch (error) {
      console.error("Помилка при видаленні карти: ", error);
      alert("Не вдалося видалити карту.");
    }
  }
}

function openMap(map) {
  router.push('/map/' + map.id);
}
</script>

<style scoped>
.start-screen { width: 100vw; height: 100vh; display: flex; justify-content: center; align-items: center; background-color: #1a1a1a; color: white; }
.card { background-color: #2c3e50; padding: 30px; border-radius: 8px; width: 100%; max-width: 450px; box-shadow: 0 4px 15px rgba(0,0,0,0.5); text-align: center; }
.tabs { display: flex; gap: 10px; margin-bottom: 20px; border-bottom: 1px solid #485460; padding-bottom: 10px; }
.tabs button { flex: 1; padding: 10px; background: none; border: none; color: #bdc3c7; cursor: pointer; font-weight: bold; font-size: 16px; transition: 0.3s; }
.tabs button.active { color: #2ecc71; border-bottom: 2px solid #2ecc71; }
.tabs button:hover:not(.active) { color: white; }
.form-group { display: flex; flex-direction: column; gap: 12px; margin-bottom: 20px; text-align: left; }
input { width: 100%; padding: 12px; background: #1e272e; border: 1px solid #485460; color: white; border-radius: 4px; box-sizing: border-box; }
.error-text { color: #e74c3c; font-size: 14px; margin-bottom: 15px; font-weight: bold; text-align: left; }
.btn-start { width: 100%; padding: 14px; background-color: #27ae60; color: white; border: none; border-radius: 4px; font-size: 16px; font-weight: bold; cursor: pointer; transition: 0.3s; }
.btn-start:disabled { background-color: #95a5a6; cursor: not-allowed; }
.btn-start:not(:disabled):hover { background-color: #2ecc71; }
.user-info { display: flex; justify-content: space-between; align-items: center; background: #1e272e; padding: 10px; border-radius: 4px; margin-bottom: 20px; font-size: 14px; }
.btn-logout { background: #c0392b; color: white; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer; font-weight: bold; transition: 0.3s; }
.btn-logout:hover { background: #e74c3c; }
.maps-list { display: flex; flex-direction: column; gap: 10px; max-height: 250px; overflow-y: auto; margin-bottom: 10px; }
.map-card-item { background: #34495e; padding: 12px; border-radius: 4px; display: flex; justify-content: space-between; align-items: center; text-align: left; }
.map-details h4 { margin: 0 0 5px 0; font-size: 15px; }
.role-badge { font-size: 11px; padding: 2px 6px; border-radius: 3px; font-weight: bold; }
.role-badge.owner { background-color: #27ae60; }
.map-actions { display: flex; gap: 5px; align-items: center; }
.btn-open { background: #3498db; color: white; border: none; padding: 8px 12px; border-radius: 4px; cursor: pointer; font-weight: bold; transition: 0.3s; }
.btn-open:hover { background: #2980b9; }
.btn-delete { background: #c0392b; color: white; border: none; padding: 8px 10px; border-radius: 4px; cursor: pointer; transition: 0.3s; }
.btn-delete:hover { background: #e74c3c; }
.no-maps { color: #bdc3c7; font-size: 14px; padding: 20px 0; }
.file-label { font-size: 13px; color: #f39c12; margin-bottom: -5px; margin-top: 5px; font-weight: bold; }
.instructions { color: #bdc3c7; margin-bottom: 20px; font-size: 14px; line-height: 1.5; text-align: left; }
</style>