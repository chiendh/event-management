import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import { Pool } from 'pg'
import { PrismaPg } from '@prisma/adapter-pg'

const connectionString = `${process.env.DATABASE_URL}`
const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log('🌱 Starting database seed...')

  // Clean up existing data
  await prisma.submissionVote.deleteMany()
  await prisma.submissionLucky.deleteMany()
  await prisma.contestType.deleteMany()
  await prisma.event.deleteMany()
  await prisma.user.deleteMany()

  console.log('✅ Cleaned up existing data')

  // Create test users
  const adminUser = await prisma.user.create({
    data: {
      ldapUsername: 'admin',
      fullName: 'Admin User',
      email: 'admin@htsc.com.vn',
      department: 'IT',
      isAdmin: true,
    },
  })

  // Create dummy users
  const users = await Promise.all([
    prisma.user.create({ data: { ldapUsername: 'nguyen.van.a', fullName: 'Nguyễn Văn A', email: 'a@htsc.com.vn', department: 'Sales' } }),
    prisma.user.create({ data: { ldapUsername: 'tran.thi.b', fullName: 'Trần Thị B', email: 'b@htsc.com.vn', department: 'Marketing' } }),
    prisma.user.create({ data: { ldapUsername: 'le.van.c', fullName: 'Lê Văn C', email: 'c@htsc.com.vn', department: 'HR' } }),
    prisma.user.create({ data: { ldapUsername: 'pham.thi.d', fullName: 'Phạm Thị D', email: 'd@htsc.com.vn', department: 'Finance' } }),
    prisma.user.create({ data: { ldapUsername: 'hoang.van.e', fullName: 'Hoàng Văn E', email: 'e@htsc.com.vn', department: 'IT' } }),
  ])

  console.log(`✅ Created test users`)

  // Create event 2026
  const event2026 = await prisma.event.create({
    data: {
      year: 2026,
      title: 'Tiệc Tất Niên HTSC 2026',
      description: 'A Night of Excellence',
      bannerUrl: null, // No image in seed
      status: 'ACTIVE',
      eventDate: new Date('2026-12-15T18:30:00'),
      contests: {
        create: [
          { typeName: 'LUCKY_DRAW', title: 'Grand Raffle', isOpen: true },
          { typeName: 'FAVORITE_EMPLOYEE', title: 'Most Liked Employee', isOpen: true },
        ],
      },
    },
    include: { contests: true },
  })
  console.log(`✅ Created event: ${event2026.title}`)

  // Create event 2025 (archived)
  const event2025 = await prisma.event.create({
    data: {
      year: 2025,
      title: 'Tiệc Tất Niên HTSC 2025',
      status: 'ARCHIVED',
      contests: {
        create: [
          { typeName: 'LUCKY_DRAW', title: 'Lucky Draw 2025', isOpen: false },
        ],
      },
    },
  })

  // Mock Submissions
  const luckyDrawContest = event2026.contests.find((c: any) => c.typeName === 'LUCKY_DRAW')
  const votingContest = event2026.contests.find((c: any) => c.typeName === 'FAVORITE_EMPLOYEE')

  if (luckyDrawContest) {
    // Lucky Draw Entries
    await Promise.all(
      users.slice(0, 3).map((user, index) =>
        prisma.submissionLucky.create({
          data: {
            userId: user.id,
            contestId: luckyDrawContest.id,
            linkUrl: `https://facebook.com/share/post-${index}`,
            luckyNumber: 10 + index,
          },
        })
      )
    )
  }

  if (votingContest) {
    // Voting Entries
    await prisma.submissionVote.createMany({
      data: [
        { voterId: users[0].id, candidateId: users[1].id, contestId: votingContest.id, message: "Best!" },
        { voterId: users[1].id, candidateId: users[2].id, contestId: votingContest.id, message: "Cool!" },
        { voterId: users[2].id, candidateId: users[1].id, contestId: votingContest.id, message: "Nice!" },
      ]
    })
  }

  console.log('✅ Seed data created successfully')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
