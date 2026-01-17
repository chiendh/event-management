---
title: "HTSC Event Portal"
description: "Internal portal for HTSC Year End Party with Lucky Draw & Voting"
status: pending
priority: P1
effort: 28h
branch: main
tags: [nextjs, ldap, voting, event-portal, realtime, bento-ui]
created: 2026-01-17
---

# HTSC Event Portal - Implementation Plan (Updated with Designs)

## Tổng quan
Xây dựng web portal nội bộ cho phép nhân viên HTSC tham gia sự kiện Tất niên.
**Design Concept**: "Luxury & Elegant" với tông màu Dark Teal (#107058) + Gold (#C5A059). Layout sử dụng Bento Grid và Glassmorphism.
Admin Portal sử dụng Clean Light/Dark mode với Sidebar navigation.

## Tech Stack
| Layer | Technology |
|-------|------------|
| Frontend | Next.js 14 (App Router), React 18, TailwindCSS |
| Design | Epilogue Font (User), Manrope Font (Admin), Bento Grid, Glassmorphism |
| Auth | NextAuth.js + ldapjs |
| Backend | Next.js API Routes, Server Actions |
| Database | PostgreSQL + Prisma ORM |
| Realtime | Socket.IO (recommended for Voting Leaderboard) |

## Dependency Graph
```
┌─────────────────────────────────────────────────────────────────────┐
│                         PARALLEL GROUP A                            │
├────────────────────┬────────────────────┬───────────────────────────┤
│   Phase 01         │   Phase 02         │   Phase 03                │
│   Project Setup    │   Database Schema  │   UI Design System        │
│   & Config         │   & Prisma         │   (Updated Spec)          │
└─────────┬──────────┴─────────┬──────────┴────────────┬──────────────┘
          │                    │                       │
          └────────────────────┼───────────────────────┘
                               ▼
┌─────────────────────────────────────────────────────────────────────┐
│                         SEQUENTIAL GATE 1                           │
│                    (Wait for all Phase 01-03)                       │
└─────────────────────────────────────────────────────────────────────┘
                               │
          ┌────────────────────┼────────────────────┐
          ▼                    ▼                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                         PARALLEL GROUP B                            │
├────────────────────┬────────────────────┬───────────────────────────┤
│   Phase 04         │   Phase 05         │   Phase 06                │
│   Authentication   │   Event Module     │   Contest Modules         │
│   (LDAP + Auth)    │   (Bento Home)     │   (Voting + Lucky)        │
└─────────┬──────────┴─────────┬──────────┴────────────┬──────────────┘
          │                    │                       │
          └────────────────────┼───────────────────────┘
                               ▼
┌─────────────────────────────────────────────────────────────────────┐
│                         SEQUENTIAL GATE 2                           │
│                    (Wait for all Phase 04-06)                       │
└─────────────────────────────────────────────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────────────┐
│   Phase 07: Admin Panel (Drawer Config & Reports)                  │
└─────────────────────────────────────────────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────────────┐
│   Phase 08: Integration Testing & Polish                           │
└─────────────────────────────────────────────────────────────────────┘
```

## Execution Strategy
1. **Phases 01-03**: Setup foundation. **Phase 03** cực kỳ quan trọng để match design mới.
2. **Phases 04-06**: Feature dev. **Phase 05** implement Bento Grid layout. **Phase 06** implement Live Leaderboard.
3. **Phase 07**: Admin panel với specific design UX (Right Drawer).
4. **Phase 08**: Testing.

## File Ownership & Implementation Phases

| Phase | Name | Status | Group | Specs Update | Link |
|-------|------|--------|-------|--------------|------|
| 01 | Project Setup | ⏳ Pending | A | Standard | [phase-01](./phase-01-project-setup.md) |
| 02 | Database Schema | ⏳ Pending | A | Standard | [phase-02](./phase-02-database-schema.md) |
| 03 | UI Design System | ⏳ Pending | A | **Updated Colors/Fonts** | [phase-03](./phase-03-ui-design-system.md) |
| 04 | Authentication | ⏳ Pending | B | Standard | [phase-04](./phase-04-authentication.md) |
| 05 | Event Module | ⏳ Pending | B | **Bento Grid Layout** | [phase-05](./phase-05-event-module.md) |
| 06 | Contest Modules | ⏳ Pending | B | **Leaderboard Vis** | [phase-06](./phase-06-contest-modules.md) |
| 07 | Admin Panel | ⏳ Pending | Seq | **Sidebar + Drawer** | [phase-07](./phase-07-admin-panel.md) |
| 08 | Testing | ⏳ Pending | Seq | Standard | [phase-08](./phase-08-integration-testing.md) |

## Success Criteria
- [ ] UI match 95% pixel-perfect với Designs (Màu sắc, Font, Spacing, Glass effect)
- [ ] Leaderboard hiển thị chính xác Top 1-2-3
- [ ] Countdown timer hoạt động đúng
- [ ] Admin có thể config contest qua Drawer UI

## Risk Assessment
| Risk | Impact | Mitigation |
|------|--------|------------|
| Glassmorphism performance issues | Low | Use simple backdrops, optimized images |
| Responsive Bento Grid | Medium | Mobile-first Flex/Grid strategy |
