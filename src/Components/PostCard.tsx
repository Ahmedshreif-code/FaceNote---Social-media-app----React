import { useContext, useEffect, useRef, useState } from 'react'
import type { Post } from '../Interfaces/Post'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faEllipsis,
  faGlobe,
  faLock,
  faThumbsUp,
  faComment,
  faComments,
  faShareNodes,
  faRepeat,
  faUser,
  faPenToSquare,
  faTrash,
  faXmark,
  faImage,
  faPaperPlane,
  faSpinner
} from '@fortawesome/free-solid-svg-icons'
import timeAgoFun from '../helpers/TimeAgofun'
import { Link } from 'react-router-dom'
import type { Comments } from '../Interfaces/Comment'
import { AuthContext } from '../Context/AuthContext/AuthContext'
import axios from 'axios'
import toast from 'react-hot-toast'
import CreateComment from './CreateComment'

interface PostCardProps {
  post: Post
  onLike?: (postId: string) => Promise<void>
  onComment?: (postId: string) => void
  onCreateComment?: (postId: string, content: string) => Promise<void>
  onUpdateComment?: (
    postId: string,
    commentId: string,
    content: string
  ) => Promise<void>
  onDeleteComment?: (postId: string, commentId: string) => Promise<void>
  onShare?: (postId: string) => void
  onViewDetails?: (postId: string) => void
  onDelete?: (postId: string) => Promise<void>
  onUpdate?: (
    postId: string,
    body: string,
    image: File | null
  ) => Promise<void>
  isLiked?: boolean
  showTopComment?: boolean
  comments?: Comments[]
}

export default function PostCard ({
  post,
  onLike,
  onComment,
  onCreateComment,
  onUpdateComment,
  onDeleteComment,
  onShare,
  onViewDetails,
  onDelete,
  onUpdate,
  isLiked = false,
  showTopComment = true,
  comments
}: PostCardProps) {
  const hasComments = Boolean(comments?.length)
  const { user } = useContext(AuthContext)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)
  const [editBody, setEditBody] = useState(post.body)
  const [editImage, setEditImage] = useState<File | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isLiking, setIsLiking] = useState(false)
  const isLikingRef = useRef(false)
  const [showCommentInput, setShowCommentInput] = useState(false)
  const [openCommentMenuId, setOpenCommentMenuId] = useState<string | null>(
    null
  )
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null)
  const [editingCommentContent, setEditingCommentContent] = useState('')
  const [isUpdatingComment, setIsUpdatingComment] = useState(false)
  const [commentToDelete, setCommentToDelete] = useState<string | null>(null)
  const [isDeletingComment, setIsDeletingComment] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const commentMenuRef = useRef<HTMLDivElement>(null)
  const currentUserId = user?._id ?? user?.id
  const isOwnPost = Boolean(
    user && (user._id === post.user._id || user.id === post.user._id)
  )
  const hasLikedPost =
    isLiked || Boolean(currentUserId && post.likes.includes(currentUserId))

  useEffect(() => {
    if (!isMenuOpen) return

    const handlePointerDown = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setIsMenuOpen(false)
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMenuOpen(false)
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isMenuOpen])

  useEffect(() => {
    if (!openCommentMenuId) return

    const handlePointerDown = (event: MouseEvent) => {
      if (!commentMenuRef.current?.contains(event.target as Node)) {
        setOpenCommentMenuId(null)
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenCommentMenuId(null)
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [openCommentMenuId])

  const openEditDialog = () => {
    setEditBody(post.body)
    setEditImage(null)
    setIsMenuOpen(false)
    setIsEditing(true)
  }

  const handleUpdate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!onUpdate || isSaving) return

    try {
      setIsSaving(true)
      await onUpdate(post._id, editBody.trim(), editImage)
      setIsEditing(false)
      toast.success('Post updated successfully.')
    } catch (error) {
      const message =
        axios.isAxiosError(error) &&
        typeof error.response?.data?.message === 'string'
          ? error.response.data.message
          : 'Unable to update post. Please try again.'
      toast.error(message)
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!onDelete || isDeleting) return

    try {
      setIsDeleting(true)
      await onDelete(post._id)
      setIsConfirmingDelete(false)
      toast.success('Post deleted successfully.')
    } catch (error) {
      const message =
        axios.isAxiosError(error) &&
        typeof error.response?.data?.message === 'string'
          ? error.response.data.message
          : 'Unable to delete post. Please try again.'
      toast.error(message)
    } finally {
      setIsDeleting(false)
    }
  }

  const openDeleteDialog = () => {
    setIsMenuOpen(false)
    setIsConfirmingDelete(true)
  }

  const handleLike = async () => {
    if (!onLike || isLikingRef.current) return

    try {
      isLikingRef.current = true
      setIsLiking(true)
      await onLike(post._id)
    } catch (error) {
      const message =
        axios.isAxiosError(error) &&
        typeof error.response?.data?.message === 'string'
          ? error.response.data.message
          : 'Unable to update like. Please try again.'
      toast.error(message)
    } finally {
      isLikingRef.current = false
      setIsLiking(false)
    }
  }

  const openCommentEditor = (comment: Comments) => {
    setEditingCommentId(comment._id)
    setEditingCommentContent(comment.content)
    setOpenCommentMenuId(null)
  }

  const handleUpdateComment = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()
    if (!editingCommentId || !onUpdateComment || isUpdatingComment) return

    try {
      setIsUpdatingComment(true)
      await onUpdateComment(
        post._id,
        editingCommentId,
        editingCommentContent.trim()
      )
      setEditingCommentId(null)
      toast.success('Comment updated.')
    } catch (error) {
      const message =
        axios.isAxiosError(error) &&
        typeof error.response?.data?.message === 'string'
          ? error.response.data.message
          : 'Unable to update comment. Please try again.'
      toast.error(message)
    } finally {
      setIsUpdatingComment(false)
    }
  }

  const handleDeleteComment = async () => {
    if (!commentToDelete || !onDeleteComment || isDeletingComment) return

    try {
      setIsDeletingComment(true)
      await onDeleteComment(post._id, commentToDelete)
      setCommentToDelete(null)
      toast.success('Comment deleted.')
    } catch (error) {
      const message =
        axios.isAxiosError(error) &&
        typeof error.response?.data?.message === 'string'
          ? error.response.data.message
          : 'Unable to delete comment. Please try again.'
      toast.error(message)
    } finally {
      setIsDeletingComment(false)
    }
  }

  return (
    <>
      <article className='overflow-visible rounded-3xl border border-slate-200/80 bg-white shadow-sm transition-shadow duration-300 hover:shadow-lg hover:shadow-slate-900/5'>
        <div className='p-5 pb-4'>
          <div className='flex items-start justify-between'>
            <div className='flex min-w-0 items-center gap-3'>
              <img
                src={post.user.photo}
                alt={post.user.name}
                className='size-12 shrink-0 rounded-full object-cover ring-2 ring-[#91C5D7]/35 ring-offset-2 ring-offset-white'
              />

              <div className='min-w-0'>
                <h3 className='truncate text-sm font-bold text-slate-800'>
                  {post.user.name}
                </h3>

                <div className='mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-slate-500'>
                  <span className='truncate'>@{post.user.username}</span>
                  <span aria-hidden='true'>·</span>
                  <span>{timeAgoFun(post.createdAt)}</span>
                  <span aria-hidden='true'>·</span>

                  <FontAwesomeIcon
                    icon={post.privacy === 'public' ? faGlobe : faLock}
                    className='text-[#548FA5]'
                  />

                  <span className='capitalize'>{post.privacy}</span>
                </div>
              </div>
            </div>

            {isOwnPost && (onDelete || onUpdate) && (
              <div ref={menuRef} className='relative ml-2 shrink-0'>
                <button
                  type='button'
                  aria-label='Post options'
                  aria-haspopup='menu'
                  aria-expanded={isMenuOpen}
                  onClick={() => setIsMenuOpen(open => !open)}
                  className='grid size-9 place-items-center rounded-full text-slate-500 transition-colors hover:bg-[#91C5D7]/15 hover:text-[#315F70]'
                >
                  <FontAwesomeIcon icon={faEllipsis} />
                </button>

                {isMenuOpen && (
                  <div
                    role='menu'
                    aria-label='Post actions'
                    className='absolute right-0 top-full z-30 mt-2 w-44 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/10'
                  >
                    {onUpdate && (
                      <button
                        type='button'
                        role='menuitem'
                        onClick={openEditDialog}
                        className='flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-700 transition-colors hover:bg-[#91C5D7]/15 hover:text-[#315F70]'
                      >
                        <FontAwesomeIcon
                          icon={faPenToSquare}
                          className='w-4 text-[#548FA5]'
                        />
                        Edit post
                      </button>
                    )}
                    {onDelete && (
                      <button
                        type='button'
                        role='menuitem'
                        onClick={openDeleteDialog}
                        disabled={isDeleting}
                        className='flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50'
                      >
                        <FontAwesomeIcon icon={faTrash} className='w-4' />
                        {isDeleting ? 'Deleting...' : 'Delete post'}
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {post.body && (
            <p className='mt-4 whitespace-pre-wrap wrap-break-word text-[15px] leading-7 text-slate-700'>
              {post.body}
            </p>
          )}
        </div>

        {post.image && (
          <img
            src={post.image}
            alt='Post'
            className={`${hasComments? "max-h-160" : 'max-h-136'}  w-full border-y border-slate-100 object-cover`}
          />
        )}

        <div className='px-5 py-3.5'>
          <div className='flex flex-wrap items-center justify-between gap-x-3 gap-y-2 text-xs text-slate-500 sm:text-sm'>
            <div className='flex items-center gap-2'>
              <span className='flex size-5 items-center justify-center rounded-full bg-[#548FA5] text-white'>
                <FontAwesomeIcon icon={faThumbsUp} className='text-[10px]' />
              </span>

              <span>{post.likesCount} likes</span>
            </div>

            <div className='flex flex-wrap items-center gap-x-3 gap-y-1.5'>
              <span className='flex items-center gap-1.5'>
                <FontAwesomeIcon icon={faRepeat} className='text-[10px]' />
                {post.sharesCount} shares
              </span>

              <span>{post.commentsCount} comments</span>

              {!hasComments && (
                <Link
                  to={`/${post._id}`}
                  type='button'
                  onClick={() => onViewDetails?.(post._id)}
                  className='font-semibold text-[#548FA5] transition-colors hover:text-[#315F70] hover:underline'
                >
                  View details
                </Link>
              )}
            </div>
          </div>
        </div>

        <div className='mx-5 border-t border-slate-100' />

        <div className='grid grid-cols-3 gap-1 px-3 py-2'>
          <button
            type='button'
            onClick={handleLike}
            disabled={isLiking || !onLike}
            className={`flex items-center justify-center gap-2 cursor-pointer rounded-xl py-2.5 text-sm font-semibold transition-colors hover:bg-[#91C5D7]/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#548FA5] disabled:cursor-not-allowed disabled:opacity-50 ${
              hasLikedPost
                ? 'bg-[#91C5D7]/15 text-[#315F70]'
                : 'text-slate-500'
            }`}
          >
            <FontAwesomeIcon
              icon={faThumbsUp}
              className={isLiking ? 'animate-pulse' : ''}
            />
            {isLiking ? 'Like' : hasLikedPost ? 'Liked' : 'Like'}
          </button>

          <button
            type='button'
            onClick={() => {
              setShowCommentInput(open => !open)
              onComment?.(post._id)
            }}
            className='flex items-center justify-center gap-2 cursor-pointer rounded-xl py-2.5 text-sm font-semibold text-slate-500 transition-colors hover:bg-[#91C5D7]/15 hover:text-[#315F70] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#548FA5]'
          >
            <FontAwesomeIcon icon={faComment} />
            Comment
          </button>

          <button
            type='button'
            onClick={() => onShare?.(post._id)}
            className='flex items-center justify-center gap-2 cursor-pointer rounded-xl py-2.5 text-sm font-semibold text-slate-500 transition-colors hover:bg-[#91C5D7]/15 hover:text-[#315F70] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#548FA5]'
          >
            <FontAwesomeIcon icon={faShareNodes} />
            Share
          </button>
        </div>
        {showCommentInput && onCreateComment && (
          <div className='border-t border-slate-100 px-5 py-4'>
            <CreateComment
              onCreateComment={content =>
                onCreateComment(post._id, content)
              }
            />
          </div>
        )}
        {!hasComments && showTopComment && post.topComment && (
          <div className='px-5 pb-5'>
            <div className='rounded-2xl border border-[#91C5D7]/25 bg-[#91C5D7]/8 p-3.5'>
              <h4 className='mb-3 text-[11px] font-bold uppercase tracking-wider text-[#548FA5]'>
                Top comment
              </h4>

              <div className='flex items-start gap-3'>
                <img
                  src={post.topComment.commentCreator.photo}
                  alt={post.topComment.commentCreator.name}
                  className='size-9 shrink-0 rounded-full object-cover ring-1 ring-white'
                />

                <div className='min-w-0 flex-1 rounded-2xl bg-white px-3.5 py-2.5 shadow-sm shadow-slate-900/5'>
                  <div className='flex items-start justify-between gap-2'>
                    <div className='min-w-0'>
                      <h5 className='text-xs font-bold text-slate-800'>
                        {post.topComment.commentCreator.name}
                      </h5>
                      <div className='mt-1 flex flex-wrap items-center gap-x-1.5 text-[11px] text-slate-400'>
                        {post.topComment.commentCreator.username && (
                          <span>
                            @{post.topComment.commentCreator.username}
                          </span>
                        )}
                        {post.topComment.createdAt && (
                          <>
                            {post.topComment.commentCreator.username && (
                              <span aria-hidden='true'>·</span>
                            )}
                            <time>{timeAgoFun(post.topComment.createdAt)}</time>
                          </>
                        )}
                      </div>
                    </div>

                    {((currentUserId ===
                      post.topComment.commentCreator._id &&
                      onUpdateComment) ||
                      ((currentUserId ===
                        post.topComment.commentCreator._id ||
                        isOwnPost) &&
                        onDeleteComment)) && (
                      <div
                        ref={
                          openCommentMenuId === post.topComment._id
                            ? commentMenuRef
                            : null
                        }
                        className='relative -mr-2 -mt-2 shrink-0'
                      >
                        <button
                          type='button'
                          aria-label='Top comment options'
                          aria-haspopup='menu'
                          aria-expanded={
                            openCommentMenuId === post.topComment._id
                          }
                          onClick={() =>
                            setOpenCommentMenuId(current =>
                              current === post.topComment?._id
                                ? null
                                : post.topComment?._id ?? null
                            )
                          }
                          className='grid size-8 place-items-center rounded-full text-slate-400 transition-colors hover:bg-[#91C5D7]/15 hover:text-[#315F70]'
                        >
                          <FontAwesomeIcon icon={faEllipsis} />
                        </button>

                        {openCommentMenuId === post.topComment._id && (
                          <div
                            role='menu'
                            aria-label='Top comment actions'
                            className='absolute right-0 top-full z-100 mt-1 w-44 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/10'
                          >
                            {currentUserId ===
                              post.topComment.commentCreator._id &&
                              onUpdateComment && (
                                <button
                                  type='button'
                                  role='menuitem'
                                  onClick={() =>
                                    openCommentEditor(post.topComment!)
                                  }
                                  className='flex w-full items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2.5 text-left text-xs font-medium text-slate-700 transition-colors hover:bg-[#91C5D7]/15 hover:text-[#315F70]'
                                >
                                  <FontAwesomeIcon
                                    icon={faPenToSquare}
                                    className='w-4 text-[#548FA5]'
                                  />
                                  Edit comment
                                </button>
                              )}
                            {(currentUserId ===
                              post.topComment.commentCreator._id ||
                              isOwnPost) &&
                              onDeleteComment && (
                                <button
                                  type='button'
                                  role='menuitem'
                                  onClick={() => {
                                    setOpenCommentMenuId(null)
                                    setCommentToDelete(post.topComment!._id)
                                  }}
                                  className='flex w-full items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2.5 text-left text-xs font-medium text-red-600 transition-colors hover:bg-red-50'
                                >
                                  <FontAwesomeIcon
                                    icon={faTrash}
                                    className='w-4'
                                  />
                                  Delete comment
                                </button>
                              )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {editingCommentId === post.topComment._id ? (
                    <form
                      onSubmit={handleUpdateComment}
                      className='mt-2 flex items-center gap-1 rounded-full border border-slate-200 bg-white py-1 pl-3 pr-1 shadow-sm transition focus-within:border-[#91C5D7] focus-within:ring-2 focus-within:ring-[#91C5D7]/20'
                    >
                      <input
                        autoFocus
                        type='text'
                        aria-label='Edit top comment'
                        value={editingCommentContent}
                        onChange={event =>
                          setEditingCommentContent(event.target.value)
                        }
                        disabled={isUpdatingComment}
                        className='h-9 min-w-0 flex-1 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400 disabled:opacity-60'
                      />
                      <button
                        type='button'
                        aria-label='Cancel editing comment'
                        disabled={isUpdatingComment}
                        onClick={() => setEditingCommentId(null)}
                        className='grid size-8 shrink-0 place-items-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50'
                      >
                        <FontAwesomeIcon icon={faXmark} />
                      </button>
                      <button
                        type='submit'
                        aria-label='Save comment'
                        disabled={
                          !editingCommentContent.trim() || isUpdatingComment
                        }
                        className='grid size-8 shrink-0 place-items-center rounded-full bg-[#548FA5] text-white transition-colors hover:bg-[#315F70] disabled:cursor-not-allowed disabled:opacity-50'
                      >
                        <FontAwesomeIcon
                          icon={isUpdatingComment ? faSpinner : faPaperPlane}
                          className={`text-xs ${
                            isUpdatingComment ? 'animate-spin' : ''
                          }`}
                        />
                      </button>
                    </form>
                  ) : (
                    <p className='mt-1 wrap-break-word text-sm leading-6 text-slate-600'>
                      {post.topComment.content}
                    </p>
                  )}
                </div>
              </div>

              {comments === undefined && post.commentsCount > 1 && (
                <Link
                  type='button'
                  to={`/${post._id}`}
                  className='mt-3 text-xs font-semibold text-[#548FA5] transition-colors hover:text-[#315F70] hover:underline'
                >
                  View all comments
                </Link>
              )}
            </div>
          </div>
        )}
      </article>

      {hasComments && (
        <section
          aria-labelledby={`post-comments-${post._id}`}
          className='rounded-3xl border border-slate-200/80 bg-white shadow-sm'
        >
          <header className='flex items-center justify-between border-b border-slate-100 px-5 py-5 sm:px-6'>
            <div className='flex items-center gap-3'>
              <div className='flex size-11 items-center justify-center rounded-2xl bg-[#91C5D7]/15 text-lg text-[#548FA5]'>
                <FontAwesomeIcon icon={faComments} />
              </div>

              <div>
                <h2
                  id={`post-comments-${post._id}`}
                  className='text-base font-bold text-slate-800 sm:text-lg'
                >
                  Comments
                </h2>
                <p className='mt-0.5 text-xs text-slate-400'>
                  Join the conversation
                </p>
              </div>
            </div>

            <span className='flex min-w-9 items-center justify-center rounded-full bg-[#548FA5] px-3 py-1.5 text-sm font-bold text-white'>
              {comments?.length}
            </span>
          </header>

          <ul className='divide-y divide-slate-100 px-4 sm:px-6'>
            {comments?.map(comment => {
              const isOwnComment =
                currentUserId === comment.commentCreator._id
              const canEditComment = isOwnComment && onUpdateComment
              const canDeleteComment =
                (isOwnComment || isOwnPost) && onDeleteComment

              return (
                <li
                  key={comment._id}
                  className='flex gap-3 py-5 transition-colors'
                >
                  <div className='flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#91C5D7]/20 text-[#548FA5] ring-2 ring-white'>
                    {comment.commentCreator.photo ? (
                      <img
                        src={comment.commentCreator.photo}
                        alt={comment.commentCreator.name}
                        className='size-full object-cover'
                      />
                    ) : (
                      <FontAwesomeIcon icon={faUser} />
                    )}
                  </div>

                  <div className='min-w-0 flex-1'>
                    <div className='flex items-start justify-between gap-2'>
                      <div className='min-w-0'>
                        <h3 className='text-sm font-bold text-slate-800'>
                          {comment.commentCreator.name}
                        </h3>

                        <div className='mt-1 flex flex-wrap items-center gap-x-1.5 text-xs text-slate-400'>
                          {comment.commentCreator.username && (
                            <span>
                              @{comment.commentCreator.username}
                            </span>
                          )}
                          {comment.createdAt && (
                            <>
                              {comment.commentCreator.username && (
                                <span aria-hidden='true'>·</span>
                              )}
                              <time>{timeAgoFun(comment.createdAt)}</time>
                            </>
                          )}
                        </div>
                      </div>

                      {(canEditComment || canDeleteComment) && (
                        <div
                          ref={
                            openCommentMenuId === comment._id
                              ? commentMenuRef
                              : null
                          }
                          className='relative shrink-0'
                        >
                          <button
                            type='button'
                            aria-label='Comment options'
                            aria-haspopup='menu'
                            aria-expanded={openCommentMenuId === comment._id}
                            onClick={() =>
                              setOpenCommentMenuId(current =>
                                current === comment._id ? null : comment._id
                              )
                            }
                            className='grid size-8 place-items-center rounded-full text-slate-400 transition-colors hover:bg-[#91C5D7]/15 hover:text-[#315F70]'
                          >
                            <FontAwesomeIcon icon={faEllipsis} />
                          </button>

                          {openCommentMenuId === comment._id && (
                            <div
                              role='menu'
                              aria-label='Comment actions'
                              className='absolute right-0 top-full z-30 mt-1 w-44 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/10'
                            >
                              {canEditComment && (
                                <button
                                  type='button'
                                  role='menuitem'
                                  onClick={() => openCommentEditor(comment)}
                                  className='flex w-full items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2.5 text-left text-xs font-medium text-slate-700 transition-colors hover:bg-[#91C5D7]/15 hover:text-[#315F70]'
                                >
                                  <FontAwesomeIcon
                                    icon={faPenToSquare}
                                    className='w-4 text-[#548FA5]'
                                  />
                                  Edit comment
                                </button>
                              )}
                              {canDeleteComment && (
                                <button
                                  type='button'
                                  role='menuitem'
                                  onClick={() => {
                                    setOpenCommentMenuId(null)
                                    setCommentToDelete(comment._id)
                                  }}
                                  className='flex w-full items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2.5 text-left text-xs font-medium text-red-600 transition-colors hover:bg-red-50'
                                >
                                  <FontAwesomeIcon
                                    icon={faTrash}
                                    className='w-4'
                                  />
                                  Delete comment
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {editingCommentId === comment._id ? (
                      <form
                        onSubmit={handleUpdateComment}
                        className='mt-2 flex items-center gap-1 rounded-full border border-slate-200 bg-white py-1 pl-3 pr-1 shadow-sm transition focus-within:border-[#91C5D7] focus-within:ring-2 focus-within:ring-[#91C5D7]/20'
                      >
                        <input
                          autoFocus
                          type='text'
                          aria-label='Edit comment'
                          value={editingCommentContent}
                          onChange={event =>
                            setEditingCommentContent(event.target.value)
                          }
                          disabled={isUpdatingComment}
                          className='h-9 min-w-0 flex-1 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400 disabled:opacity-60'
                        />
                        <button
                          type='button'
                          aria-label='Cancel editing comment'
                          disabled={isUpdatingComment}
                          onClick={() => setEditingCommentId(null)}
                          className='grid size-8 shrink-0 place-items-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50'
                        >
                          <FontAwesomeIcon icon={faXmark} />
                        </button>
                        <button
                          type='submit'
                          aria-label='Save comment'
                          disabled={
                            !editingCommentContent.trim() || isUpdatingComment
                          }
                          className='grid size-8 shrink-0 place-items-center rounded-full bg-[#548FA5] text-white transition-colors hover:bg-[#315F70] disabled:cursor-not-allowed disabled:opacity-50'
                        >
                          <FontAwesomeIcon
                            icon={isUpdatingComment ? faSpinner : faPaperPlane}
                            className={`text-xs ${
                              isUpdatingComment ? 'animate-spin' : ''
                            }`}
                          />
                        </button>
                      </form>
                    ) : (
                      <div className='mt-2 rounded-2xl rounded-tl-md bg-slate-50 px-4 py-3'>
                        <p className='whitespace-pre-wrap wrap-break-word text-sm leading-7 text-slate-600'>
                          {comment.content}
                        </p>
                      </div>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {isEditing && (
        <div
          className='fixed inset-0 z-100 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm'
          onMouseDown={event => {
            if (event.target === event.currentTarget && !isSaving) {
              setIsEditing(false)
            }
          }}
        >
          <form
            role='dialog'
            aria-modal='true'
            aria-labelledby={`edit-post-title-${post._id}`}
            onSubmit={handleUpdate}
            className='w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6'
          >
            <div className='mb-5 flex items-center justify-between'>
              <h2
                id={`edit-post-title-${post._id}`}
                className='text-lg font-bold text-slate-800'
              >
                Edit post
              </h2>
              <button
                type='button'
                aria-label='Close edit dialog'
                disabled={isSaving}
                onClick={() => setIsEditing(false)}
                className='grid size-9 place-items-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 disabled:opacity-50'
              >
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </div>

            <label
              htmlFor={`edit-post-body-${post._id}`}
              className='mb-2 block text-sm font-semibold text-slate-700'
            >
              Post text
            </label>
            <textarea
              id={`edit-post-body-${post._id}`}
              value={editBody}
              onChange={event => setEditBody(event.target.value)}
              rows={5}
              disabled={isSaving}
              className='w-full resize-y rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-800 outline-none transition focus:border-[#91C5D7] focus:bg-white focus:ring-2 focus:ring-[#91C5D7]/20 disabled:opacity-60'
            />

            <label className='mt-4 flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600 transition-colors hover:border-[#91C5D7] hover:bg-[#91C5D7]/10 hover:text-[#315F70]'>
              <FontAwesomeIcon icon={faImage} className='text-[#548FA5]' />
              {editImage ? editImage.name : 'Replace post image'}
              <input
                type='file'
                accept='image/*'
                disabled={isSaving}
                onChange={event =>
                  setEditImage(event.target.files?.[0] ?? null)
                }
                className='sr-only'
              />
            </label>

            <div className='mt-6 flex justify-end gap-3'>
              <button
                type='button'
                disabled={isSaving}
                onClick={() => setIsEditing(false)}
                className='rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-50'
              >
                Cancel
              </button>
              <button
                type='submit'
                disabled={isSaving}
                className='rounded-xl bg-[#548FA5] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#315F70] disabled:cursor-not-allowed disabled:opacity-50'
              >
                {isSaving ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {isConfirmingDelete && (
        <div
          className='fixed inset-0 z-100 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm'
          onMouseDown={event => {
            if (event.target === event.currentTarget && !isDeleting) {
              setIsConfirmingDelete(false)
            }
          }}
        >
          <div
            role='alertdialog'
            aria-modal='true'
            aria-labelledby={`delete-post-title-${post._id}`}
            aria-describedby={`delete-post-description-${post._id}`}
            className='w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-2xl sm:p-7'
          >
            <div className='mx-auto flex size-14 items-center justify-center rounded-2xl bg-red-50 text-xl text-red-500 ring-1 ring-red-100'>
              <FontAwesomeIcon icon={faTrash} />
            </div>

            <h2
              id={`delete-post-title-${post._id}`}
              className='mt-5 text-lg font-bold text-slate-800'
            >
              Delete this post?
            </h2>
            <p
              id={`delete-post-description-${post._id}`}
              className='mx-auto mt-2 max-w-xs text-sm leading-6 text-slate-500'
            >
              This post will be permanently removed. You can’t undo this
              action.
            </p>

            <div className='mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-center'>
              <button
                type='button'
                disabled={isDeleting}
                onClick={() => setIsConfirmingDelete(false)}
                className='rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50'
              >
                Cancel
              </button>
              <button
                type='button'
                disabled={isDeleting}
                onClick={handleDelete}
                className='rounded-xl bg-red-500 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60'
              >
                {isDeleting ? 'Deleting...' : 'Yes, delete post'}
              </button>
            </div>
          </div>
        </div>
      )}

      {commentToDelete && (
        <div
          className='fixed inset-0 z-100 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm'
          onMouseDown={event => {
            if (event.target === event.currentTarget && !isDeletingComment) {
              setCommentToDelete(null)
            }
          }}
        >
          <div
            role='alertdialog'
            aria-modal='true'
            aria-labelledby={`delete-comment-title-${commentToDelete}`}
            className='w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-2xl sm:p-7'
          >
            <div className='mx-auto flex size-14 items-center justify-center rounded-2xl bg-red-50 text-xl text-red-500 ring-1 ring-red-100'>
              <FontAwesomeIcon icon={faTrash} />
            </div>
            <h2
              id={`delete-comment-title-${commentToDelete}`}
              className='mt-5 text-lg font-bold text-slate-800'
            >
              Delete this comment?
            </h2>
            <p className='mx-auto mt-2 max-w-xs text-sm leading-6 text-slate-500'>
              This comment will be permanently removed.
            </p>

            <div className='mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-center'>
              <button
                type='button'
                disabled={isDeletingComment}
                onClick={() => setCommentToDelete(null)}
                className='rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50'
              >
                Cancel
              </button>
              <button
                type='button'
                disabled={isDeletingComment}
                onClick={handleDeleteComment}
                className='rounded-xl bg-red-500 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60'
              >
                {isDeletingComment ? 'Deleting...' : 'Yes, delete comment'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
