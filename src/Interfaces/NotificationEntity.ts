import type { NotificationComment } from "./NotificationComment"

export interface NotificationEntity {
  _id: string
  body?: string
  user?: string
  commentsCount?: number
  topComment?: NotificationComment
  sharesCount?: number
  likesCount?: number
  isShare?: boolean
  id?: string
  unavailable?: boolean
}