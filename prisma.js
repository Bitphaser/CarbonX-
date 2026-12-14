import { PrismaClient } from '@prisma/client'

export const prisma = globalThis.__carbonx_prisma ?? new PrismaClient()
if (process.env.NODE_ENV !== 'production') globalThis.__carbonx_prisma = prisma
