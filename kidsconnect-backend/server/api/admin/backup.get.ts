import { prisma } from '../../utils/prisma'
import { writeAuditLog } from '../../utils/audit'

export default defineEventHandler(async () => {
  const [categories, clubs, users, children, enrollments] = await prisma.$transaction([
    prisma.category.findMany(),
    prisma.club.findMany({ include: { groups: { include: { schedules: true } } } }),
    prisma.user.findMany({ select: { id: true, email: true, fullName: true, phone: true, role: true } }),
    prisma.child.findMany(),
    prisma.enrollment.findMany()
  ])
  writeAuditLog({
    level: 'INFO',
    action: 'BACKUP_CREATE',
    entity: 'PostgreSQL',
    actorEmail: 'admin@kidsconnect.ru',
    actorRole: 'ADMIN',
    details: `Создан JSON-снимок БД: кружков=${clubs.length}, пользователей=${users.length}`
  })
  return {
    version: '1.0',
    app: 'KidsConnect',
    exportedAt: new Date().toISOString(),
    data: { categories, clubs, users, children, enrollments }
  }
})