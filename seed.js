import { PrismaClient, WorkspaceRole, TicketStatus } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  await prisma.auditLog.deleteMany()
  await prisma.supportTicket.deleteMany()
  await prisma.trade.deleteMany()
  await prisma.membership.deleteMany()
  await prisma.user.deleteMany()
  await prisma.carbonCredit.deleteMany()
  await prisma.carbonProject.deleteMany()
  await prisma.organization.deleteMany()

  const org = await prisma.organization.create({
    data: { name: 'Northstar Foods', slug: 'northstar-foods' },
  })

  const user = await prisma.user.create({
    data: {
      name: 'Ava Morgan',
      email: 'demo@carbonx.app',
      passwordHash: await bcrypt.hash('demo1234', 10),
      avatar: 'AM',
      title: 'Sustainability Lead',
      emailVerified: true,
    },
  })

  await prisma.membership.create({
    data: { organizationId: org.id, userId: user.id, role: WorkspaceRole.OWNER },
  })

  const projects = await Promise.all([
    prisma.carbonProject.create({ data: { name: 'Amazon Rainforest Conservation', country: 'Brazil', location: 'Para, Brazil', stage: 'Active issuance', registry: 'Gold Standard', sensors: 184, verification: 'Live', summary: 'Community-owned forest protection with biometric tree sampling and satellite imagery.', impact: '124,000 tCO2e verified', lead: 'GreenCanopy Cooperative' } }),
    prisma.carbonProject.create({ data: { name: 'Saharan Solar Farm', country: 'Morocco', location: 'Ouarzazate, Morocco', stage: 'Grid connected', registry: 'VCS', sensors: 68, verification: 'Live', summary: 'Solar generation verified with meter telemetry and settlement proofs.', impact: '342,000 tCO2e issued', lead: 'SunAtlas Energy' } }),
    prisma.carbonProject.create({ data: { name: 'Borneo Mangrove Restoration', country: 'Indonesia', location: 'Kalimantan, Indonesia', stage: 'Expansion', registry: 'Gold Standard', sensors: 94, verification: 'Live', summary: 'Blue carbon restoration blending shoreline resilience and verified removals.', impact: '68,000 tCO2e issued', lead: 'BlueTide Alliance' } }),
  ])

  const credits = [
    { symbol: 'CRB-AMZ', projectId: projects[0].id, type: 'Forestry', country: 'Brazil', flag: '🇧🇷', price: 18.5, change: 2.3, available: 12400, iotStatus: 'Live', vintage: 2025, standard: 'Gold Standard', description: 'Protecting 250,000 hectares of Amazon rainforest through community-led conservation and sensor-backed monitoring.', tags: ['REDD+', 'Biodiversity', 'Community'], co2Total: 124000, qualityScore: 96 },
    { symbol: 'CRB-SOL', projectId: projects[1].id, type: 'Renewable Energy', country: 'Morocco', flag: '🇲🇦', price: 12.8, change: -0.8, available: 34200, iotStatus: 'Live', vintage: 2025, standard: 'VCS', description: 'Utility-scale solar generation displacing high-carbon grid imports with continuous production telemetry.', tags: ['Solar', 'Grid', 'SDG7'], co2Total: 342000, qualityScore: 91 },
    { symbol: 'CRB-MNG', projectId: projects[2].id, type: 'Blue Carbon', country: 'Indonesia', flag: '🇮🇩', price: 24.2, change: 5.1, available: 6800, iotStatus: 'Live', vintage: 2025, standard: 'Gold Standard', description: 'Restoring critical mangrove ecosystems with satellite imaging, salinity sensors, and biomass tracking.', tags: ['Blue Carbon', 'Coastal', 'Resilience'], co2Total: 68000, qualityScore: 98 },
  ]

  const createdCredits = []
  for (const credit of credits) {
    createdCredits.push(await prisma.carbonCredit.create({ data: credit }))
  }

  await prisma.trade.create({ data: { side: 'BUY', quantity: 4200, unitPrice: 16.2, totalValue: 68040, creditId: createdCredits[0].id, userId: user.id, organizationId: org.id } })
  await prisma.trade.create({ data: { side: 'BUY', quantity: 1800, unitPrice: 21.1, totalValue: 37980, creditId: createdCredits[2].id, userId: user.id, organizationId: org.id } })

  await prisma.supportTicket.create({ data: { subject: 'Registry export for quarterly board deck', description: 'Need a board-ready export.', priority: 'High', status: TicketStatus.IN_REVIEW, organizationId: org.id, userId: user.id } })

  await prisma.auditLog.create({ data: { action: 'REGISTER', message: 'Demo workspace seeded', organizationId: org.id, userId: user.id, metadata: { seed: true } } })
}

main().finally(async () => prisma.$disconnect())
