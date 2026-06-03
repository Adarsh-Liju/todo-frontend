<script setup lang="ts">
import { ref, onMounted } from 'vue'
import api from '@/api/client'

interface ListItem {
  id: number
  title: string
  description?: string | null
  color?: string | null
  icon?: string | null
  position?: number
}

const items = ref<ListItem[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

// Create form
const showCreateForm = ref(false)
const createTitle = ref('')
const createDescription = ref('')
const creating = ref(false)

// Edit state — tracks which item is being edited
const editingId = ref<number | null>(null)
const editTitle = ref('')
const editDescription = ref('')
const saving = ref(false)

// Delete state
const deletingId = ref<number | null>(null)

async function fetchItems() {
  loading.value = true
  error.value = null
  try {
    const res = await api.get<ListItem[]>('/lists/')
    items.value = res.data
  } catch {
    error.value = 'Failed to load lists.'
  } finally {
    loading.value = false
  }
}

async function createItem() {
  if (!createTitle.value.trim()) return
  creating.value = true
  error.value = null
  try {
    const res = await api.post<ListItem>('/lists/', {
      title: createTitle.value.trim(),
      description: createDescription.value.trim() || null,
    })
    items.value.unshift(res.data)
    createTitle.value = ''
    createDescription.value = ''
    showCreateForm.value = false
  } catch (e: any) {
    const detail = e?.response?.data?.detail
    error.value = detail
      ? (typeof detail === 'string' ? detail : JSON.stringify(detail))
      : `Failed to create item. (${e?.message ?? e})`
    console.error('create error', e?.response ?? e)
  } finally {
    creating.value = false
  }
}

function startEdit(item: ListItem) {
  editingId.value = item.id
  editTitle.value = item.title
  editDescription.value = item.description ?? ''
}

function cancelEdit() {
  editingId.value = null
}

async function saveEdit(item: ListItem) {
  if (!editTitle.value.trim()) return
  saving.value = true
  error.value = null
  try {
    const res = await api.put<ListItem>(`/lists/${item.id}`, {
      id: item.id,
      title: editTitle.value.trim(),
      description: editDescription.value.trim() || null,
    })
    const idx = items.value.findIndex((i) => i.id === item.id)
    if (idx !== -1) items.value[idx] = res.data
    editingId.value = null
  } catch {
    error.value = 'Failed to save changes.'
  } finally {
    saving.value = false
  }
}

async function deleteItem(id: number) {
  deletingId.value = id
  error.value = null
  try {
    await api.delete(`/lists/${id}`)
    items.value = items.value.filter((i) => i.id !== id)
  } catch {
    error.value = 'Failed to delete item.'
  } finally {
    deletingId.value = null
  }
}

function cancelCreate() {
  showCreateForm.value = false
  createTitle.value = ''
  createDescription.value = ''
}

onMounted(fetchItems)
</script>

<template>
  <div>
    <!-- Header row -->
    <div class="flex items-center justify-between mb-6">
      <h2 class="text-lg font-semibold text-white">Lists</h2>
      <button
        v-if="!showCreateForm"
        @click="showCreateForm = true"
        class="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors"
      >
        + New List
      </button>
    </div>

    <!-- Error banner -->
    <div
      v-if="error"
      class="mb-4 rounded-md bg-red-500/10 px-4 py-3 text-sm text-red-400 outline-1 -outline-offset-1 outline-red-500/20"
    >
      {{ error }}
    </div>

    <!-- Create form -->
    <div
      v-if="showCreateForm"
      class="mb-6 rounded-lg bg-white/5 px-5 py-4 outline-1 -outline-offset-1 outline-white/10"
    >
      <p class="text-sm font-semibold text-white mb-3">New List</p>
      <div class="space-y-3">
        <input
          v-model="createTitle"
          type="text"
          placeholder="Title"
          class="w-full rounded-md bg-white/5 px-3 py-2 text-sm text-white placeholder:text-gray-500 outline-1 -outline-offset-1 outline-white/10 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500"
          @keyup.enter="createItem"
          @keyup.escape="cancelCreate"
          autofocus
        />
        <input
          v-model="createDescription"
          type="text"
          placeholder="Description (optional)"
          class="w-full rounded-md bg-white/5 px-3 py-2 text-sm text-white placeholder:text-gray-500 outline-1 -outline-offset-1 outline-white/10 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500"
          @keyup.escape="cancelCreate"
        />
        <div class="flex gap-2 justify-end">
          <button
            @click="cancelCreate"
            class="rounded-md px-3 py-1.5 text-sm font-semibold text-gray-400 hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            @click="createItem"
            :disabled="!createTitle.trim() || creating"
            class="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {{ creating ? 'Creating…' : 'Create' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Loading spinner -->
    <div v-if="loading" class="flex justify-center py-16">
      <div class="h-6 w-6 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
    </div>

    <!-- List -->
    <ul v-else-if="items.length" class="space-y-3">
      <li
        v-for="item in items"
        :key="item.id"
        class="rounded-lg bg-white/5 px-5 py-4 outline-1 -outline-offset-1 outline-white/10"
      >
        <!-- Edit mode -->
        <template v-if="editingId === item.id">
          <div class="space-y-3">
            <input
              v-model="editTitle"
              type="text"
              placeholder="Title"
              class="w-full rounded-md bg-white/5 px-3 py-2 text-sm text-white placeholder:text-gray-500 outline-1 -outline-offset-1 outline-white/10 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500"
              @keyup.escape="cancelEdit"
            />
            <input
              v-model="editDescription"
              type="text"
              placeholder="Description (optional)"
              class="w-full rounded-md bg-white/5 px-3 py-2 text-sm text-white placeholder:text-gray-500 outline-1 -outline-offset-1 outline-white/10 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500"
              @keyup.escape="cancelEdit"
            />
            <div class="flex gap-2 justify-end">
              <button
                @click="cancelEdit"
                class="rounded-md px-3 py-1.5 text-sm font-semibold text-gray-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                @click="saveEdit(item)"
                :disabled="!editTitle.trim() || saving"
                class="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                {{ saving ? 'Saving…' : 'Save' }}
              </button>
            </div>
          </div>
        </template>

        <!-- Read mode -->
        <template v-else>
          <div class="flex items-start justify-between gap-4">
            <div class="min-w-0">
              <p class="text-sm font-semibold text-white">{{ item.title }}</p>
              <p v-if="item.description" class="mt-1 text-sm text-gray-400">{{ item.description }}</p>
            </div>
            <div class="flex shrink-0 gap-2">
              <button
                @click="startEdit(item)"
                class="rounded-md px-2.5 py-1 text-xs font-medium text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                Edit
              </button>
              <button
                @click="deleteItem(item.id)"
                :disabled="deletingId === item.id"
                class="rounded-md px-2.5 py-1 text-xs font-medium text-red-400 hover:text-white hover:bg-red-500/20 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                {{ deletingId === item.id ? '…' : 'Delete' }}
              </button>
            </div>
          </div>
        </template>
      </li>
    </ul>

    <p v-else-if="!loading" class="text-center text-sm text-gray-500 py-16">
      No lists yet. Create one above.
    </p>
  </div>
</template>
