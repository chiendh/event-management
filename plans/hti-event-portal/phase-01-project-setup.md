---
phase: 01
title: Project Setup & Configuration
status: pending
parallel_group: A
effort: 2h
---

# Phase 01: Project Setup & Configuration

## Context Links
- Parent: [plan.md](./plan.md)
- Dependencies: None (foundation phase)
- Research: N/A

## Parallelization Info
- **Group**: A (Foundation)
- **Can run with**: Phase 02, Phase 03
- **Blocks**: Phase 04, 05, 06 (must complete before)

## Overview
| Field | Value |
|-------|-------|
| Date | 2026-01-17 |
| Priority | P1 |
| Implementation Status | ⏳ Pending |
| Review Status | Not Started |

## Key Insights
- Next.js 14 với App Router là standard hiện tại
- TypeScript bắt buộc cho maintainability
- Environment variables cần setup sớm cho LDAP config

## Requirements
1. Initialize Next.js 14 project với TypeScript
2. Setup ESLint, Prettier configuration
3. Cấu hình environment variables
4. Setup base project structure
5. Install core dependencies

## Architecture
```
/src
├── app/                    # Next.js App Router
│   ├── (auth)/            # Auth routes (login)
│   ├── (main)/            # Main app routes
│   ├── admin/             # Admin routes
│   └── api/               # API routes
├── components/            # React components
│   ├── ui/               # Base UI components
│   ├── events/           # Event-specific
│   ├── contests/         # Contest-specific
│   └── admin/            # Admin-specific
├── lib/                  # Utilities & configs
├── hooks/                # Custom React hooks
├── types/                # TypeScript types
└── styles/               # Global styles
```

## File Ownership (Exclusive)
```
/
├── package.json           ✅ OWNED
├── package-lock.json      ✅ OWNED
├── next.config.ts         ✅ OWNED
├── tsconfig.json          ✅ OWNED
├── .env.example           ✅ OWNED
├── .env.local             ✅ OWNED
├── .eslintrc.json         ✅ OWNED
├── .prettierrc            ✅ OWNED
├── .gitignore             ✅ OWNED
└── /src
    ├── lib/
    │   ├── utils.ts       ✅ OWNED
    │   └── constants.ts   ✅ OWNED
    ├── types/
    │   └── index.ts       ✅ OWNED
    └── app/
        ├── layout.tsx     ✅ OWNED
        └── page.tsx       ✅ OWNED (placeholder)
```

## Implementation Steps

### Step 1: Initialize Next.js Project
```bash
npx -y create-next-app@latest ./ --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
```

### Step 2: Install Core Dependencies
```bash
npm install next-auth ldapjs @prisma/client
npm install -D prisma @types/ldapjs
```

### Step 3: Configure Environment Variables
Create `.env.example`:
```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/hti_event"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"

# LDAP Configuration
LDAP_URL="ldap://ldap.htsc.com:389"
LDAP_BASE_DN="dc=htsc,dc=com"
LDAP_BIND_DN="cn=admin,dc=htsc,dc=com"
LDAP_BIND_PASSWORD="admin-password"
```

### Step 4: Setup Project Structure
Create folders và base files như Architecture section

### Step 5: Configure ESLint & Prettier
Update `.eslintrc.json` với rules phù hợp

## Todo List
- [ ] Run create-next-app
- [ ] Install dependencies
- [ ] Create .env.example và .env.local
- [ ] Setup folder structure
- [ ] Configure ESLint/Prettier
- [ ] Create base utility files
- [ ] Test dev server runs correctly

## Success Criteria
- [ ] `npm run dev` chạy thành công
- [ ] TypeScript compilation không lỗi
- [ ] ESLint pass
- [ ] Folder structure đúng như spec
- [ ] Environment variables có template

## Conflict Prevention
- Phase này chỉ tạo foundation files
- Không touch `/prisma/` (owned by Phase 02)
- Không touch `/src/components/ui/` (owned by Phase 03)
- Các file trong `/src/lib/` chỉ là utilities, không liên quan auth

## Risk Assessment
| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| npm install fails | Low | Medium | Retry, check network |
| Version conflicts | Low | Low | Use exact versions |

## Security Considerations
- .env files trong .gitignore
- Không commit real credentials
- NEXTAUTH_SECRET phải strong random
