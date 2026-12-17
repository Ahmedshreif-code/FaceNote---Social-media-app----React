import {
  useContext,
  useEffect,
  useRef,
  useState,
  type ChangeEvent
} from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faBookmark,
  faEnvelope,
  faNewspaper,
  faUsers
} from '@fortawesome/free-solid-svg-icons'
import axios from 'axios'
import toast from 'react-hot-toast'
import { AuthContext } from '../Context/AuthContext/AuthContext'
import type { Post } from '../Interfaces/Post'
import commentService from '../Services/CommentServices'
import postService from '../Services/PostServices'
import userServices from '../Services/UserServices'
import PostCard from '../Components/PostCard'
import PostLoading from '../Components/PostLoading'

function getErrorMessage (error: unknown) {
  return axios.isAxiosError(error) &&
    typeof error.response?.data?.message === 'string'
    ? error.response.data.message
    : 'Unable to load your posts. Please try again.'
}

async function createZoomedPhoto (
  photo: File,
  zoom: number,
  image: HTMLImageElement | null
): Promise<File> {
  if (!image?.naturalWidth || !image.naturalHeight) {
    throw new Error('The selected image could not be loaded.')
  }

  const cropSize = Math.min(image.naturalWidth, image.naturalHeight) / zoom
  const sourceX = (image.naturalWidth - cropSize) / 2
  const sourceY = (image.naturalHeight - cropSize) / 2
  const canvas = document.createElement('canvas')
  const outputSize = 512
  canvas.width = outputSize
  canvas.height = outputSize

  const context = canvas.getContext('2d')
  if (!context) {
    throw new Error('Unable to prepare the selected image.')
  }

  const outputType =
    photo.type === 'image/png'
      ? 'image/png'
      : photo.type === 'image/webp'
      ? 'image/webp'
      : 'image/jpeg'

  if (outputType === 'image/jpeg') {
    context.fillStyle = '#fff'
    context.fillRect(0, 0, outputSize, outputSize)
  }

  context.drawImage(
    image,
    sourceX,
    sourceY,
    cropSize,
    cropSize,
    0,
    0,
    outputSize,
    outputSize
  )

  const blob = await new Promise<Blob | null>(resolve => {
    canvas.toBlob(resolve, outputType, 0.92)
  })
  if (!blob) {
    throw new Error('Unable to prepare the selected image.')
  }

  const extension =
    blob.type === 'image/png'
      ? 'png'
      : blob.type === 'image/webp'
      ? 'webp'
      : 'jpg'
  const baseName = photo.name.replace(/\.[^.]+$/, '') || 'profile-photo'
  return new File([blob], `${baseName}.${extension}`, { type: blob.type })
}

export default function Profile () {
  const { user, setUser } = useContext(AuthContext)
  const [posts, setPosts] = useState<Post[]>([])
  const [isLoadingPosts, setIsLoadingPosts] = useState(true)
  const [postsError, setPostsError] = useState('')
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false)
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null)
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null)
  const [photoZoom, setPhotoZoom] = useState(1)
  const photoInputRef = useRef<HTMLInputElement>(null)
  const photoPreviewRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    if (!photoPreviewUrl) return

    return () => URL.revokeObjectURL(photoPreviewUrl)
  }, [photoPreviewUrl])

  async function getMyPosts () {
    try {
      const myPosts = await postService.getMyPosts()
      setPosts(myPosts)
      setPostsError('')
    } catch (error) {
      const message = getErrorMessage(error)
      setPostsError(message)
      toast.error(message)
    } finally {
      setIsLoadingPosts(false)
    }
  }

  function retryGetMyPosts () {
    setIsLoadingPosts(true)
    void getMyPosts()
  }

  async function handleProfilePhotoChange (
    event: ChangeEvent<HTMLInputElement>
  ) {
    const photo = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!photo) return

    if (!photo.type.startsWith('image/')) {
      toast.error('Please select an image file.')
      return
    }

    setSelectedPhoto(photo)
    setPhotoPreviewUrl(URL.createObjectURL(photo))
    setPhotoZoom(1)
  }

  function cancelProfilePhotoChange () {
    if (isUploadingPhoto) return
    setSelectedPhoto(null)
    setPhotoPreviewUrl(null)
    setPhotoZoom(1)
  }

  async function saveProfilePhotoChange () {
    if (!selectedPhoto) return

    setIsUploadingPhoto(true)
    try {
      const zoomedPhoto = await createZoomedPhoto(
        selectedPhoto,
        photoZoom,
        photoPreviewRef.current
      )
      const response = await userServices.uploadProfilePhoto(zoomedPhoto)
      setSelectedPhoto(null)
      setPhotoPreviewUrl(null)
      setPhotoZoom(1)

      let profile
      try {
        profile = await userServices.getProfileData()
      } catch {
        toast.error(
          'Profile photo uploaded, but the profile could not be refreshed. Please reload the page.'
        )
        return
      }
      setUser(profile.data.user)
      setIsLoadingPosts(true)
      await getMyPosts()
      toast.success(response.message || 'Profile photo updated successfully.')
    } catch (error) {
      const message =
        axios.isAxiosError(error) &&
        typeof error.response?.data?.message === 'string'
          ? error.response.data.message
          : 'Unable to update your profile photo. Please try again.'
      toast.error(message)
    } finally {
      setIsUploadingPhoto(false)
    }
  }

  async function handleLikePost (postId: string) {
    await postService.likePost(postId)

    const userId = user?._id ?? user?.id
    if (!userId) return

    setPosts(currentPosts =>
      currentPosts.map(post => {
        if (post._id !== postId) return post

        const alreadyLiked = post.likes.includes(userId)
        return {
          ...post,
          likes: alreadyLiked
            ? post.likes.filter(id => id !== userId)
            : [...post.likes, userId],
          likesCount: Math.max(0, post.likesCount + (alreadyLiked ? -1 : 1))
        }
      })
    )
  }

  async function handleDeletePost (postId: string) {
    await postService.deletePost(postId)
    await getMyPosts()
  }

  async function handleUpdatePost (
    postId: string,
    body: string,
    image: File | null
  ) {
    await postService.updatePost(postId, body, image)
    await getMyPosts()
  }

  async function handleCreateComment (postId: string, content: string) {
    await commentService.createComment(postId, content)
    await getMyPosts()
  }

  async function handleUpdateComment (
    postId: string,
    commentId: string,
    content: string
  ) {
    await commentService.updateComment(postId, commentId, content)
    await getMyPosts()
  }

  async function handleDeleteComment (postId: string, commentId: string) {
    await commentService.deleteComment(postId, commentId)
    await getMyPosts()
  }

  useEffect(() => {
    let isActive = true

    postService
      .getMyPosts()
      .then(myPosts => {
        if (!isActive) return
        setPosts(myPosts)
        setPostsError('')
      })
      .catch(error => {
        if (!isActive) return
        const message = getErrorMessage(error)
        setPostsError(message)
        toast.error(message)
      })
      .finally(() => {
        if (isActive) setIsLoadingPosts(false)
      })

    return () => {
      isActive = false
    }
  }, [])

  const initials = user?.name
    ?.split(' ')
    .map(part => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <main className='min-h-screen px-4 pb-10'>
      <div className='mx-auto max-w-6xl'>
        <section className='overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/5'>
          <div className='relative h-48 overflow-hidden bg-linear-to-br from-[#315F70] via-[#548FA5] to-[#91C5D7] sm:h-56 lg:h-60'>
            {user?.cover && (
              <img
                src={user.cover}
                alt=''
                className='absolute inset-0 size-full object-cover'
              />
            )}
            <div className='absolute inset-0 bg-linear-to-t from-slate-950/45 via-slate-900/5 to-transparent' />
            <span className='absolute left-5 top-5 rounded-full border border-white/25 bg-slate-950/20 px-3 py-1.5 text-[10px] font-bold tracking-[0.18em] text-white backdrop-blur-sm sm:left-8 sm:top-7'>
              YOUR SPACE
            </span>
          </div>

          <div className='px-5 pb-6 sm:px-8 sm:pb-8 lg:px-10'>
            <div className='flex flex-col gap-5 md:flex-row md:items-end md:justify-between'>
              <div className='flex min-w-0 items-end gap-4 sm:gap-5'>
                <div className='group relative -mt-12 size-24 shrink-0 sm:-mt-14 sm:size-28'>
                  {user?.photo ? (
                    <img
                      src={user.photo}
                      alt={user.name}
                      className=' size-full rounded-full border-[5px] border-white bg-white object-cover shadow-lg'
                    />
                  ) : (
                    <div className=' grid size-full place-items-center rounded-full border-[5px] border-white bg-linear-to-br from-[#91C5D7] to-[#548FA5] text-2xl font-bold text-white shadow-lg'>
                      {initials || '?'}
                    </div>
                  )}
                  <input
                    ref={photoInputRef}
                    type='file'
                    accept='image/*'
                    className='hidden '
                    onChange={handleProfilePhotoChange}
                    aria-label='Choose a new profile photo'
                  />
                  <button
                    type='button'
                    onClick={() => photoInputRef.current?.click()}
                    disabled={isUploadingPhoto}
                    aria-label='Upload profile photo'
                    aria-busy={isUploadingPhoto}
                    className='cursor-pointer absolute inset-1 grid place-items-center rounded-full bg-slate-950/50 text-white opacity-100 transition-opacity hover:bg-slate-950/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#548FA5] disabled:cursor-wait sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100'
                  >
                    <i
                      className={`fa-solid ${
                        isUploadingPhoto ? 'fa-spinner animate-spin' : 'fa-plus'
                      } text-lg`}
                      aria-hidden='true'
                    />
                  </button>
                </div>

                <div className='min-w-0 pb-1'>
                  <h1 className='truncate text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl'>
                    {user?.name || 'Your profile'}
                  </h1>
                  {user?.username && (
                    <p className='mt-0.5 truncate text-sm font-medium text-slate-500'>
                      @{user.username}
                    </p>
                  )}
                  <span className='mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#548FA5]'>
                    <span className='size-1.5 rounded-full bg-[#548FA5]' />
                    Route Posts member
                  </span>
                </div>
              </div>

              <div className='grid grid-cols-2 gap-3 md:min-w-84'>
                {[
                  {
                    label: 'Followers',
                    value: user?.followersCount ?? user?.followers.length ?? 0,
                    icon: faUsers
                  },
                  {
                    label: 'Following',
                    value: user?.followingCount ?? user?.following.length ?? 0,
                    icon: faUsers
                  }
                ].map(stat => (
                  <div
                    key={stat.label}
                    className='flex items-center gap-3 rounded-2xl border border-[#91C5D7]/25 bg-[#91C5D7]/8 px-3 py-3.5 sm:px-4'
                  >
                    <span className='grid size-10 shrink-0 place-items-center rounded-xl bg-white text-[#548FA5] shadow-sm'>
                      <FontAwesomeIcon icon={stat.icon} />
                    </span>
                    <div className='min-w-0'>
                      <p className='text-xl font-extrabold leading-none text-slate-900'>
                        {stat.value}
                      </p>
                      <p className='mt-1 truncate text-[11px] font-semibold text-slate-500 sm:text-xs'>
                        {stat.label}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className='mt-6 grid gap-4 md:grid-cols-3'>
              <section className='rounded-2xl border border-slate-200 bg-slate-50/70 p-5 md:col-span-2'>
                <h2 className='text-sm font-bold text-slate-800'>About</h2>
                <div className='mt-4 flex flex-col gap-2.5 text-sm text-slate-500'>
                  {user?.email && (
                    <p className='flex items-center gap-2.5 break-all'>
                      <FontAwesomeIcon
                        icon={faEnvelope}
                        className='w-4 shrink-0 text-slate-400'
                      />
                      {user.email}
                    </p>
                  )}
                  <p className='flex items-center gap-2.5'>
                    <FontAwesomeIcon
                      icon={faUsers}
                      className='w-4 shrink-0 text-slate-400'
                    />
                    Active on Route Posts
                  </p>
                </div>
              </section>

              <div className='grid grid-cols-2 gap-3 md:grid-cols-1'>
                <div className='rounded-2xl border border-slate-200 bg-white p-4'>
                  <div className='flex items-center gap-2 text-[#548FA5]'>
                    <FontAwesomeIcon icon={faNewspaper} className='text-xs' />
                    <p className='text-[11px] font-bold uppercase tracking-wider'>
                      My posts
                    </p>
                  </div>
                  <p className='mt-2 text-2xl font-extrabold leading-none text-slate-900'>
                    {isLoadingPosts ? '—' : posts.length}
                  </p>
                </div>

                <div className='rounded-2xl border border-slate-200 bg-white p-4'>
                  <div className='flex items-center gap-2 text-[#548FA5]'>
                    <FontAwesomeIcon icon={faBookmark} className='text-xs' />
                    <p className='text-[11px] font-bold uppercase tracking-wider'>
                      Saved
                    </p>
                  </div>
                  <p className='mt-2 text-2xl font-extrabold leading-none text-slate-900'>
                    {user?.bookmarksCount ?? user?.bookmarks.length ?? 0}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className='mt-8'>
          <div className='mb-5 flex items-end justify-between gap-3'>
            <div>
              <p className='text-xs font-bold uppercase tracking-[0.18em] text-[#548FA5]'>
                Your activity
              </p>
              <h2 className='mt-1 text-2xl font-extrabold text-slate-900'>
                My posts
              </h2>
            </div>
            {!isLoadingPosts && !postsError && (
              <span className='rounded-full bg-[#91C5D7]/15 px-3 py-1 text-sm font-semibold text-[#315F70]'>
                {posts.length} {posts.length === 1 ? 'post' : 'posts'}
              </span>
            )}
          </div>

          <div className='mx-auto flex max-w-3xl flex-col gap-5'>
            {isLoadingPosts ? (
              <PostLoading />
            ) : postsError ? (
              <div className='rounded-3xl border border-red-100 bg-white px-6 py-10 text-center shadow-sm'>
                <p className='text-sm text-slate-600'>{postsError}</p>
                <button
                  type='button'
                  onClick={retryGetMyPosts}
                  className='mt-4 rounded-xl bg-[#548FA5] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#315F70]'
                >
                  Try again
                </button>
              </div>
            ) : posts.length > 0 ? (
              posts.map(post => (
                <PostCard
                  key={post._id}
                  post={post}
                  onLike={handleLikePost}
                  onCreateComment={handleCreateComment}
                  onUpdateComment={handleUpdateComment}
                  onDeleteComment={handleDeleteComment}
                  onDelete={handleDeletePost}
                  onUpdate={handleUpdatePost}
                />
              ))
            ) : (
              <div className='rounded-3xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm'>
                <h3 className='text-lg font-bold text-slate-800'>
                  No posts yet
                </h3>
                <p className='mt-2 text-sm text-slate-500'>
                  Your posts will appear here when you share something.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>

      {photoPreviewUrl && (
        <div className='fixed inset-0 z-100 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm'>
          <section
            role='dialog'
            aria-modal='true'
            aria-labelledby='profile-photo-preview-title'
            className='w-full max-w-md rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-7'
          >
            <h2
              id='profile-photo-preview-title'
              className='text-xl font-bold text-slate-900'
            >
              Preview profile photo
            </h2>
            <p className='mt-1 text-sm text-slate-500'>
              Save to upload this photo or cancel to keep your current one.
            </p>
            <div className='my-6 flex justify-center'>
              <div className='size-56 overflow-hidden rounded-full border-4 border-[#91C5D7]/30 shadow-md'>
                <img
                  ref={photoPreviewRef}
                  src={photoPreviewUrl}
                  alt='Preview of the selected profile photo'
                  className='size-full object-cover'
                  style={{ transform: `scale(${photoZoom})` }}
                />
              </div>
            </div>
            <div className='mb-6'>
              <div className='mb-2 flex items-center justify-between'>
                <label
                  htmlFor='profile-photo-zoom'
                  className='text-sm font-semibold text-slate-700'
                >
                  Zoom
                </label>
                <span className='text-sm font-medium text-slate-500'>
                  {photoZoom.toFixed(1)}x
                </span>
              </div>
              <input
                id='profile-photo-zoom'
                type='range'
                min='1'
                max='3'
                step='0.1'
                value={photoZoom}
                onChange={event => setPhotoZoom(Number(event.target.value))}
                disabled={isUploadingPhoto}
                aria-label='Zoom profile photo'
                className='w-full cursor-pointer accent-[#548FA5] disabled:cursor-not-allowed'
              />
            </div>
            <div className='flex flex-col-reverse gap-3 sm:flex-row sm:justify-end'>
              <button
                type='button'
                onClick={cancelProfilePhotoChange}
                disabled={isUploadingPhoto}
                className='rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60'
              >
                Cancel
              </button>
              <button
                type='button'
                onClick={saveProfilePhotoChange}
                disabled={!selectedPhoto || isUploadingPhoto}
                aria-busy={isUploadingPhoto}
                className='inline-flex items-center justify-center gap-2 rounded-xl bg-[#548FA5] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#315F70] disabled:cursor-not-allowed disabled:opacity-60'
              >
                {isUploadingPhoto && (
                  <i
                    className='fa-solid fa-spinner animate-spin'
                    aria-hidden='true'
                  />
                )}
                {isUploadingPhoto ? 'Saving...' : 'Save'}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  )
}
