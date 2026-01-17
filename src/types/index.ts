// User Types
export interface User {
  id: string
  username: string
  fullName: string
  email: string
  department: string
  role: UserRole
  createdAt: Date
  updatedAt: Date
}

export type UserRole = 'USER' | 'ADMIN'

// Event Types
export interface Event {
  id: string
  title: string
  description: string
  year: number
  startDate: Date
  endDate: Date
  status: EventStatus
  bannerUrl?: string
  createdAt: Date
  updatedAt: Date
}

export type EventStatus = 'DRAFT' | 'PUBLISHED' | 'ONGOING' | 'ENDED'

// Contest Types
export interface Contest {
  id: string
  eventId: string
  title: string
  description: string
  type: ContestType
  status: ContestStatus
  startDate: Date
  endDate: Date
  createdAt: Date
  updatedAt: Date
}

export type ContestType = 'LUCKY_DRAW' | 'VOTING'
export type ContestStatus = 'DRAFT' | 'ACTIVE' | 'ENDED'

// Lucky Draw Types
export interface LuckyDrawEntry {
  id: string
  contestId: string
  userId: string
  entryCode: string
  isWinner: boolean
  prizeId?: string
  createdAt: Date
}

export interface Prize {
  id: string
  contestId: string
  name: string
  description: string
  quantity: number
  remainingQuantity: number
  order: number
}

// Voting Types
export interface VotingOption {
  id: string
  contestId: string
  title: string
  description: string
  imageUrl?: string
  voteCount: number
  order: number
}

export interface Vote {
  id: string
  contestId: string
  optionId: string
  userId: string
  createdAt: Date
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    pageSize: number
    total: number
    totalPages: number
  }
}
