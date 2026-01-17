---
phase: 02
title: Database Schema & Prisma
status: pending
parallel_group: A
effort: 3h
---

# Phase 02: Database Schema & Prisma

## Context Links
- Parent: [plan.md](./plan.md)
- Dependencies: None (foundation phase)
- Research: N/A

## Parallelization Info
- **Group**: A (Foundation)
- **Can run with**: Phase 01, Phase 03
- **Blocks**: Phase 04, 05, 06 (must complete before)

## Overview
| Field | Value |
|-------|-------|
| Date | 2026-01-17 |
| Priority | P1 |
| Implementation Status | ⏳ Pending |
| Review Status | Not Started |

## Key Insights
- PostgreSQL cho reliability và atomic operations
- Prisma ORM cho type-safe queries
- Schema cần support multi-year events
- Soft delete cho data integrity

## Requirements
1. Setup Prisma với PostgreSQL
2. Define schema cho Users, Events, Contests, Submissions
3. Create migrations
4. Seed data cho testing
5. Setup database connection utility

## Architecture

### Entity Relationship Diagram
```
┌─────────────┐       ┌─────────────┐
│   Users     │       │   Events    │
├─────────────┤       ├─────────────┤
│ id          │       │ id          │
│ ldapUsername│       │ year        │
│ fullName    │       │ title       │
│ email       │       │ description │
│ department  │       │ bannerUrl   │
│ isAdmin     │       │ status      │
│ createdAt   │       │ createdAt   │
└──────┬──────┘       └──────┬──────┘
       │                     │
       │    ┌────────────────┘
       │    │
       ▼    ▼
┌─────────────────────┐
│   ContestTypes      │
├─────────────────────┤
│ id                  │
│ eventId (FK)        │
│ typeName            │
│ isOpen              │
│ startTime           │
│ endTime             │
└──────┬──────────────┘
       │
       ├───────────────────┐
       ▼                   ▼
┌─────────────────┐  ┌─────────────────┐
│ SubmissionLucky │  │ SubmissionVote  │
├─────────────────┤  ├─────────────────┤
│ id              │  │ id              │
│ userId (FK)     │  │ voterId (FK)    │
│ contestId (FK)  │  │ candidateId (FK)│
│ linkUrl         │  │ contestId (FK)  │
│ luckyNumber     │  │ message         │
│ createdAt       │  │ createdAt       │
└─────────────────┘  └─────────────────┘
```

## File Ownership (Exclusive)
```
/prisma
├── schema.prisma      ✅ OWNED
├── migrations/        ✅ OWNED
└── seed.ts            ✅ OWNED

/src/lib
└── db.ts              ✅ OWNED
```

## Implementation Steps

### Step 1: Initialize Prisma
```bash
npx prisma init
```

### Step 2: Define Schema
```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id            String   @id @default(cuid())
  ldapUsername  String   @unique
  fullName      String
  email         String?
  department    String?
  isAdmin       Boolean  @default(false)
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  luckySubmissions SubmissionLucky[]
  votesGiven       SubmissionVote[]  @relation("Voter")
  votesReceived    SubmissionVote[]  @relation("Candidate")
}

enum EventStatus {
  ACTIVE
  ARCHIVED
  DISABLED
}

model Event {
  id          String      @id @default(cuid())
  year        Int         @unique
  title       String
  description String?
  bannerUrl   String?
  agenda      String?
  location    String?
  eventDate   DateTime?
  status      EventStatus @default(DISABLED)
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt

  contests ContestType[]
}

enum ContestTypeName {
  LUCKY_DRAW
  FAVORITE_EMPLOYEE
}

model ContestType {
  id        String          @id @default(cuid())
  eventId   String
  typeName  ContestTypeName
  title     String
  isOpen    Boolean         @default(false)
  startTime DateTime?
  endTime   DateTime?
  createdAt DateTime        @default(now())
  updatedAt DateTime        @updatedAt

  event            Event             @relation(fields: [eventId], references: [id])
  luckySubmissions SubmissionLucky[]
  voteSubmissions  SubmissionVote[]

  @@unique([eventId, typeName])
}

model SubmissionLucky {
  id          String   @id @default(cuid())
  userId      String
  contestId   String
  linkUrl     String
  luckyNumber Int
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user    User        @relation(fields: [userId], references: [id])
  contest ContestType @relation(fields: [contestId], references: [id])

  @@unique([userId, contestId])
}

model SubmissionVote {
  id          String   @id @default(cuid())
  voterId     String
  candidateId String
  contestId   String
  message     String?
  createdAt   DateTime @default(now())

  voter     User        @relation("Voter", fields: [voterId], references: [id])
  candidate User        @relation("Candidate", fields: [candidateId], references: [id])
  contest   ContestType @relation(fields: [contestId], references: [id])

  @@unique([voterId, contestId])
}
```

### Step 3: Create Database Connection Utility
```typescript
// src/lib/db.ts
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

### Step 4: Create Seed File
```typescript
// prisma/seed.ts
import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
  // Create test event
  const event2026 = await prisma.event.create({
    data: {
      year: 2026,
      title: 'Tiệc Tất Niên HTSC 2026',
      description: 'Sự kiện tất niên công ty năm 2026',
      status: 'ACTIVE',
      contests: {
        create: [
          {
            typeName: 'LUCKY_DRAW',
            title: 'Người May Mắn Nhất',
            isOpen: true,
          },
          {
            typeName: 'FAVORITE_EMPLOYEE',
            title: 'Nhân Viên Được Yêu Thích Nhất',
            isOpen: true,
          },
        ],
      },
    },
  })
  console.log('Seeded event:', event2026)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
```

### Step 5: Run Migrations
```bash
npx prisma migrate dev --name init
npx prisma generate
npx prisma db seed
```

## Todo List
- [ ] Initialize Prisma
- [ ] Define complete schema
- [ ] Create db.ts utility
- [ ] Create seed file
- [ ] Run initial migration
- [ ] Generate Prisma client
- [ ] Seed test data
- [ ] Verify with Prisma Studio

## Success Criteria
- [ ] `npx prisma studio` shows all tables
- [ ] Relations work correctly
- [ ] Seed data visible in database
- [ ] TypeScript types generated

## Conflict Prevention
- Only touches `/prisma/` directory
- Only owns `/src/lib/db.ts`
- Other lib files owned by Phase 01

## Risk Assessment
| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| PostgreSQL not available | Medium | High | Use Docker or cloud DB |
| Migration conflicts | Low | Medium | Clean migrations |
| Schema design issues | Medium | Medium | Review before implement |

## Security Considerations
- Database credentials in .env only
- No raw SQL, use Prisma parameterized queries
- Proper indexing for performance
