---
phase: 04
title: Authentication (LDAP)
status: pending
parallel_group: B
effort: 4h
---

# Phase 04: Authentication (LDAP)

## Context Links
- Parent: [plan.md](./plan.md)
- Dependencies: Phase 01, 02, 03 (foundation)
- Research: [researcher-01-authentication-report.md](./research/researcher-01-authentication-report.md)

## Parallelization Info
- **Group**: B (Features)
- **Can run with**: Phase 05, Phase 06
- **Waits for**: Phase 01, 02, 03
- **Blocks**: Phase 07

## Overview
| Field | Value |
|-------|-------|
| Date | 2026-01-17 |
| Priority | P1 |
| Implementation Status | ⏳ Pending |
| Review Status | Not Started |

## Key Insights
- NextAuth.js với Credentials Provider cho LDAP
- ldapjs cho LDAP connection
- Server-side only authentication logic
- JWT session với user info từ LDAP

## Requirements
1. NextAuth.js configuration với LDAP provider
2. Login page với form validation
3. Protected routes middleware
4. Session management với user info
5. Admin role detection

## Architecture

### Auth Flow
```
User submits credentials
        ↓
Next.js API (/api/auth/[...nextauth])
        ↓
Credentials Provider
        ↓
ldapjs bind to LDAP server
        ↓
Extract user info (FullName, Email, Dept)
        ↓
Create/Update User in DB
        ↓
Return JWT with user data
        ↓
Client stores session
```

## File Ownership (Exclusive)
```
/src
├── app/
│   ├── api/
│   │   └── auth/
│   │       └── [...nextauth]/
│   │           └── route.ts     ✅ OWNED
│   └── (auth)/
│       ├── layout.tsx           ✅ OWNED
│       └── login/
│           └── page.tsx         ✅ OWNED
├── lib/
│   ├── auth.ts                  ✅ OWNED
│   └── ldap.ts                  ✅ OWNED
├── middleware.ts                ✅ OWNED
└── types/
    └── next-auth.d.ts           ✅ OWNED
```

## Implementation Steps

### Step 1: Type Extensions for NextAuth
```typescript
// src/types/next-auth.d.ts
import 'next-auth'

declare module 'next-auth' {
  interface User {
    id: string
    ldapUsername: string
    fullName: string
    email: string | null
    department: string | null
    isAdmin: boolean
  }

  interface Session {
    user: User
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string
    ldapUsername: string
    fullName: string
    email: string | null
    department: string | null
    isAdmin: boolean
  }
}
```

### Step 2: LDAP Utility
```typescript
// src/lib/ldap.ts
import ldap from 'ldapjs'

interface LDAPUser {
  username: string
  fullName: string
  email: string | null
  department: string | null
}

export async function authenticateLDAP(
  username: string,
  password: string
): Promise<LDAPUser | null> {
  const client = ldap.createClient({
    url: process.env.LDAP_URL!,
  })

  return new Promise((resolve, reject) => {
    const userDN = `uid=${username},${process.env.LDAP_BASE_DN}`

    client.bind(userDN, password, (err) => {
      if (err) {
        client.destroy()
        resolve(null)
        return
      }

      // Search for user attributes
      const searchOpts: ldap.SearchOptions = {
        scope: 'base',
        attributes: ['cn', 'mail', 'department', 'userAccountControl'],
      }

      client.search(userDN, searchOpts, (searchErr, res) => {
        if (searchErr) {
          client.destroy()
          resolve(null)
          return
        }

        let user: LDAPUser | null = null

        res.on('searchEntry', (entry) => {
          const attrs = entry.attributes.reduce((acc, attr) => {
            acc[attr.type] = attr.values[0]
            return acc
          }, {} as Record<string, string>)

          user = {
            username,
            fullName: attrs.cn || username,
            email: attrs.mail || null,
            department: attrs.department || null,
          }
        })

        res.on('end', () => {
          client.destroy()
          resolve(user)
        })

        res.on('error', () => {
          client.destroy()
          resolve(null)
        })
      })
    })
  })
}
```

### Step 3: Auth Configuration
```typescript
// src/lib/auth.ts
import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { prisma } from './db'
import { authenticateLDAP } from './ldap'

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'LDAP',
      credentials: {
        username: { label: 'Username', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) {
          return null
        }

        // Authenticate against LDAP
        const ldapUser = await authenticateLDAP(
          credentials.username,
          credentials.password
        )

        if (!ldapUser) {
          return null
        }

        // Upsert user in database
        const user = await prisma.user.upsert({
          where: { ldapUsername: ldapUser.username },
          update: {
            fullName: ldapUser.fullName,
            email: ldapUser.email,
            department: ldapUser.department,
          },
          create: {
            ldapUsername: ldapUser.username,
            fullName: ldapUser.fullName,
            email: ldapUser.email,
            department: ldapUser.department,
            isAdmin: false,
          },
        })

        return {
          id: user.id,
          ldapUsername: user.ldapUsername,
          fullName: user.fullName,
          email: user.email,
          department: user.department,
          isAdmin: user.isAdmin,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.ldapUsername = user.ldapUsername
        token.fullName = user.fullName
        token.email = user.email
        token.department = user.department
        token.isAdmin = user.isAdmin
      }
      return token
    },
    async session({ session, token }) {
      session.user = {
        id: token.id,
        ldapUsername: token.ldapUsername,
        fullName: token.fullName,
        email: token.email,
        department: token.department,
        isAdmin: token.isAdmin,
      }
      return session
    },
  },
  pages: {
    signIn: '/login',
  },
  session: {
    strategy: 'jwt',
    maxAge: 8 * 60 * 60, // 8 hours
  },
}
```

### Step 4: NextAuth API Route
```typescript
// src/app/api/auth/[...nextauth]/route.ts
import NextAuth from 'next-auth'
import { authOptions } from '@/lib/auth'

const handler = NextAuth(authOptions)
export { handler as GET, handler as POST }
```

### Step 5: Middleware for Protected Routes
```typescript
// src/middleware.ts
import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl
    const token = req.nextauth.token

    // Admin routes require admin role
    if (pathname.startsWith('/admin') && !token?.isAdmin) {
      return NextResponse.redirect(new URL('/', req.url))
    }

    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
)

export const config = {
  matcher: [
    '/((?!api/auth|login|_next/static|_next/image|favicon.ico).*)',
  ],
}
```

### Step 6: Login Page
```tsx
// src/app/(auth)/login/page.tsx
'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'

export default function LoginPage() {
  const router = useRouter()
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    const formData = new FormData(e.currentTarget)
    const username = formData.get('username') as string
    const password = formData.get('password') as string

    const result = await signIn('credentials', {
      username,
      password,
      redirect: false,
    })

    setIsLoading(false)

    if (result?.error) {
      setError('Tên đăng nhập hoặc mật khẩu không đúng')
      return
    }

    router.push('/')
    router.refresh()
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card variant="glass" className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-display font-bold text-gradient">
            HTSC Event Portal
          </h1>
          <p className="text-white/60 mt-2">
            Đăng nhập bằng tài khoản nội bộ
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="username"
            name="username"
            label="Tên đăng nhập"
            placeholder="Nhập username LDAP"
            required
          />

          <Input
            id="password"
            name="password"
            type="password"
            label="Mật khẩu"
            placeholder="Nhập mật khẩu"
            required
          />

          {error && (
            <p className="text-red-400 text-sm text-center">{error}</p>
          )}

          <Button
            type="submit"
            className="w-full"
            isLoading={isLoading}
          >
            Đăng nhập
          </Button>
        </form>
      </Card>
    </div>
  )
}
```

### Step 7: Auth Layout
```tsx
// src/app/(auth)/layout.tsx
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="bg-gradient-to-br from-background via-surface to-background">
      {children}
    </div>
  )
}
```

## Todo List
- [ ] Create NextAuth type extensions
- [ ] Implement LDAP utility
- [ ] Configure NextAuth with Credentials provider
- [ ] Create API route handler
- [ ] Implement middleware
- [ ] Create login page
- [ ] Create auth layout
- [ ] Test login flow
- [ ] Test protected routes
- [ ] Test admin access

## Success Criteria
- [ ] User can login with LDAP credentials
- [ ] Session persists across page refreshes
- [ ] Protected routes redirect to login
- [ ] Admin routes reject non-admin users
- [ ] User info stored in database after login

## Conflict Prevention
- Only touches auth-related files
- Does NOT modify `/src/components/ui/` (Phase 03)
- Does NOT modify `/prisma/` (Phase 02)
- Does NOT modify event/contest routes (Phase 05, 06)

## Risk Assessment
| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| LDAP server unreachable | Medium | High | Mock LDAP for dev |
| Session token issues | Low | High | Test thoroughly |
| Middleware conflicts | Low | Medium | Clear matcher pattern |

## Security Considerations
- LDAP credentials server-side only
- Password never logged
- JWT secret strong random
- Session timeout 8 hours
- HTTPS required in production
