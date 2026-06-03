<script setup lang="ts">
import { ref, onMounted } from 'vue'
import api from '@/api/client'
import { getToken, clearToken } from '@/api/login'
import LoginView from '@/components/LoginView.vue'

const isAuthenticated = ref(!!getToken())
const items = ref<{ id: number; title: string, description: string }[]>([])
const loading = ref(false)

async function fetchItems() {
  loading.value = true
  const res = await api.get('/lists/')
  items.value = res.data
  loading.value = false
}

function onLoginSuccess() {
  isAuthenticated.value = true
  fetchItems()
}

function logout() {
  clearToken()
  isAuthenticated.value = false
  items.value = []
}

onMounted(() => {
  if (isAuthenticated.value) fetchItems()
})
</script>

<template>
  <LoginView v-if="!isAuthenticated" @success="onLoginSuccess" />

  <template v-else>
    <div style="display: flex; justify-content: space-between; align-items: center;">
      <h1>Todo App</h1>
      <button @click="logout">Sign out</button>
    </div>
    <ul v-if="!loading">
      <li v-for="item in items" :key="item.id"><b>{{ item.title }}</b><br>{{ item.description }}</li>
    </ul>
    <p v-else>Loading…</p>
  </template>
</template>

<style scoped></style>
