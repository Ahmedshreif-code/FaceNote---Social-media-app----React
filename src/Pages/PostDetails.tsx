import { useContext, useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowLeft, faMessage } from '@fortawesome/free-solid-svg-icons'
import axios from 'axios'
import toast from 'react-hot-toast'
import PostCard from '../Components/PostCard'
import postService from '../Services/PostServices'
import type { Comments } from '../Interfaces/Comment'
import type { Post } from '../Interfaces/Post'
import commentService from '../Services/CommentServices'
import { AuthContext } from '../Context/AuthContext/AuthContext'

function isValidPostId (postId: string | undefined): postId is string {
  return typeof postId === 'string' && /^[a-f\d]{24}$/i.test(postId)
}

function isPostIdValidationError (error: unknown) {
  if (!axios.isAxiosError(error) || error.response?.status !== 400) {
    return false
  }

  const message = error.response.data?.message
  return (
    typeof message === 'string' &&
    /postId.{0,50}24 characters long/i.test(message)
  )
}

function PostDetailsLoading () {
  return (
    <div className='mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8'>
      <div className='skeleton h-5 w-32' />

      <div className='overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 shadow-sm'>
        <div className='flex items-center gap-3'>
          <div className='skeleton size-12 rounded-full' />
          <div className='flex flex-1 flex-col gap-2'>
            <div className='skeleton h-3 w-32' />
            <div className='skeleton h-3 w-20' />
          </div>
        </div>

        <div className='mt-6 flex flex-col gap-3'>
          <div className='skeleton h-3 w-full' />
          <div className='skeleton h-3 w-3/4' />
        </div>

        <div className='skeleton mt-5 h-64 w-full rounded-2xl' />

        <div className='mt-5 flex gap-4'>
          <div className='skeleton h-4 w-16' />
          <div className='skeleton h-4 w-16' />
        </div>
      </div>

      <div className='rounded-3xl border border-slate-200 bg-white p-5 shadow-sm'>
        <div className='skeleton mb-6 h-5 w-36' />

        {[1, 2, 3].map(comment => (
          <div
            key={comment}
            className='flex gap-3 border-t border-slate-100 py-5'
          >
            <div className='skeleton size-11 shrink-0 rounded-full' />
            <div className='flex flex-1 flex-col gap-3'>
              <div className='skeleton h-3 w-32' />
              <div className='skeleton h-12 w-full rounded-2xl' />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function PostDetails () {
  const { PostId } = useParams()
  const navigate = useNavigate()
  const { user } = useContext(AuthContext)

  const [details, setDetails] = useState<{
    postId: string
    post: Post
    comments: Comments[]
  } | null>(null)

  const [loadError, setLoadError] = useState<{
    postId: string
    message: string
    notFound: boolean
  } | null>(null)

  const [loadedPostId, setLoadedPostId] = useState<string | null>(null)

  useEffect(() => {
    const postId = PostId ?? ''

    if (!isValidPostId(postId)) return

    let isCurrent = true

    async function loadPostDetails () {
      try {
        let postResponse

        try {
          postResponse = await postService.getPostById(postId)
        } catch (error) {
          if (axios.isAxiosError(error) && error.response?.status === 404) {
            if (isCurrent) {
              setLoadError({
                postId,
                message: 'This post could not be found.',
                notFound: true
              })
            }
            return
          }

          if (isPostIdValidationError(error)) {
            if (isCurrent) {
              setLoadError({
                postId,
                message: 'This post could not be found.',
                notFound: true
              })
            }
            return
          }

          throw error
        }

        if (!postResponse.data.post) {
          if (isCurrent) {
            setLoadError({
              postId,
              message: 'This post could not be found.',
              notFound: true
            })
          }
          return
        }

        const allComments = await commentService.getAllPostComments(postId)

        if (!isCurrent) return

        setDetails({
          postId,
          post: postResponse.data.post,
          comments: allComments
        })

        setLoadError(null)
      } catch (error) {
        if (!isCurrent) return

        const message =
          axios.isAxiosError(error) &&
          typeof error.response?.data?.message === 'string'
            ? error.response.data.message
            : 'Unable to load post details. Please try again.'

        setLoadError({ postId, message, notFound: false })
        toast.error(message)
      } finally {
        if (isCurrent) setLoadedPostId(postId)
      }
    }

    void loadPostDetails()

    return () => {
      isCurrent = false
    }
  }, [PostId])

  const isLoading = Boolean(PostId && loadedPostId !== PostId)
  const currentDetails = details?.postId === PostId ? details : null

  const errorMessage = loadError?.postId === PostId ? loadError?.message : ''

  async function handleDeletePost (postId: string) {
    await postService.deletePost(postId)
    navigate('/')
  }

  async function handleLikePost (postId: string) {
    await postService.likePost(postId)

    const userId = user?._id ?? user?.id
    if (!userId) return

    setDetails(current => {
      if (current?.postId !== postId) return current

      const alreadyLiked = current.post.likes.includes(userId)
      const likes = alreadyLiked
        ? current.post.likes.filter(id => id !== userId)
        : [...current.post.likes, userId]

      return {
        ...current,
        post: {
          ...current.post,
          likes,
          likesCount: Math.max(
            0,
            current.post.likesCount + (alreadyLiked ? -1 : 1)
          )
        }
      }
    })
  }

  async function handleUpdatePost (
    postId: string,
    body: string,
    image: File | null
  ) {
    const response = await postService.updatePost(postId, body, image)
    setDetails(current =>
      current?.postId === postId
        ? { ...current, post: response.data.post }
        : current
    )
  }

  async function handleCreateComment (postId: string, content: string) {
    await commentService.createComment(postId, content)
    setDetails(current =>
      current?.postId === postId
        ? {
            ...current,
            post: {
              ...current.post,
              commentsCount: current.post.commentsCount + 1
            }
          }
        : current
    )

    try {
      const comments = await commentService.getAllPostComments(postId)
      setDetails(current =>
        current?.postId === postId
          ? {
              ...current,
              comments,
              post: { ...current.post, commentsCount: comments.length }
            }
          : current
      )
    } catch {
      toast.error('Comment was posted, but the list could not be refreshed.')
    }
  }

  async function handleUpdateComment (
    postId: string,
    commentId: string,
    content: string
  ) {
    await commentService.updateComment(postId, commentId, content)
    setDetails(current =>
      current?.postId === postId
        ? {
            ...current,
            comments: current.comments.map(comment =>
              comment._id === commentId
                ? { ...comment, content }
                : comment
            ),
            post: {
              ...current.post,
              topComment:
                current.post.topComment?._id === commentId
                  ? { ...current.post.topComment, content }
                  : current.post.topComment
            }
          }
        : current
    )
  }

  async function handleDeleteComment (postId: string, commentId: string) {
    await commentService.deleteComment(postId, commentId)
    setDetails(current => {
      if (current?.postId !== postId) return current

      const comments = current.comments.filter(
        comment => comment._id !== commentId
      )
      const topComment =
        current.post.topComment?._id === commentId
          ? comments[0] ?? null
          : current.post.topComment

      return {
        ...current,
        comments,
        post: {
          ...current.post,
          commentsCount: comments.length,
          topComment
        }
      }
    })
  }

  if (
    !isValidPostId(PostId) ||
    (loadError?.postId === PostId && loadError.notFound)
  ) {
    return <Navigate to='/404' replace />
  }

  if (isLoading) return <PostDetailsLoading />

  if (!currentDetails) {
    return (
      <div className='mx-auto max-w-3xl px-4 py-8 sm:py-10'>
        <Link
          to='/'
          className='mb-6 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-[#548FA5] shadow-sm transition hover:bg-[#91C5D7]/15'
        >
          <FontAwesomeIcon icon={faArrowLeft} />
          Back to feed
        </Link>

        <div className='rounded-3xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm'>
          <div className='mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl bg-[#91C5D7]/15 text-2xl text-[#548FA5]'>
            <FontAwesomeIcon icon={faMessage} />
          </div>

          <h1 className='text-xl font-bold text-slate-800'>Post unavailable</h1>

          <p className='mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500'>
            {errorMessage || 'This post could not be found.'}
          </p>

          <Link
            to='/'
            className='mt-6 inline-flex items-center justify-center rounded-xl bg-[#548FA5] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#315F70]'
          >
            Return to feed
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className='mx-auto flex max-w-3xl flex-col gap-6 px-4 py-6 sm:py-8'>
      {/* Page Header */}
      <header className='flex flex-col gap-5'>
        <Link
          to='/'
          className='inline-flex w-fit items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-[#91C5D7] hover:bg-[#91C5D7]/10 hover:text-[#315F70]'
        >
          <FontAwesomeIcon icon={faArrowLeft} />
          Back to feed
        </Link>
      </header>

      {/* Post */}
      <PostCard
        post={currentDetails.post}
        comments={currentDetails.comments}
        onLike={handleLikePost}
        onCreateComment={handleCreateComment}
        onUpdateComment={handleUpdateComment}
        onDeleteComment={handleDeleteComment}
        onDelete={handleDeletePost}
        onUpdate={handleUpdatePost}
      />
    </div>
  )
}
