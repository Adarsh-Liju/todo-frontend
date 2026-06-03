<script setup lang="ts">
import { ref } from 'vue'
import { getToken, clearToken, getUser } from '@/api/login'
import LoginView from '@/components/LoginView.vue'
import ListView from '@/components/ListView.vue'
import './index.css'

const isAuthenticated = ref(!!getToken())

function onLoginSuccess() {
  isAuthenticated.value = true
}

function logout() {
  clearToken()
  isAuthenticated.value = false
}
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

      <ListView />

    </div>
  </div>
</template>

<style scoped></style>
