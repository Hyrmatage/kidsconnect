import { prisma } from './prisma'

export async function runInTransaction<T>(fn: (tx: any) => Promise<T>): Promise<T> {
  return prisma.$transaction(async (tx: any) => fn(tx))
}