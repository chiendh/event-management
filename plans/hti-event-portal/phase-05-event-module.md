---
phase: 05
title: Event Module
status: pending
parallel_group: B
effort: 3h
---

# Phase 05: Event Module (Bento Home)

## Context Links
- Parent: [plan.md](./plan.md)
- Dependencies: Phase 03 (UI)
- Design Source: `designs/htsc_event_portal_home/`

## Parallelization Info
- **Group**: B (Features)
- **Can run with**: Phase 04, Phase 06
- **Blocks**: Phase 07

## Key Insights
- **Bento Grid Layout**: Trang chủ sử dụng Grid system linh hoạt.
- **Hero Section**: Ảnh lớn background, text overlay, nút Register/Agenda.
- **Real-time Countdown**: Đếm ngược đến thời điểm sự kiện.
- **Timeline Sidebar**: Hiển thị các năm sự kiện (2025 Current, 2024, 2023...).

## Architecture

### Page Layout (Home)
```
[Header]
[Sidebar (Timeline)]  [      Hero Banner      ]
                      [ Countdown ] [Countdown]
                      [ Lucky Draw] [ Voting  ]
```

### Components
```
/src/components/events/
├── hero-banner.tsx       # Large banner with overlay
├── countdown.tsx         # Days/Hours/Mins/Secs grid
├── timeline-sidebar.tsx  # Navigation between years
├── bento-card.tsx        # Container for layout
└── ...
```

## Implementation Steps

### Step 1: Hero Banner
```tsx
// src/components/events/hero-banner.tsx
export function HeroBanner({ event }: { event: Event }) {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-surface-dark min-h-[440px] flex items-end p-8 md:p-12">
      {/* Background Image & Gradient overlay */}
      <div className="absolute inset-0 z-0">
         <img src={event.bannerUrl} className="object-cover w-full h-full" />
         <div className="bg-gradient-hero absolute inset-0" />
      </div>
      
      {/* Content */}
      <div className="relative z-10 w-full max-w-3xl flex flex-col gap-6">
         <h2 className="text-4xl md:text-6xl font-black font-display text-white">
            {event.title} <br/>
            <span className="text-primary italic">{event.subtitle}</span>
         </h2>
         {/* Info badges (Date, Time, Location) */}
         <div className="flex gap-4">
             <Button variant="primary" className="glow-teal">Register Attendance</Button>
             <Button variant="glass">Full Agenda</Button>
         </div>
      </div>
    </section>
  )
}
```

### Step 2: Countdown Timer
```tsx
// src/components/events/countdown.tsx
export function EventCountdown({ targetDate }: { targetDate: Date }) {
  // Logic hook: useCountdown(targetDate)
  
  return (
    <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {['Days', 'Hours', 'Minutes', 'Seconds'].map((unit, idx) => (
        <div key={unit} className="glass-panel p-6 rounded-2xl text-center">
            <p className="text-4xl font-black text-primary mb-1">{values[idx]}</p>
            <p className="text-xs uppercase tracking-widest text-white/40 font-bold">{unit}</p>
        </div>
      ))}
    </section>
  )
}
```

### Step 3: Updated Event Page
```tsx
// src/app/(main)/events/[year]/page.tsx
export default async function EventPage({ params }) {
  return (
    <div className="flex flex-col gap-8">
      <HeroBanner event={event} />
      <EventCountdown targetDate={event.eventDate} />
      
      {/* Contest Bento Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
         <LuckyDrawCard contest={luckyDraw} />
         <VotingCard contest={voting} />
      </section>
    </div>
  )
}
```

## Todo List
- [ ] Create `HeroBanner` component match design
- [ ] Implement `Countdown` logic & UI
- [ ] Create `TimelineSidebar` (navigation link)
- [ ] Layout grid Home page
- [ ] Integrate with Events API

## Success Criteria
- [ ] Home page chính xác layout Bento Grid.
- [ ] Countdown chạy đúng thời gian thực.
- [ ] Responsive trên mobile (stack vertical).
