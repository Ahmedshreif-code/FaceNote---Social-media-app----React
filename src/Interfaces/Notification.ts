import type { NotificationEntity } from "./NotificationEntity"
import type { NotificationUser } from "./NotificationUser"

export interface Notification {
  _id: string
  recipient: NotificationUser
  actor: NotificationUser
  type: 'like_post' | 'comment_post'
  entityType: 'post'
  entityId: string
  isRead: boolean
  createdAt: string
  entity: NotificationEntity
}
