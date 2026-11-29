<template>
  <div class="auth-wrap">
    <div class="kc-card auth-card">
      <h1>Регистрация</h1>
      <p class="auth-sub">Выберите роль и создайте личный кабинет</p>

      <div class="role-row">
        <button type="button" class="kc-chip" :class="{ active: role === 'PARENT' }" @click="role = 'PARENT'">
          Я родитель
        </button>
        <button type="button" class="kc-chip" :class="{ active: role === 'ORGANIZER' }" @click="role = 'ORGANIZER'">
          Я педагог / руководитель
        </button>
      </div>

      <form class="auth-form" @submit.prevent="onSubmit">
        <div class="kc-field">
          <label class="kc-label">ФИО</label>
          <input v-model="fullName" class="kc-input" placeholder="Иванова Анна Сергеевна" required />
        </div>
        <div class="kc-field">
          <label class="kc-label">Телефон</label>
          <input v-model="phone" class="kc-input" placeholder="+7 (999) 123-45-67" />
        </div>
        <div class="kc-field">
          <label class="kc-label">Email</label>
          <input v-model="email" type="email" class="kc-input" placeholder="anna@example.com" required />
        </div>
        <div class="kc-field">
          <label class="kc-label">Пароль (от 6 символов)</label>
          <input v-model="password" type="password" class="kc-input" minlength="6" required />
        </div>

        <div class="consent-block">
          <label class="consent-label">
            <input v-model="consentAccepted" type="checkbox" required />
            <span>
              Я согласен(на) на
              <button type="button" class="consent-toggle" @click="showConsent = !showConsent">
                обработку персональных данных
              </button>
              (ФЗ-152)
            </span>
          </label>
          <p v-if="showConsent" class="consent-text">
            Регистрируясь в сервисе KidsConnect, я даю согласие на обработку указанных персональных данных
            (ФИО, email, номер телефона, данные о детях) в целях поиска кружков, оформления онлайн-заявок
            и направления уведомлений о статусе записи.
          </p>
        </div>

        <div v-if="errorMsg" class="kc-alert-error">{{ errorMsg }}</div>

<button type="submit" class="kc-btn kc-btn-primary full-btn" :disabled="loading || !consentAccepted">
            {{ loading ? 'Создаём аккаунт...' : 'Зарегистрироваться' }}
        </button>
      </form>

      <p class="auth-foot">
        Уже есть аккаунт? <NuxtLink to="/login" class="auth-link">Войти</NuxtLink>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

const role = ref<'PARENT' | 'ORGANIZER'>('PARENT')
const fullName = ref('')
const phone = ref('')
const email = ref('')
const password = ref('')
const errorMsg = ref('')
const loading = ref(false)
const consentAccepted = ref(false)
const showConsent = ref(false)

async function onSubmit() {
  errorMsg.value = ''
  loading.value = true
  if (!consentAccepted.value) {
    errorMsg.value = 'Необходимо подтвердить согласие на обработку персональных данных'
    return
  }
  try {
    await auth.register({
      email: email.value,
      password: password.value,
      fullName: fullName.value,
      phone: phone.value,
      role: role.value,
      consentAccepted: consentAccepted.value
    })
    const target = typeof route.query.redirect === 'string' ? route.query.redirect : '/cabinet'
    await router.push(target)
  } catch (err: any) {
    errorMsg.value = err?.data?.statusMessage || 'Не удалось создать аккаунт'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.auth-wrap {
  display: flex;
  justify-content: center;
  padding: 24px 16px;
}

.auth-card {
  width: 100%;
  max-width: 440px;
  padding: 28px;
}

.auth-card h1 {
  margin: 0 0 6px;
  font-size: 22px;
}

.auth-sub {
  margin: 0 0 16px;
  color: var(--kc-muted);
  font-size: 13px;
}

.role-row {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.full-btn {
  width: 100%;
  padding: 11px;
}

.auth-foot {
  margin: 18px 0 0;
  text-align: center;
  font-size: 13px;
  color: var(--kc-muted);
}

.auth-link {
  color: var(--kc-primary);
  font-weight: 600;
}

.consent-block { display: flex; flex-direction: column; gap: 6px; }
.consent-label { display: flex; align-items: flex-start; gap: 8px; font-size: 12px; color: var(--kc-muted); cursor: pointer; }
.consent-label input { accent-color: var(--kc-primary); margin-top: 2px; width: 15px; height: 15px; flex-shrink: 0; }
.consent-toggle { border: none; background: none; padding: 0; color: var(--kc-primary); font-weight: 600; font-size: 12px; text-decoration: underline; cursor: pointer; }
.consent-text { margin: 0; padding: 10px 12px; background: var(--kc-subtle); border-radius: 6px; font-size: 11px; color: var(--kc-muted); line-height: 1.5; }
</style>