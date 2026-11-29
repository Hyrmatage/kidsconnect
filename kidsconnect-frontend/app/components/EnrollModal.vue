<template>
  <div class="kc-modal-backdrop" @click.self="emit('close')">
    <div class="kc-modal">
      <div class="modal-head">
        <h2>{{ submitted ? 'Заявка отправлена!' : 'Запись в кружок' }}</h2>
        <button type="button" class="close-btn" @click="emit('close')">✕</button>
      </div>

      <div v-if="submitted" class="success-box">
        <div class="success-icon">✓</div>
        <p class="success-text">
          Заявка на запись в «{{ club.title }}» передана педагогу. Уведомление об изменении статуса придёт в личный кабинет.
        </p>
        <div class="success-actions">
          <NuxtLink to="/cabinet" class="kc-btn kc-btn-primary" @click="emit('close')">
            Перейти в мои заявки
          </NuxtLink>
          <button type="button" class="kc-btn kc-btn-secondary" @click="emit('close')">Закрыть</button>
        </div>
      </div>

      <div v-else-if="!auth.isLoggedIn" class="auth-prompt">
        <p>Пожалуйста, зайдите в аккаунт или зарегистрируйте его, чтобы записаться в кружок.</p>
        <div class="success-actions">
          <NuxtLink :to="`/login?redirect=/clubs/${club.id}`" class="kc-btn kc-btn-primary">
            Войти
          </NuxtLink>
          <NuxtLink :to="`/register?redirect=/clubs/${club.id}`" class="kc-btn kc-btn-secondary">
            Зарегистрироваться
          </NuxtLink>
        </div>
      </div>

      <form v-else class="enroll-form" @submit.prevent="submit">
        <div class="club-summary">
          <strong>{{ club.title }}</strong>
          <span>{{ club.venueName }} • {{ club.isFree ? 'Бесплатно' : `${club.priceAmount} руб. / ${club.priceUnit || 'мес.'}` }}</span>
        </div>

        <div class="kc-field">
          <span class="kc-label">Выберите ребёнка</span>
          <div class="kids-chips">
            <button
              v-for="child in auth.children"
              :key="child.id"
              type="button"
              class="kc-chip"
              :class="{ active: !addNewChild && selectedChildId === child.id }"
              @click="selectExistingChild(child.id)"
            >
              {{ child.name }}, {{ child.age }} лет
            </button>
            <button
              type="button"
              class="kc-chip"
              :class="{ active: addNewChild }"
              @click="addNewChild = true"
            >
              + Новый ребёнок
            </button>
          </div>
        </div>

        <div v-if="addNewChild" class="new-child-box">
          <div class="kc-field">
            <label class="kc-label">Имя ребёнка</label>
            <input v-model="newChildName" class="kc-input" placeholder="Например, Иван" required />
          </div>
          <div class="two-col">
            <div class="kc-field">
              <label class="kc-label">Дата рождения</label>
              <input v-model="newChildBirthDate" type="date" class="kc-input" required />
            </div>
            <div class="kc-field">
              <label class="kc-label">Пол</label>
              <select v-model="newChildGender" class="kc-select">
                <option value="MALE">Мужской</option>
                <option value="FEMALE">Женский</option>
              </select>
            </div>
          </div>
        </div>

        <div class="kc-field">
          <label class="kc-label">Группа</label>
          <select v-model.number="selectedGroupId" class="kc-select" required>
            <option v-for="g in club.groups" :key="g.id" :value="g.id">
              {{ g.title }} — {{ g.coachName }} (свободно {{ Math.max(0, g.capacity - g.enrolledCount) }} из {{ g.capacity }})
            </option>
          </select>
        </div>

        <div v-if="activeSchedules.length" class="kc-field">
          <span class="kc-label">Удобное время занятий</span>
          <div class="slots-pick">
            <button
              v-for="s in activeSchedules"
              :key="s.id"
              type="button"
              class="slot-btn"
              :class="{ active: selectedScheduleId === s.id }"
              @click="selectedScheduleId = s.id"
            >
              {{ s.daysOfWeek.join(', ') }} • {{ s.startTime }}–{{ s.endTime }}
            </button>
          </div>
        </div>

        <div class="kc-field">
          <label class="kc-label">Телефон родителя для связи</label>
          <input v-model="parentPhone" class="kc-input" placeholder="+7 (999) 123-45-67" required />
        </div>

        <div class="kc-field">
          <label class="kc-label">Комментарий педагогу (необязательно)</label>
          <textarea v-model="comment" class="kc-textarea" placeholder="Пожелания, уровень подготовки, справки..." />
        </div>

        <div v-if="errorMsg" class="kc-alert-error">{{ errorMsg }}</div>

        <button type="submit" class="kc-btn kc-btn-primary submit-btn" :disabled="submitting">
          {{ submitting ? 'Отправляем...' : 'Отправить заявку' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ club: any }>()
const emit = defineEmits<{ close: []; enrolled: [] }>()

const auth = useAuthStore()

const selectedChildId = ref<number | null>(auth.children[0]?.id ?? null)
const addNewChild = ref(auth.children.length === 0)
const newChildName = ref('')
const newChildBirthDate = ref('2016-05-01')
const newChildGender = ref<'MALE' | 'FEMALE'>('MALE')

const selectedGroupId = ref<number>(props.club.groups?.[0]?.id ?? 0)
const selectedScheduleId = ref<number | null>(props.club.groups?.[0]?.schedules?.[0]?.id ?? null)
const parentPhone = ref(auth.user?.phone || '+7 ')
const comment = ref('')

const submitting = ref(false)
const submitted = ref(false)
const errorMsg = ref('')

const activeSchedules = computed(() => {
  const g = props.club.groups?.find((x: any) => x.id === selectedGroupId.value)
  return g?.schedules || []
})

watch(selectedGroupId, () => {
  selectedScheduleId.value = activeSchedules.value[0]?.id ?? null
})

function selectExistingChild(id: number) {
  addNewChild.value = false
  selectedChildId.value = id
}

async function submit() {
  errorMsg.value = ''
  submitting.value = true
  try {
    await $fetch('/api/enrollments', {
      method: 'POST',
      body: {
        groupId: selectedGroupId.value,
        scheduleId: selectedScheduleId.value,
        childId: addNewChild.value ? undefined : selectedChildId.value,
        newChild: addNewChild.value
          ? { name: newChildName.value, birthDate: newChildBirthDate.value, gender: newChildGender.value }
          : undefined,
        parentPhone: parentPhone.value,
        comment: comment.value
      }
    })
    await auth.fetchMe()
    submitted.value = true
    emit('enrolled')
  } catch (err: any) {
    errorMsg.value = err?.data?.statusMessage || err?.statusMessage || 'Не удалось отправить заявку'
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.modal-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.modal-head h2 {
  margin: 0;
  font-size: 19px;
}

.close-btn {
  border: none;
  background: none;
  font-size: 18px;
  color: var(--kc-muted);
  cursor: pointer;
}

.club-summary {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 12px;
  background: var(--kc-subtle);
  border-radius: 6px;
  font-size: 13px;
}

.club-summary span {
  font-size: 12px;
  color: var(--kc-muted);
}

.enroll-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.kids-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.new-child-box {
  padding: 12px;
  background: var(--kc-subtle);
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.two-col {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.slots-pick {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.slot-btn {
  padding: 6px 10px;
  border-radius: 5px;
  border: 1.5px solid transparent;
  background: var(--kc-slot);
  color: var(--kc-text);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
}

.slot-btn.active {
  border-color: var(--kc-primary);
  font-weight: 600;
}

.submit-btn {
  width: 100%;
  padding: 12px;
}

.auth-prompt, .success-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 14px;
  padding: 12px 0;
}

.success-icon {
  width: 56px;
  height: 56px;
  border-radius: 28px;
  background: var(--kc-success-bg);
  color: var(--kc-success);
  font-size: 28px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.success-text {
  margin: 0;
  color: var(--kc-muted);
  font-size: 13px;
}

.success-actions {
  display: flex;
  gap: 10px;
  width: 100%;
  justify-content: center;
}
</style>