<script setup>
import { computed, onMounted, ref } from 'vue'

const assignments = ref([])
const classes = ref([])
const loading = ref(true)
const error = ref('')
const saving = ref(false)
const searchText = ref('')
const classFilter = ref('all')
const statusFilter = ref('all')
const sortBy = ref('dueDate')
const editingId = ref(null)

const emptyForm = () => ({
  title: '',
  className: '',
  dueDate: '',
  description: '',
  completed: false
})
const form = ref(emptyForm())

const completedCount = computed(() => assignments.value.filter(item => item.completed).length)
const remainingCount = computed(() => assignments.value.length - completedCount.value)
const visibleAssignments = computed(() => {
  let result = [...assignments.value]
  if (classFilter.value !== 'all') result = result.filter(item => item.className === classFilter.value)
  if (statusFilter.value === 'complete') result = result.filter(item => item.completed)
  if (statusFilter.value === 'incomplete') result = result.filter(item => !item.completed)
  if (searchText.value.trim()) {
    const term = searchText.value.toLowerCase()
    result = result.filter(item =>
      item.title.toLowerCase().includes(term) ||
      item.className.toLowerCase().includes(term) ||
      (item.description || '').toLowerCase().includes(term)
    )
  }
  result.sort((a, b) => {
    if (sortBy.value === 'className') return a.className.localeCompare(b.className)
    if (sortBy.value === 'title') return a.title.localeCompare(b.title)
    return a.dueDate.localeCompare(b.dueDate)
  })
  return result
})

function dateLabel(value) {
  if (!value) return 'No due date'
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {
    month: 'short', day: 'numeric', year: 'numeric'
  })
}

function isOverdue(item) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return !item.completed && item.dueDate && new Date(`${item.dueDate}T00:00:00`) < today
}

async function loadData() {
  loading.value = true
  error.value = ''
  try {
    const [assignmentResponse, classResponse] = await Promise.all([
      fetch('/api/assignments'),
      fetch('/api/classes')
    ])
    if (!assignmentResponse.ok || !classResponse.ok) throw new Error('Could not load your assignments.')
    assignments.value = await assignmentResponse.json()
    classes.value = await classResponse.json()
  } catch (err) {
    error.value = `${err.message} Make sure the Express server is running.`
  } finally {
    loading.value = false
  }
}

function startEdit(item) {
  editingId.value = item.id
  form.value = {
    title: item.title,
    className: item.className,
    dueDate: item.dueDate,
    description: item.description || '',
    completed: Boolean(item.completed)
  }
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function resetForm() {
  editingId.value = null
  form.value = emptyForm()
}

async function saveAssignment() {
  error.value = ''
  saving.value = true
  try {
    const url = editingId.value ? `/api/assignments/${editingId.value}` : '/api/assignments'
    const method = editingId.value ? 'PUT' : 'POST'
    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form.value)
    })
    const data = await response.json()
    if (!response.ok) throw new Error(data.error || 'Could not save assignment.')
    resetForm()
    await loadData()
  } catch (err) {
    error.value = err.message
  } finally {
    saving.value = false
  }
}

async function toggleComplete(item) {
  error.value = ''
  try {
    const response = await fetch(`/api/assignments/${item.id}/complete`, { method: 'PATCH' })
    if (!response.ok) throw new Error('Could not update completion status.')
    await loadData()
  } catch (err) {
    error.value = err.message
  }
}

async function deleteAssignment(item) {
  if (!window.confirm(`Delete "${item.title}"?`)) return
  error.value = ''
  try {
    const response = await fetch(`/api/assignments/${item.id}`, { method: 'DELETE' })
    if (!response.ok) throw new Error('Could not delete assignment.')
    if (editingId.value === item.id) resetForm()
    await loadData()
  } catch (err) {
    error.value = err.message
  }
}

onMounted(loadData)
</script>

<template>
  <main class="page-shell">
    <header class="topbar">
      <a class="brand" href="#" aria-label="Student Work Organizer home">
        <span class="brand-mark">S</span>
        <span>study<span class="brand-light">space</span></span>
      </a>
      <span class="topbar-note">YOUR PERSONAL STUDY ORGANIZER</span>
    </header>

    <section class="hero">
      <div>
        <p class="eyebrow">STAY ON TOP OF YOUR SEMESTER</p>
        <h1>Make room for<br /><span>what matters.</span></h1>
        <p class="hero-copy">All your assignments, classes, and due dates in one calm, organized place.</p>
      </div>
      <div class="hero-art" aria-hidden="true">
        <div class="art-card art-card-back"></div>
        <div class="art-card art-card-front">
          <span class="art-check">✓</span>
          <span class="art-line long"></span>
          <span class="art-line"></span>
          <span class="art-line short"></span>
        </div>
        <span class="art-spark">✳</span>
      </div>
    </section>

    <section class="stats-grid" aria-label="Assignment summary">
      <article class="stat-card">
        <span class="stat-label">TOTAL ASSIGNMENTS</span>
        <strong>{{ assignments.length }}</strong>
        <span class="stat-foot">Everything on your list</span>
      </article>
      <article class="stat-card">
        <span class="stat-label">TO DO</span>
        <strong>{{ remainingCount }}</strong>
        <span class="stat-foot">One step at a time</span>
      </article>
      <article class="stat-card">
        <span class="stat-label">COMPLETED</span>
        <strong>{{ completedCount }}</strong>
        <span class="stat-foot">Look at you go</span>
      </article>
    </section>

    <section class="content-grid">
      <aside class="form-panel">
        <div class="section-heading">
          <div>
            <p class="eyebrow">KEEP IT MOVING</p>
            <h2>{{ editingId ? 'Edit assignment' : 'Add an assignment' }}</h2>
          </div>
          <span class="plus-icon">{{ editingId ? '✎' : '+' }}</span>
        </div>
        <form @submit.prevent="saveAssignment">
          <label for="title">Assignment name</label>
          <input id="title" v-model.trim="form.title" required maxlength="120" placeholder="e.g. Research paper" />

          <label for="className">Class</label>
          <input id="className" v-model.trim="form.className" required maxlength="80" list="class-options" placeholder="e.g. History 101" />
          <datalist id="class-options">
            <option v-for="className in classes" :key="className" :value="className" />
          </datalist>

          <label for="dueDate">Due date</label>
          <input id="dueDate" v-model="form.dueDate" type="date" required />

          <label for="description">Description <span class="optional">(optional)</span></label>
          <textarea id="description" v-model.trim="form.description" rows="3" maxlength="1000" placeholder="Add a few details to remember..."></textarea>

          <label class="check-row">
            <input v-model="form.completed" type="checkbox" />
            <span>Already completed</span>
          </label>

          <button class="primary-button" type="submit" :disabled="saving">
            {{ saving ? 'Saving...' : editingId ? 'Save changes' : 'Add to my list' }}
          </button>
          <button v-if="editingId" class="cancel-button" type="button" @click="resetForm">Cancel edit</button>
        </form>
      </aside>

      <section class="list-panel">
        <div class="list-heading">
          <div>
            <p class="eyebrow">YOUR WORKSPACE</p>
            <h2>My assignments <span class="count-pill">{{ visibleAssignments.length }}</span></h2>
          </div>
        </div>

        <div class="filters">
          <input v-model="searchText" class="search-input" aria-label="Search assignments" placeholder="Search assignments..." />
          <select v-model="classFilter" aria-label="Filter by class">
            <option value="all">All classes</option>
            <option v-for="className in classes" :key="className" :value="className">{{ className }}</option>
          </select>
          <select v-model="statusFilter" aria-label="Filter by status">
            <option value="all">All status</option>
            <option value="incomplete">To do</option>
            <option value="complete">Completed</option>
          </select>
          <select v-model="sortBy" aria-label="Sort assignments">
            <option value="dueDate">Sort: Due date</option>
            <option value="className">Sort: Class</option>
            <option value="title">Sort: Name</option>
          </select>
        </div>

        <p v-if="error" class="error-message" role="alert">{{ error }}</p>
        <div v-if="loading" class="empty-state">Loading your assignments...</div>
        <div v-else-if="visibleAssignments.length === 0" class="empty-state">
          <span class="empty-icon">✦</span>
          <h3>Nothing on this list yet</h3>
          <p>Add an assignment or change your filters to see your work here.</p>
        </div>
        <div v-else class="assignment-list">
          <article v-for="item in visibleAssignments" :key="item.id" class="assignment-card" :class="{ completed: item.completed }">
            <button class="completion-toggle" :aria-label="item.completed ? 'Mark incomplete' : 'Mark complete'" @click="toggleComplete(item)">
              {{ item.completed ? '✓' : '' }}
            </button>
            <div class="assignment-main">
              <div class="assignment-title-row">
                <h3>{{ item.title }}</h3>
                <span v-if="item.completed" class="status-tag done">Completed</span>
                <span v-else-if="isOverdue(item)" class="status-tag overdue">Overdue</span>
              </div>
              <div class="assignment-meta">
                <span class="class-tag">{{ item.className }}</span>
                <span>Due {{ dateLabel(item.dueDate) }}</span>
              </div>
              <p v-if="item.description" class="assignment-description">{{ item.description }}</p>
            </div>
            <div class="card-actions">
              <button class="text-action" @click="startEdit(item)">Edit</button>
              <button class="text-action delete-action" @click="deleteAssignment(item)">Delete</button>
            </div>
          </article>
        </div>
      </section>
    </section>
    <footer>Made to make student life a little more organized.</footer>
  </main>
</template>
