import type { Post } from '../Interfaces/Post'
import type { Comments } from '../Interfaces/Comment'
import type { Pagination } from './Pagination'
import type { CreatedPost } from '../Interfaces/CreatePost'
import type { Notification as NotificationItem } from '../Interfaces/Notification'
import type { UserProfile } from '../Interfaces/User'

export type PostsResponse = {
  success: boolean
  message: string
  data: {
    posts: Post[]
  }
  meta: {
    pagination: Pagination
  }
}
export type PostDetailsResponse = {
  success: boolean
  message: string
  data: {
    post: Post
  }
}

export type UpdatePostResponse = PostDetailsResponse

export type PostCommentsResponse = {
  success: boolean
  message: string
  data: {
    comments: Comments[]
  }
  meta: {
    pagination: Pagination
  }
}
export type CreatePostResponse= {
  success: boolean
  message: string
  data: {
    post: CreatedPost
  }
}
export type DeletePostResponse = CreatePostResponse
export type UnreadNotificationsResponse ={
  success: boolean
  message: string
  data: {
    unreadCount: number
  }
}
export type NotificationsResponse= {
  success: boolean
  message: string
  data: {
    notifications: NotificationItem[]
  }
  meta: {
    feedMode: string
    pagination: {
      currentPage: number
      limit: number
      total: number
      numberOfPages: number
    }
  }
}
export type ChangePasswordResponse ={
  success: boolean;
  message: string;
  data: {
    token: string;
    tokenType: string;
    expiresIn: string;
  };
}

export type UploadPhotoResponse = {
  success: boolean
  message: string
  data: unknown
}

export type UserProfileResponse = {
  success: boolean
  message: string
  data: {
    user: UserProfile
  }
}