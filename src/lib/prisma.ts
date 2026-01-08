import { PrismaClient } from '@prisma/client'

declare global {
  var prisma: PrismaClient | undefined
}

const prismaClientSingleton = () => {
  return new PrismaClient({
    // Optimize for Supabase connection
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
    datasources: {
      db: {
        url: process.env.POSTGRES_PRISMA_URL || process.env.DATABASE_URL
      }
    }
  })
}

// Use singleton pattern for BOTH dev and production
// This prevents creating new connections on every request
const client = global.prisma || prismaClientSingleton()

// Cache globally in both environments
global.prisma = client

export default client