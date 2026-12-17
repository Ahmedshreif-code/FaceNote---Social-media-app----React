import axios from 'axios'
import type { Post } from '../Interfaces/Post'
import type {
  CreatePostResponse,
  DeletePostResponse,
  PostDetailsResponse,
  PostsResponse,
  UpdatePostResponse
} from '../Types/Response'
import { apiBaseUrl } from './api'

class PostService {
  async getAllPosts (): Promise<PostsResponse> {
    const { data } = await axios.get(
      `${apiBaseUrl}/posts`,
      {
        headers: {
          token: localStorage.getItem('token')
        }
      }
    )
    return data
  }

  async getMyPosts (): Promise<Post[]> {
    const posts: Post[] = []
    let page = 1
    let numberOfPages = 1

    while (page <= numberOfPages) {
      const { data } = await axios.get<PostsResponse>(
        `${apiBaseUrl}/posts/feed`,
        {
          headers: {
            token: localStorage.getItem('token')
          },
          params: {
            only: 'me',
            page,
            limit: 10
          }
        }
      )

      posts.push(...data.data.posts)
      numberOfPages = data.meta.pagination.numberOfPages
      page += 1
    }

    return posts
  }
  async getPostById (postId: string): Promise<PostDetailsResponse> {
    const { data } = await axios.get(
      `${apiBaseUrl}/posts/${postId}`,
      {
        headers: {
          token: localStorage.getItem('token')
        }
      }
    )
    return data
  }
  async CreatePost (
    body?: string,
    image?: File | null
  ): Promise<CreatePostResponse> {
    const formData = new FormData()
    if (body) formData.set('body', body)
    if (image) formData.set('image', image)
    const { data } = await axios.post(
      `${apiBaseUrl}/posts`,
      formData,
      {
        headers: {
          token: localStorage.getItem('token')
        }
      }
    )
    console.log(data)
    return data
  }

  async deletePost (postId: string): Promise<DeletePostResponse> {
    const { data } = await axios.delete(
      `${apiBaseUrl}/posts/${postId}`,
      {
        headers: {
          token: localStorage.getItem('token')
        }
      }
    )
    return data
  }

  async updatePost (
    postId: string,
    body: string,
    image?: File | null
  ): Promise<UpdatePostResponse> {
    const formData = new FormData()
    formData.set('body', body)
    if (image) formData.set('image', image)

    const { data } = await axios.put(
      `${apiBaseUrl}/posts/${postId}`,
      formData,
      {
        headers: {
          token: localStorage.getItem('token')
        }
      }
    )
    return data
  }
  async likePost (postId: string): Promise<void> {
    await axios.put(
      `${apiBaseUrl}/posts/${postId}/like`,
      {},
      {
        headers: {
          token: localStorage.getItem('token')
        }
      }
    )
  }
}
const postService = new PostService()
export default postService
