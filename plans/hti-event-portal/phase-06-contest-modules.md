---
phase: 06
title: Contest Modules
status: pending
parallel_group: B
effort: 4h
---

# Phase 06: Contest Modules (Visual Updated)

## Context Links
- Parent: [plan.md](./plan.md)
- Dependencies: Phase 03 (UI)
- Design Source: `designs/employee_voting_contest/` & `designs/lucky_draw_submission/`

## Parallelization Info
- **Group**: B (Features)
- **Can run with**: Phase 04, Phase 05

## Key Insights
- **Embedded Bento Cards**: Contest mini-forms nằm ngay trên Home page (Bento grid).
- **Dedicated Contest Page**: Trang chi tiết cho Voting phức tạp hơn.
- **Leaderboard Visual**: Top 1-2-3 hiển thị đẹp mắt với Avatar + Rank Badge.
- **Voting Power**: Hiển thị số lượt vote còn lại (VD: "1 vote remaining").
- **Participation Footer**: Thống kê % tham gia và thời gian đóng cổng.

## Architecture

### Components
```
/src/components/contests/
├── lucky-draw-card.tsx      # Home Bento Card for Lucky Draw
├── voting-card.tsx          # Home Bento Card for Voting
├── leaderboard.tsx          # Top 3 Visualization
├── employee-search.tsx      # Styles updated (Glass dropdown)
├── voting-power.tsx         # "1 vote remaining" indicator
└── ...
```

## Implementation Steps

### Step 1: Lucky Draw Card (Bento)
```tsx
// src/components/contests/lucky-draw-card.tsx
export function LuckyDrawCard() {
  return (
    <div className="glass-panel rounded-3xl p-8 border-t-4 border-t-accent-gold flex flex-col h-full">
       <div className="flex justify-between items-start mb-6">
          <h3>Grand Raffle</h3>
          <Icon name="emoji_events" className="text-accent-gold" />
       </div>
       <Form>
          <Input label="Social/Project Link" placeholder="https://..." />
          <Input label="Lucky Number (1-99)" type="number" />
          <Button variant="accent">Secure My Ticket</Button>
       </Form>
    </div>
  )
}
```

### Step 2: Voting Page Layout
```tsx
// src/app/(main)/contests/voting/page.tsx
export default function VotingPage() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
       {/* Voting Form Section - Col 8 */}
       <div className="lg:col-span-8">
          <VotingForm />
       </div>
       
       {/* Leaderboard Section - Col 4 */}
       <div className="lg:col-span-4">
          <Leaderboard />
       </div>
    </div>
  )
}
```

### Step 3: Leaderboard Visual
```tsx
// src/components/contests/leaderboard.tsx
export function Leaderboard({ topUsers }) {
  return (
    <div className="bento-card rounded-xl p-6">
       {topUsers.map((user, index) => (
          <div className="relative group p-4 border border-white/5 rounded-xl flex items-center gap-4">
              <div className="relative">
                 <Avatar src={user.avatar} size="lg" ringColor={index === 0 ? 'gold' : 'slate'} />
                 <Badge rank={index + 1} />
              </div>
              <div>{user.name}</div>
              <div className="text-accent-gold font-black">{user.votes} Votes</div>
          </div>
       ))}
    </div>
  )
}
```

## Todo List
- [ ] Create `LuckyDrawCard` with specific Bento styling.
- [ ] Create `VotingPower` indicator component.
- [ ] Update `EmployeeSearch` to use Glass dropdown.
- [ ] Implement `Leaderboard` widget.
- [ ] Add `ParticipationFooter`.

## Success Criteria
- [ ] Voting Card hiển thị Top candidate đẹp mắt.
- [ ] Lucky Draw Card cho phép nhập số nhanh.
- [ ] Giao diện Voting Page chia cột 8/4 đúng design.
