<template>
  <div class="auth-wrap">
    <div class="kc-card auth-card">
      <h1>Вход в KidsConnect</h1>
      <p class="auth-sub">Управляйте заявками, профилями детей и рекомендациями</p>

      <form class="auth-form" @submit.prevent="onSubmit">
        <div class="kc-field">
          <label class="kc-label">Email</label>
          <input v-model="email" type="email" class="kc-input" placeholder="parent@kidsconnect.ru" required />
        </div>
        <div class="kc-field">
          <label class="kc-label">Пароль</label>
          <input v-model="password" type="password" class="kc-input" placeholder="••••••" required />
        </div>

        <div v-if="errorMsg" class="kc-alert-error">{{ errorMsg }}</div>

        <button type="submit" class="kc-btn kc-btn-primary full-btn" :disabled="loading">
          {{ loading ? 'Входим...' : 'Войти' }}
        </button>
      </form>

      <div class="demo-box">
        <strong>Демо-доступы (пароль: 123456):</strong>
        <div class="demo-btns">
          <button type="button" class="kc-btn kc-btn-secondary" @click="fillDemo('parent@kidsconnect.ru')">
            Родитель
          </button>
          <button type="button" class="kc-btn kc-btn-secondary" @click="fillDemo('coach@kidsconnect.ru')">
            Педагог
          </button>
        </div>
      </div>

      <p class="auth-foot">
        Нет аккаунта? <NuxtLink to="/register" class="auth-link">Зарегистрироваться</NuxtLink>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const email = ref('')
const password = ref('')
const errorMsg = ref('')
const loading = ref(false)

function fillDemo(demoEmail: string) {
  email.value = demoEmail
  password.value = '123456'
}

async function onSubmit() {
  errorMsg.value = ''
  loading.value = true
  try {
    await auth.login(email.value, password.value)
    const target = typeof route.query.redirect === 'string' ? route.query.redirect : '/cabinet'
    await router.push(target)
  } catch (err: any) {
    errorMsg.value = err?.data?.statusMessage || 'Неверный email или пароль'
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
  margin: 0 0 20px;
  color: var(--kc-muted);
  font-size: 13px;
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

.demo-box {
  margin-top: 18px;
  padding: 12px;
  background: var(--kc-subtle);
  border-radius: 8px;
  font-size: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.demo-btns {
  display: flex;
  gap: 8px;
}

.demo-btns > button {
  flex: 1;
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
</style>