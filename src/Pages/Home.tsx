import { useContext, useEffect, useState } from 'react'
import type { Post } from '../Interfaces/Post'
import postService from '../Services/PostServices'
import toast from 'react-hot-toast'
import PostCard from '../Components/PostCard'
import PostLoading from '../Components/PostLoading'
import CreatePost from './../Components/CreatePost'
import commentService from '../Services/CommentServices'
import { AuthContext } from '../Context/AuthContext/AuthContext'

export default function Home () {
  const [posts, setPosts] = useState<Post[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const { user } = useContext(AuthContext)

  async function getPosts () {
    await postService
      .getAllPosts()
      .then(res => setPosts(res.data.posts))
      .catch(err =>
        toast.error(
          err.response?.data?.message ||
            'Unable to fetch posts. Please try again.'
        )
      )
      .finally(() => setIsLoading(false))
  }
  async function handleDeletePost (postId: string) {
    await postService.deletePost(postId)
    await getPosts()
  }

  async function handleLikePost (postId: string) {
    await postService.likePost(postId)

    const userId = user?._id ?? user?.id
    if (!userId) return

    setPosts(currentPosts =>
      currentPosts.map(post => {
        if (post._id !== postId) return post

        const alreadyLiked = post.likes.includes(userId)
        const likes = alreadyLiked
          ? post.likes.filter(id => id !== userId)
          : [...post.likes, userId]

        return {
          ...post,
          likes,
          likesCount: Math.max(
            0,
            post.likesCount + (alreadyLiked ? -1 : 1)
          )
        }
      })
    )
  }

  async function handleUpdatePost (
    postId: string,
    body: string,
    image: File | null
  ) {
    await postService.updatePost(postId, body, image)
    await getPosts()
  }

  async function handleCreateComment (postId: string, content: string) {
    await commentService.createComment(postId, content)
    await getPosts()
  }

  async function handleUpdateComment (
    postId: string,
    commentId: string,
    content: string
  ) {
    await commentService.updateComment(postId, commentId, content)
    await getPosts()
  }

  async function handleDeleteComment (postId: string, commentId: string) {
    await commentService.deleteComment(postId, commentId)
    await getPosts()
  }

  useEffect(() => {
    getPosts()
  }, [])

  return (
    <>
      <div className='max-w-3xl mx-auto flex flex-col gap-5  px-4'>
        <CreatePost getPosts={getPosts} />

        {isLoading ? (
          <PostLoading />
        ) : (
          posts.map(post => (
            <PostCard
              key={post._id}
              post={post}
              onLike={handleLikePost}
              onCreateComment={handleCreateComment}
              onUpdateComment={handleUpdateComment}
              onDeleteComment={handleDeleteComment}
              onShare={id => console.log('Share:', id)}
              onViewDetails={id => console.log('View:', id)}
              onDelete={handleDeletePost}
              onUpdate={handleUpdatePost}
            />
          ))
        )}
      </div>
    </>
  )
}
