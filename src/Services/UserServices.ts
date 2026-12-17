import axios from 'axios'
import { apiBaseUrl } from './api'
import type {
  UploadPhotoResponse,
  UserProfileResponse
} from '../Types/Response'

class UserServices {
  async uploadProfilePhoto (photo: File): Promise<UploadPhotoResponse> {
    const formData = new FormData()
    formData.set('photo', photo)
    const token = localStorage.getItem('token')

    const { data } = await axios.put<UploadPhotoResponse>(
      `${apiBaseUrl}/users/upload-photo`,
      formData,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    )
    return data
  }

  async getProfileData (): Promise<UserProfileResponse> {
    const { data } = await axios.get<UserProfileResponse>(
      `${apiBaseUrl}/users/profile-data`,
      {
        headers: {
          token: localStorage.getItem('token')
        }
      }
    )
    return data
  }
}

const userServices = new UserServices()
export default userServices
