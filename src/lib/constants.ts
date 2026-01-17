// Application Constants
export const APP_NAME = 'HTI Event Portal'
export const APP_DESCRIPTION = 'Cổng thông tin sự kiện HTSC'

// Routes
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  EVENTS: '/events',
  CONTESTS: '/contests',
  ADMIN: '/admin',
  ADMIN_EVENTS: '/admin/events',
  ADMIN_REPORTS: '/admin/reports',
} as const

// User Roles
export const USER_ROLES = {
  USER: 'USER',
  ADMIN: 'ADMIN',
} as const

// Contest Types
export const CONTEST_TYPES = {
  LUCKY_DRAW: 'LUCKY_DRAW',
  VOTING: 'VOTING',
} as const

// Event Status
export const EVENT_STATUS = {
  DRAFT: 'DRAFT',
  PUBLISHED: 'PUBLISHED',
  ONGOING: 'ONGOING',
  ENDED: 'ENDED',
} as const

// Pagination
export const ITEMS_PER_PAGE = 10
export const MAX_ITEMS_PER_PAGE = 100
