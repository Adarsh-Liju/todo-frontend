<script setup lang="ts">
import { ref, onMounted } from 'vue'
import api from '@/api/client'
import { getToken, clearToken, getUser } from '@/api/login'
import LoginView from '@/components/LoginView.vue'
import './index.css'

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

  <div v-else class="min-h-full px-6 py-12 lg:px-8">
    <div class="sm:mx-auto sm:w-full sm:max-w-2xl">

      <div class="flex items-center justify-between mb-8">
        <h1 class="text-2xl font-bold tracking-tight text-white">Todo App</h1>
        <div class="flex items-center gap-4">
          <span class="text-sm text-gray-400">{{ getUser() }}</span>
          <button
            @click="logout"
            class="rounded-md bg-white/5 px-3 py-1.5 text-sm font-semibold text-white hover:bg-white/10 outline-1 -outline-offset-1 outline-white/10"
          >
            Sign out
          </button>
        </div>
      </div>

      <div v-if="loading" class="flex justify-center py-16">
        <div class="h-6 w-6 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
      </div>

      <ul v-else-if="items.length" class="space-y-3">
        <li
          v-for="item in items"
          :key="item.id"
          class="rounded-lg bg-white/5 px-5 py-4 outline-1 -outline-offset-1 outline-white/10"
        >
          <p class="text-sm font-semibold text-white">{{ item.title }}</p>
          <p v-if="item.description" class="mt-1 text-sm text-gray-400">{{ item.description }}</p>
        </li>
      </ul>

      <p v-else class="text-center text-sm text-gray-500 py-16">No items yet.</p>

    </div>
  </div>
</template>

<style scoped></style>
