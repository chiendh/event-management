---
phase: 08
title: Integration Testing & Polish
status: pending
parallel_group: Sequential
effort: 2h
---

# Phase 08: Integration Testing & Polish

## Context Links
- Parent: [plan.md](./plan.md)
- Dependencies: Phase 07 (all previous phases)
- Research: N/A

## Parallelization Info
- **Group**: Sequential (final phase)
- **Can run with**: None
- **Waits for**: All previous phases
- **Blocks**: None (deployment ready)

## Overview
| Field | Value |
|-------|-------|
| Date | 2026-01-17 |
| Priority | P1 |
| Implementation Status | ⏳ Pending |
| Review Status | Not Started |

## Key Insights
- End-to-end testing critical cho user flows
- Performance testing cho high concurrency scenario
- Mobile responsiveness verification
- Security audit before production

## Requirements
1. Integration tests cho all user flows
2. Mobile responsiveness testing
3. Performance optimization
4. Security hardening
5. Final UI polish

## File Ownership (Exclusive)
```
/
├── playwright.config.ts          ✅ OWNED
├── /tests
│   ├── e2e/
│   │   ├── auth.spec.ts          ✅ OWNED
│   │   ├── events.spec.ts        ✅ OWNED
│   │   ├── contests.spec.ts      ✅ OWNED
│   │   └── admin.spec.ts         ✅ OWNED
│   └── fixtures/
│       └── test-data.ts          ✅ OWNED
├── /src/app/
│   ├── loading.tsx               ✅ OWNED (global loading)
│   ├── error.tsx                 ✅ OWNED (global error)
│   └── not-found.tsx             ✅ OWNED (404 page)
└── README.md                     ✅ OWNED
```

## Implementation Steps

### Step 1: Install Testing Dependencies
```bash
npm install -D @playwright/test
npx playwright install
```

### Step 2: Playwright Configuration
```typescript
// playwright.config.ts
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'] },
    },
    {
      name: 'Mobile Safari',
      use: { ...devices['iPhone 12'] },
    },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
})
```

### Step 3: Test Fixtures
```typescript
// tests/fixtures/test-data.ts
export const testUser = {
  username: 'testuser',
  password: 'testpassword',
}

export const testAdmin = {
  username: 'admin',
  password: 'adminpassword',
}

export const testEvent = {
  year: 2026,
  title: 'Test Event 2026',
}
```

### Step 4: Auth Tests
```typescript
// tests/e2e/auth.spec.ts
import { test, expect } from '@playwright/test'
import { testUser } from '../fixtures/test-data'

test.describe('Authentication', () => {
  test('should show login page for unauthenticated users', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveURL(/.*login/)
  })

  test('should login with valid credentials', async ({ page }) => {
    await page.goto('/login')
    
    await page.fill('input[name="username"]', testUser.username)
    await page.fill('input[name="password"]', testUser.password)
    await page.click('button[type="submit"]')
    
    // Should redirect to events page
    await expect(page).not.toHaveURL(/.*login/)
  })

  test('should show error for invalid credentials', async ({ page }) => {
    await page.goto('/login')
    
    await page.fill('input[name="username"]', 'invalid')
    await page.fill('input[name="password"]', 'invalid')
    await page.click('button[type="submit"]')
    
    await expect(page.locator('text=không đúng')).toBeVisible()
  })

  test('login form should be mobile responsive', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto('/login')
    
    const form = page.locator('form')
    await expect(form).toBeVisible()
    
    const button = page.locator('button[type="submit"]')
    const box = await button.boundingBox()
    expect(box?.width).toBeGreaterThan(300) // Full width on mobile
  })
})
```

### Step 5: Events Tests
```typescript
// tests/e2e/events.spec.ts
import { test, expect } from '@playwright/test'

test.describe('Events', () => {
  test.beforeEach(async ({ page }) => {
    // Login first
    await page.goto('/login')
    await page.fill('input[name="username"]', 'testuser')
    await page.fill('input[name="password"]', 'testpassword')
    await page.click('button[type="submit"]')
    await page.waitForURL('**/*')
  })

  test('should display event banner', async ({ page }) => {
    await page.goto('/events/2026')
    
    const banner = page.locator('[class*="banner"]')
    await expect(banner).toBeVisible()
  })

  test('should show contest cards', async ({ page }) => {
    await page.goto('/events/2026')
    
    const luckyCard = page.locator('text=Người May Mắn')
    await expect(luckyCard).toBeVisible()
    
    const voteCard = page.locator('text=Yêu Thích')
    await expect(voteCard).toBeVisible()
  })

  test('should navigate to contest from event page', async ({ page }) => {
    await page.goto('/events/2026')
    
    await page.click('text=Người May Mắn')
    await expect(page).toHaveURL(/.*contests\/.*/)
  })
})
```

### Step 6: Contest Tests
```typescript
// tests/e2e/contests.spec.ts
import { test, expect } from '@playwright/test'

test.describe('Contests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login')
    await page.fill('input[name="username"]', 'testuser')
    await page.fill('input[name="password"]', 'testpassword')
    await page.click('button[type="submit"]')
    await page.waitForURL('**/*')
  })

  test.describe('Lucky Draw', () => {
    test('should submit lucky draw entry', async ({ page }) => {
      await page.goto('/events/2026')
      await page.click('text=Người May Mắn')
      
      await page.fill('input[id="linkUrl"]', 'https://example.com/my-entry')
      await page.fill('input[id="luckyNumber"]', '42')
      await page.click('button:has-text("Gửi dự thi")')
      
      await expect(page.locator('text=Bạn đã tham gia')).toBeVisible()
    })

    test('should validate URL format', async ({ page }) => {
      await page.goto('/events/2026')
      await page.click('text=Người May Mắn')
      
      await page.fill('input[id="linkUrl"]', 'not-a-url')
      await page.fill('input[id="luckyNumber"]', '42')
      await page.click('button:has-text("Gửi dự thi")')
      
      await expect(page.locator('text=không hợp lệ')).toBeVisible()
    })

    test('should validate lucky number range', async ({ page }) => {
      await page.goto('/events/2026')
      await page.click('text=Người May Mắn')
      
      const input = page.locator('input[id="luckyNumber"]')
      await expect(input).toHaveAttribute('min', '0')
      await expect(input).toHaveAttribute('max', '99')
    })
  })

  test.describe('Voting', () => {
    test('should search for employees', async ({ page }) => {
      await page.goto('/events/2026')
      await page.click('text=Yêu Thích')
      
      await page.fill('input[id="employee-search"]', 'Nguyễn')
      
      // Should show search results
      await expect(page.locator('[class*="dropdown"]')).toBeVisible()
    })

    test('should submit vote', async ({ page }) => {
      await page.goto('/events/2026')
      await page.click('text=Yêu Thích')
      
      await page.fill('input[id="employee-search"]', 'Test User')
      await page.click('text=Test User') // Select from dropdown
      
      await page.fill('textarea[id="message"]', 'Great colleague!')
      await page.click('button:has-text("Gửi bình chọn")')
      
      await expect(page.locator('text=Đã bình chọn cho')).toBeVisible()
    })
  })
})
```

### Step 7: Global Loading Component
```tsx
// src/app/loading.tsx
export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center">
        <div className="w-16 h-16 mx-auto mb-4 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-white/60">Đang tải...</p>
      </div>
    </div>
  )
}
```

### Step 8: Global Error Component
```tsx
// src/app/error.tsx
'use client'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card variant="glass" className="max-w-md text-center">
        <div className="text-6xl mb-4">😵</div>
        <h2 className="text-2xl font-semibold text-white mb-2">
          Có lỗi xảy ra
        </h2>
        <p className="text-white/60 mb-6">
          Xin lỗi, đã có lỗi xảy ra. Vui lòng thử lại.
        </p>
        <Button onClick={reset}>Thử lại</Button>
      </Card>
    </div>
  )
}
```

### Step 9: 404 Page
```tsx
// src/app/not-found.tsx
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card variant="glass" className="max-w-md text-center">
        <div className="text-6xl mb-4">🔍</div>
        <h2 className="text-2xl font-semibold text-white mb-2">
          Không tìm thấy trang
        </h2>
        <p className="text-white/60 mb-6">
          Trang bạn đang tìm không tồn tại hoặc đã bị di chuyển.
        </p>
        <Link href="/">
          <Button>Về trang chủ</Button>
        </Link>
      </Card>
    </div>
  )
}
```

### Step 10: Performance Optimizations
```typescript
// next.config.ts additions
const nextConfig = {
  // ... existing config
  
  // Image optimization
  images: {
    domains: ['your-cdn.com'],
    formats: ['image/avif', 'image/webp'],
  },
  
  // Headers for security
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
        ],
      },
    ]
  },
}
```

### Step 11: README Documentation
```markdown
# HTSC Event Portal

Cổng thông tin sự kiện Tất niên HTSC.

## Quick Start

\`\`\`bash
# Install dependencies
npm install

# Setup database
npx prisma migrate dev
npx prisma db seed

# Run development server
npm run dev
\`\`\`

## Environment Variables

Copy `.env.example` to `.env.local` and configure:

- `DATABASE_URL` - PostgreSQL connection string
- `NEXTAUTH_SECRET` - Random secret for JWT
- `LDAP_URL` - LDAP server URL
- `LDAP_BASE_DN` - LDAP base DN
- `LDAP_BIND_DN` - LDAP bind DN
- `LDAP_BIND_PASSWORD` - LDAP bind password

## Testing

\`\`\`bash
# Run E2E tests
npm run test:e2e

# Run with UI
npx playwright test --ui
\`\`\`

## Deployment

\`\`\`bash
npm run build
npm start
\`\`\`

## Features

- 🔐 LDAP Authentication
- 📅 Multi-year event support
- 🎲 Lucky Draw contest
- ⭐ Employee voting contest
- 📊 Admin reports with Excel export
- 📱 Mobile responsive

## Architecture

- **Frontend**: Next.js 14, React 18, TailwindCSS
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL + Prisma
- **Auth**: NextAuth.js + LDAP
```

## Todo List
- [ ] Install Playwright
- [ ] Configure Playwright
- [ ] Create test fixtures
- [ ] Write auth tests
- [ ] Write events tests
- [ ] Write contests tests
- [ ] Write admin tests
- [ ] Create loading component
- [ ] Create error component
- [ ] Create 404 page
- [ ] Add security headers
- [ ] Optimize images
- [ ] Write README
- [ ] Run full test suite
- [ ] Fix any failing tests
- [ ] Performance audit

## Success Criteria
- [ ] All E2E tests pass
- [ ] Mobile responsive verified
- [ ] No console errors
- [ ] Lighthouse score > 80
- [ ] Security headers present
- [ ] Documentation complete

## Conflict Prevention
- Only touches test files
- Only touches global error/loading pages
- Does NOT modify feature implementations
- Adds to but doesn't replace existing files

## Risk Assessment
| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| Flaky tests | Medium | Medium | Retry logic, proper waits |
| Missing test coverage | Medium | Medium | Review critical paths |
| Performance issues | Low | Medium | Lighthouse audit |

## Security Considerations
- Security headers configured
- No sensitive data in tests
- Mock LDAP for test environment
- XSS/CSRF protections verified
