---
phase: 07
title: Admin Panel & Reports
status: pending
parallel_group: Seq
effort: 3h
---

# Phase 07: Admin Panel (Drawer Config)

## Context Links
- Parent: [plan.md](./plan.md)
- Design Source: `designs/admin_contest_configuration/`

## Parallelization Info
- **Group**: Sequential
- **Blocks**: Phase 08

## Key Insights
- **Clean Design**: Light mode chủ đạo (bg `#f6f7f8`). Font `Manrope`.
- **Dashboard Grid**: Hiển thị Contests dưới dạng Grid Cards với status (Active/Disabled).
- **Drawer Navigation**: Config contest mở ra Panel bên phải (Overlay) thay vì chuyển trang.

## Architecture

### Admin Layout
```
[Sidebar (Left)] [      Header (Search + Create Btn)      ]
                 [     Main Content Area (Grid Cards)     ]
                 [         (Drawer Overlay) ->            ]
```

### Components
```
/src/components/admin/
├── admin-sidebar.tsx
├── admin-header.tsx
├── contest-grid-card.tsx    # Card for each contest
├── config-drawer.tsx        # Right-side overlay form
└── ...
```

## Implementation Steps

### Step 1: Config Drawer Component
```tsx
// src/components/admin/config-drawer.tsx
import { Dialog, Transition } from '@headlessui/react'

export function ConfigDrawer({ isOpen, onClose, contest }) {
  return (
    <Transition show={isOpen}>
       <Dialog as="div" className="relative z-50" onClose={onClose}>
          {/* Overlay backdrop */}
          <div className="fixed inset-y-0 right-0 w-[480px] bg-white shadow-2xl flex flex-col">
             {/* Header */}
             <div className="p-6 border-b flex justify-between">
                <h3>Module Configuration</h3>
                <Button variant="ghost" onClick={onClose}>Close</Button>
             </div>
             
             {/* Form Content */}
             <div className="flex-1 overflow-y-auto p-8 space-y-8">
                <Input label="Contest Name" />
                <div className="grid grid-cols-2 gap-4">
                   <Input type="datetime-local" label="Start" />
                   <Input type="datetime-local" label="End" />
                </div>
                <Toggle label="Active Status" />
                <RichTextEditor label="Rules" />
             </div>
             
             {/* Footer */}
             <div className="p-6 border-t grid grid-cols-2 gap-4">
                <Button variant="outline">Cancel</Button>
                <Button variant="primary">Save Configuration</Button>
             </div>
          </div>
       </Dialog>
    </Transition>
  )
}
```

### Step 2: Dashboard Grid
```tsx
// src/app/admin/contests/page.tsx
export default function AdminContestsPage() {
  const [selectedContest, setSelectedContest] = useState(null)
  
  return (
    <div className="p-8">
       {/* Cards Grid */}
       <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {contests.map(c => (
              <ContestGridCard 
                 key={c.id} 
                 contest={c} 
                 onConfigure={() => setSelectedContest(c)} 
              />
          ))}
       </div>
       
       {/* Drawer */}
       <ConfigDrawer 
          isOpen={!!selectedContest} 
          contest={selectedContest}
          onClose={() => setSelectedContest(null)}
       />
    </div>
  )
}
```

## Todo List
- [ ] Create `ConfigDrawer` using HeadlessUI (or similar).
- [ ] Build `ContestGridCard` match design (Cover image + Status badge).
- [ ] Implement Admin Layout (Light theme).
- [ ] Connect Drawer form to API Update.

## Success Criteria
- [ ] Admin Interface clean, đúng font Manrope.
- [ ] Drawer slide-in/out mượt mà.
- [ ] Config save thành công mà không cần refresh trang.
