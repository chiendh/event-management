---
phase: 03
title: UI Design System & Components
status: pending
parallel_group: A
effort: 4h
---

# Phase 03: UI Design System & Components (Updated Design)

## Context Links
- Parent: [plan.md](./plan.md)
- Dependencies: None (foundation phase)
- Design Source: `designs/htsc_event_portal_home/`

## Parallelization Info
- **Group**: A (Foundation)
- **Can run with**: Phase 01, Phase 02
- **Blocks**: Phase 04, 05, 06

## Key Insights
- **Dual Theme Strategy**:
    - User Portal: **Dark Luxury** (Teal/Gold/Dark Background). Font: **Epilogue**.
    - Admin Portal: **Clean Professional** (Light/Dark supported). Font: **Manrope**.
- **Glassmorphism**: Sử dụng nhiều hiệu ứng kính mờ (`backdrop-blur`) cho các panel.
- **Bento Grid**: Layout dạng lưới ô vuông/chữ nhật cho Dashboard.

## Architecture

### Design Tokens
```css
/* User Portal Theme */
--primary: #107058;          /* Teal */
--accent: #C5A059;           /* Gold */
--bg-dark: #121416;          /* Deep Black/Grey */
--surface-dark: #1D1E21;     /* Card Surface */

/* Admin Portal Theme */
--admin-primary: #1f66ad;    /* Blue for Admin */
--admin-bg: #f6f7f8;         /* Light BG */
```

### Component Hierarchy
```
/src/components/ui/
├── typography.tsx       # Text variants (Epilogue/Manrope)
├── glass-card.tsx       # Glassmorphism container
├── bento-grid.tsx       # Grid Layout wrapper
├── button.tsx           # Primary/Accent/Glass buttons
├── badge.tsx            # Status indicators
├── avatar.tsx           # User profile images
└── ...

/src/components/layout/
├── user-header.tsx      # User portal top nav
├── user-sidebar.tsx     # Timeline sidebar
├── admin-sidebar.tsx    # Admin left nav
└── ...
```

## File Ownership (Updated)
```
/src
├── components/
│   ├── ui/              ✅ OWNED (Updated specs)
│   └── layout/          ✅ OWNED
├── styles/
│   └── globals.css      ✅ OWNED
└── tailwind.config.ts   ✅ OWNED
```

## Implementation Steps

### Step 1: Tailwind Configuration
```typescript
// tailwind.config.ts
import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // User Theme
        primary: {
          DEFAULT: '#107058',
          hover: '#0D5C48',
        },
        accent: {
          DEFAULT: '#C5A059',
          hover: '#B08D4C',
        },
        background: {
          light: '#f4f2f0',
          dark: '#121416',
        },
        surface: {
          dark: '#1D1E21',
        },
        
        // Admin Theme (can scope or use prefix)
        admin: {
          primary: '#1f66ad',
          bg: '#f6f7f8',
        },
      },
      fontFamily: {
        sans: ['Epilogue', 'sans-serif'], // User default
        admin: ['Manrope', 'sans-serif'], // Admin specific
      },
      backgroundImage: {
        'gradient-hero': 'linear-gradient(to top, #121416, rgba(18, 20, 22, 0.4), transparent)',
      },
      boxShadow: {
        'glow-teal': '0 0 20px rgba(16, 112, 88, 0.4)',
        'glow-gold': '0 0 15px rgba(197, 160, 89, 0.15)',
      }
    },
  },
  plugins: [require('@tailwindcss/typography'), require('@tailwindcss/container-queries')],
}
export default config
```

### Step 2: Global CSS & Fonts
Load fonts from Google Fonts:
- `Epilogue`: 300, 400, 500, 600, 700, 800, 900
- `Manrope`: 300, 400, 500, 600, 700, 800

```css
/* globals.css */
@layer components {
  .glass-panel {
    @apply bg-[rgba(29,30,33,0.7)] backdrop-blur-md border border-white/5;
  }
  
  .glass-panel-light {
    @apply bg-white/80 backdrop-blur-md border border-gray-200;
  }

  .text-gradient-gold {
     @apply bg-clip-text text-transparent bg-gradient-to-r from-[#C5A059] to-[#E5C079];
  }
}
```

### Step 3: Base Components

#### Glass Card
```tsx
// src/components/ui/glass-card.tsx
import { cn } from '@/lib/utils'

export function GlassCard({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("glass-panel rounded-2xl p-6", className)} {...props}>
      {children}
    </div>
  )
}
```

#### Primary Button
```tsx
// Updated Button variants
const variants = {
  primary: 'bg-primary hover:bg-primary-hover text-white shadow-glow-teal',
  accent: 'bg-accent hover:bg-accent-hover text-white font-black uppercase tracking-widest text-xs',
  glass: 'bg-white/10 hover:bg-white/20 backdrop-blur text-white border border-white/10',
}
```

## Component List to Build
1. **Buttons**: Primary (Teal), Accent (Gold), Glass.
2. **Inputs**: Dark background inputs with border focus rings (Teal/Gold).
3. **Cards**: `GlassCard`, `BentoCard` (with border effects).
4. **Layouts**:
    - `UserLayout`: Header (Top), Sidebar (Left/Hidden on mobile), Main Content.
    - `AdminLayout`: Sidebar (Left/White), Header (Top/White), Content (Light Gray).

## Todo List
- [ ] Install Fonts (Epilogue, Manrope)
- [ ] Config Tailwind Colors & Shadows
- [ ] Create `GlassCard`
- [ ] Create `BentoGrid` wrapper
- [ ] Update Button styles
- [ ] Implement User Header & Sidebar (Timeline visual)
- [ ] Implement Admin Sidebar

## Success Criteria
- [ ] User pages look Dark & Luxurious.
- [ ] Admin pages look Clean & Professional.
- [ ] Glassmorphism effect smooth, non-laggy.
