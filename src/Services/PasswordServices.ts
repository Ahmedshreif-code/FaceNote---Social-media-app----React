import axios from 'axios';
import { apiBaseUrl } from './api'
import type { ChangePasswordResponse } from '../Types/Response';
class PasswordServices {
  async ChangePassword(
    password: string,
    newPassword: string
  ): Promise<ChangePasswordResponse> {
    const { data } = await axios.patch(
      `${apiBaseUrl}/users/change-password`,
      {
        password,
        newPassword
      },
      {
        headers: {
          token: localStorage.getItem('token')
        }
      }
    )
    return data;
  }
}
const passwordServices = new PasswordServices();
export default passwordServices;
