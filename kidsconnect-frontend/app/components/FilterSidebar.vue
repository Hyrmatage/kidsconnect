<template>
  <aside class="kc-card filter-box">
    <div class="kc-field">
      <label class="kc-label">Возраст</label>
      <select class="kc-select" :value="age" @change="emit('update:age', ($event.target as HTMLSelectElement).value)">
        <option value="">Любой</option>
        <option v-for="n in 14" :key="n" :value="String(n + 4)">{{ n + 4 }} лет</option>
      </select>
    </div>

    <div class="kc-field">
      <span class="kc-label">Пол</span>
      <div class="gender-row">
        <label class="check-item">
          <input type="checkbox" :checked="maleChecked" @change="toggleGender('MALE', ($event.target as HTMLInputElement).checked)" />
          <span>Мужской</span>
        </label>
        <label class="check-item">
          <input type="checkbox" :checked="femaleChecked" @change="toggleGender('FEMALE', ($event.target as HTMLInputElement).checked)" />
          <span>Женский</span>
        </label>
      </div>
    </div>

    <div class="filter-divider" />

    <div class="kc-field">
      <span class="kc-label">День занятий</span>
      <div class="days-grid">
        <button
          v-for="d in weekDays"
          :key="d"
          type="button"
          class="day-pill"
          :class="{ active: day === d }"
          @click="emit('update:day', day === d ? '' : d)"
        >
          {{ d }}
        </button>
      </div>
    </div>

    <div class="kc-field">
      <label class="kc-label">Время суток</label>
      <select class="kc-select" :value="timeOfDay" @change="emit('update:timeOfDay', ($event.target as HTMLSelectElement).value)">
        <option value="">Любое</option>
        <option value="morning">Утро (до 12:00)</option>
        <option value="afternoon">День (12:00–17:00)</option>
        <option value="evening">Вечер (после 17:00)</option>
      </select>
    </div>

    <div class="cat-section">
      <div class="cat-head">
        <span class="kc-label">Каталог</span>
        <button v-if="hasActiveFilters" type="button" class="reset-btn" @click="emit('reset')">
          Сбросить
        </button>
      </div>

      <ul class="cat-tree">
        <li v-for="cat in categories" :key="cat.id" class="cat-root">
          <div class="cat-row" :class="{ active: Number(categoryId) === cat.id }">
            <button type="button" class="cat-name-btn" @click="selectCategory(cat.id)">
              <span>{{ cat.name }}</span>
              <span class="cat-count">{{ cat.count }}</span>
            </button>
            <button
              v-if="cat.children?.length"
              type="button"
              class="cat-toggle"
              @click="toggleExpand(cat.id)"
            >
              {{ expanded.has(cat.id) ? '⌃' : '⌄' }}
            </button>
          </div>

          <ul v-if="cat.children?.length && expanded.has(cat.id)" class="cat-sublist">
            <li v-for="sub in cat.children" :key="sub.id">
              <button
                type="button"
                class="cat-sub-btn"
                :class="{ active: Number(categoryId) === sub.id }"
                @click="selectCategory(sub.id)"
              >
                <span>• {{ sub.name }}</span>
                <span class="cat-count">{{ sub.count }}</span>
              </button>
            </li>
          </ul>
        </li>
      </ul>
    </div>
  </aside>
</template>

<script setup lang="ts">
const props = defineProps<{
  categories: any[]
  age: string
  gender: string
  categoryId: string
  day: string
  timeOfDay: string
}>()

const emit = defineEmits<{
  'update:age': [val: string]
  'update:gender': [val: string]
  'update:categoryId': [val: string]
  'update:day': [val: string]
  'update:timeOfDay': [val: string]
  reset: []
}>()

const weekDays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
const expanded = ref<Set<number>>(new Set())

watch(
  () => props.categories,
  (list) => {
    if (list?.length && expanded.value.size === 0) {
      list.slice(0, 2).forEach((c) => expanded.value.add(c.id))
    }
  },
  { immediate: true }
)

const maleChecked = computed(() => props.gender === '' || props.gender === 'MALE')
const femaleChecked = computed(() => props.gender === '' || props.gender === 'FEMALE')
const hasActiveFilters = computed(() =>
  Boolean(props.age || props.gender || props.categoryId || props.day || props.timeOfDay)
)
function toggleGender(side: 'MALE' | 'FEMALE', checked: boolean) {
  const nextMale = side === 'MALE' ? checked : maleChecked.value
  const nextFemale = side === 'FEMALE' ? checked : femaleChecked.value
  if (nextMale && nextFemale) emit('update:gender', '')
  else if (nextMale) emit('update:gender', 'MALE')
  else if (nextFemale) emit('update:gender', 'FEMALE')
  else emit('update:gender', '')
}

function toggleExpand(id: number) {
  const next = new Set(expanded.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  expanded.value = next
}

function selectCategory(id: number) {
  emit('update:categoryId', Number(props.categoryId) === id ? '' : String(id))
}
</script>

<style scoped>
.filter-box {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.gender-row {
  display: flex;
  gap: 16px;
}

.check-item {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 13px;
  cursor: pointer;
}

.check-item input {
  accent-color: var(--kc-primary);
  width: 15px;
  height: 15px;
}

.filter-divider {
  height: 1px;
  background: var(--kc-divider);
}

.cat-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.reset-btn {
  border: none;
  background: none;
  color: var(--kc-accent);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.cat-tree, .cat-sublist {
  list-style: none;
  margin: 0;
  padding: 0;
}

.cat-tree {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.cat-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-radius: 6px;
  padding: 4px 6px;
}

.cat-row.active, .cat-sub-btn.active {
  background: var(--kc-primary-soft);
  color: var(--kc-primary);
  font-weight: 600;
}

.cat-name-btn {
  flex: 1;
  border: none;
  background: none;
  text-align: left;
  font-size: 13px;
  color: inherit;
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  padding: 2px 0;
}

.cat-count {
  font-size: 12px;
  color: var(--kc-accent);
  font-weight: 600;
}

.cat-toggle {
  border: none;
  background: none;
  color: var(--kc-muted);
  cursor: pointer;
  font-size: 13px;
  padding: 2px 6px;
}

.cat-sublist {
  padding-left: 14px;
  margin-top: 4px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.cat-sub-btn {
  width: 100%;
  border: none;
  background: none;
  text-align: left;
  font-size: 12px;
  color: var(--kc-muted);
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 6px;
  border-radius: 5px;
  cursor: pointer;
}

.cat-sub-btn:hover {
  color: var(--kc-primary);
}

.days-grid { display: flex; flex-wrap: wrap; gap: 6px; }
.day-pill { padding: 5px 9px; border-radius: 5px; border: 1px solid var(--kc-border); background: var(--kc-white); font-size: 12px; cursor: pointer; }
.day-pill.active { background: var(--kc-primary); border-color: var(--kc-primary); color: var(--kc-white); font-weight: 600; }
</style>