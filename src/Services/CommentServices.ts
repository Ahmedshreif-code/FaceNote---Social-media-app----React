import axios from 'axios'
import type { Comments } from '../Interfaces/Comment'
import type { PostCommentsResponse } from '../Types/Response'
import { apiBaseUrl } from './api'

class CommentService {
  async getPostComments (
    postId: string,
    page = 1,
    limit = 10
  ): Promise<PostCommentsResponse> {
    const { data } = await axios.get(
      `${apiBaseUrl}/posts/${postId}/comments`,
      {
        headers: {
          token: localStorage.getItem('token')
        },
        params: { page, limit }
      }
    )
    return data
  }

  async getAllPostComments (postId: string): Promise<Comments[]> {
    const firstPage = await this.getPostComments(postId)
    const comments = [...firstPage.data.comments]

    for (
      let page = 2;
      page <= firstPage.meta.pagination.numberOfPages;
      page += 1
    ) {
      const response = await this.getPostComments(postId, page)
      comments.push(...response.data.comments)
    }

    return comments
  }

  async createComment (postId: string, content: string) {
    const { data } = await axios.post(
      `${apiBaseUrl}/posts/${postId}/comments`,
      { content },
      {
        headers: {
          token: localStorage.getItem('token')
        }
      }
    )
    return data
  }
  async deleteComment (postId: string, commentId: string) {
    const { data } = await axios.delete(
      `${apiBaseUrl}/posts/${postId}/comments/${commentId}`,
      {
        headers: {
          token: localStorage.getItem('token')
        }
      }
    )
    return data
  }
  async updateComment (postId: string, commentId: string, content: string) {
    const { data } = await axios.put(
      `${apiBaseUrl}/posts/${postId}/comments/${commentId}`,
      { content },
      {
        headers: {
          token: localStorage.getItem('token')
        }
      }
    )
    return data
  }
}
const commentService = new CommentService()
export default commentService
