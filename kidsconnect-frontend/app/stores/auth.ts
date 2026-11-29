import { defineStore } from 'pinia'

export interface AuthUser {
  id: number
  email: string
  fullName: string
  phone: string | null
  city: string
  role: 'PARENT' | 'ORGANIZER' | 'ADMIN'
}

export interface ChildProfile {
  id: number
  name: string
  birthDate: string
  age: number
  gender: 'ANY' | 'MALE' | 'FEMALE'
  lat: number | null
  lng: number | null
  interests: Array<{ id: number; name: string; slug: string }>
}

export interface NotificationItem {
  id: number
  type: string
  title: string
  message: string
  linkUrl: string | null
  isRead: boolean
  createdAt: string
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as AuthUser | null,
    children: [] as ChildProfile[],
    unreadNotifications: 0,
    notifications: [] as NotificationItem[],
    loaded: false
  }),
  getters: {
    isLoggedIn: (state) => Boolean(state.user),
    isOrganizer: (state) => state.user?.role === 'ORGANIZER' || state.user?.role === 'ADMIN'
  },
  actions: {
    async fetchMe() {
      try {
        const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined
        const data = await $fetch<{
          user: AuthUser | null
          children: ChildProfile[]
          unreadNotifications: number
        }>('/api/auth/me', { headers })
        this.user = data.user
        this.children = data.children || []
        this.unreadNotifications = data.unreadNotifications || 0
      } catch {
        this.user = null
        this.children = []
        this.unreadNotifications = 0
      } finally {
        this.loaded = true
      }
    },

    async login(email: string, password: string) {
      await $fetch('/api/auth/login', {
        method: 'POST',
        body: { email, password }
      })
      await this.fetchMe()
    },

    async register(payload: {
      email: string
      password: string
      fullName: string
      phone?: string
      role: 'PARENT' | 'ORGANIZER'
      consentAccepted: boolean
    }) {
      await $fetch('/api/auth/register', {
        method: 'POST',
        body: payload
      })
      await this.fetchMe()
    },

    async logout() {
      await $fetch('/api/auth/logout', { method: 'POST' })
      this.user = null
      this.children = []
      this.notifications = []
      this.unreadNotifications = 0
    },

    async fetchNotifications() {
      if (!this.user) return
      const data = await $fetch<{ notifications: NotificationItem[]; unreadCount: number }>('/api/notifications')
      this.notifications = data.notifications
      this.unreadNotifications = data.unreadCount
    },

    async markNotificationRead(id: number) {
      await $fetch(`/api/notifications/${id}/read`, { method: 'PATCH' })
      const item = this.notifications.find((n) => n.id === id)
      if (item && !item.isRead) {
        item.isRead = true
        this.unreadNotifications = Math.max(0, this.unreadNotifications - 1)
      }
    },

    async markAllNotificationsRead() {
      await $fetch('/api/notifications/read-all', { method: 'POST' })
      this.notifications.forEach((n) => { n.isRead = true })
      this.unreadNotifications = 0
    }
  }
})