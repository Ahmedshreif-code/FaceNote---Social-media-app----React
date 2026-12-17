import axios from 'axios'
import type {
  NotificationsResponse,
  UnreadNotificationsResponse
} from '../Types/Response'
import { apiBaseUrl } from './api'

class NotificationService {
  async getNotifications (page = 1, limit = 20): Promise<NotificationsResponse> {
    const { data } = await axios.get<NotificationsResponse>(
      `${apiBaseUrl}/notifications`,
      {
        headers: {
          token: localStorage.getItem('token')
        },
        params: { page, limit }
      }
    )
    return data
  }

  async getUnreadNotificationsCount (): Promise<UnreadNotificationsResponse> {
    const { data } = await axios.get<UnreadNotificationsResponse>(
      `${apiBaseUrl}/notifications/unread-count`,
      {
        headers: {
          token: localStorage.getItem('token')
        }
      }
    )
    return data
  }

  async markNotificationAsRead (notificationId: string) {
    const { data } = await axios.patch(
      `${apiBaseUrl}/notifications/${notificationId}/read`,
      {},
      {
        headers: {
          token: localStorage.getItem('token')
        }
      }
    )
    return data
  }

  async markAllNotificationsAsRead () {
    const { data } = await axios.patch(
      `${apiBaseUrl}/notifications/read-all`,
      {},
      {
        headers: {
          token: localStorage.getItem('token')
        }
      }
    )
    return data
  }
}
const notificationService = new NotificationService()
export default notificationService
