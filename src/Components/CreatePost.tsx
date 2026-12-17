import { useContext, useEffect, useRef, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faImage,
  faPaperPlane,
  faXmark
} from '@fortawesome/free-solid-svg-icons'
import { AuthContext } from '../Context/AuthContext/AuthContext'
import postService from '../Services/PostServices'
import axios from 'axios'
import toast from 'react-hot-toast'

interface CreatePostProps {
  getPosts: () => Promise<void>
}

export default function CreatePost ({ getPosts }: CreatePostProps) {
  const [body, setBody] = useState('')
  const [image, setImage] = useState<File | null>(null)
  const [preview, setPreview] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isOpen, setIsOpen] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const previewUrlRef = useRef<string | null>(null)
  const { user } = useContext(AuthContext)

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current)
      }
    }
  }, [])

  const clearImage = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current)
      previewUrlRef.current = null
    }

    setImage(null)
    setPreview('')
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    if (file) {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current)
      }

      const objectUrl = URL.createObjectURL(file)
      previewUrlRef.current = objectUrl
      setImage(file)
      setPreview(objectUrl)
    }

    event.target.value = ''
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if ((!body.trim() && !image) || isSubmitting) return

    try {
      setIsSubmitting(true)

      await postService.CreatePost(body.trim(), image)
      setIsOpen(false)
      setBody('')
      clearImage()
      toast.success('Post created successfully.')
      await getPosts()
    } catch (error) {
      const message =
        axios.isAxiosError(error) &&
        typeof error.response?.data?.message === 'string'
          ? error.response.data.message
          : 'Unable to create post. Please try again.'
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const isVideo = image?.type.startsWith('video/')

  return (
    <>
      {!isOpen ? (
        /* Collapsed Create Post */
        <button
          type='button'
          onClick={() => setIsOpen(true)}
          className='flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:bg-slate-50'
        >
          <img
            src={user?.photo}
            alt={user?.name}
            className='size-10 shrink-0 rounded-full object-cover'
          />

          <span className='flex-1 rounded-lg bg-slate-100 px-4 py-3 text-sm text-slate-400 transition hover:bg-slate-200'>
            What's on your mind? Share a post...
          </span>
        </button>
      ) : (
        /* Expanded Create Post Form */
        <form
          onSubmit={handleSubmit}
          className='w-full rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5'
        >
          {/* User Info */}
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-3'>
              <img
                src={user?.photo}
                alt={user?.name}
                className='size-11 shrink-0 rounded-full object-cover'
              />

              <h3 className='text-sm font-bold text-slate-900'>{user?.name}</h3>
            </div>

            <button
              type='button'
              onClick={() => setIsOpen(false)}
              className='flex size-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200 hover:text-slate-800'
              aria-label='Close create post'
            >
              <FontAwesomeIcon icon={faXmark} />
            </button>
          </div>

          {/* Post Text */}
          <textarea
            autoFocus
            value={body}
            onChange={event => setBody(event.target.value)}
            placeholder={`What's on your mind, ${user?.name?.split(' ')[0]}?`}
            rows={5}
            className='mt-4 min-h-32 w-full resize-y rounded-2xl border border-slate-200 bg-slate-50 p-4 text-base text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#91C5D7] focus:bg-white focus:ring-2 focus:ring-[#91C5D7]/20'
          />

          {/* Image / Video Preview */}
          {preview && image && (
            <div className='relative mt-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-50'>
              <button
                type='button'
                onClick={clearImage}
                aria-label='Remove media'
                className='absolute right-3 top-3 z-10 flex size-8 items-center justify-center rounded-full bg-black/60 text-white transition hover:bg-black/80'
              >
                <FontAwesomeIcon icon={faXmark} />
              </button>

              {isVideo ? (
                <video
                  src={preview}
                  controls
                  className='max-h-96 w-full object-contain'
                />
              ) : (
                <img
                  src={preview}
                  alt='Post preview'
                  className='max-h-96 w-full object-contain'
                />
              )}
            </div>
          )}

          <div className='my-4 border-t border-slate-200' />

          {/* Actions */}
          <div className='flex flex-wrap items-center justify-between gap-3'>
            <button
              type='button'
              onClick={() => fileInputRef.current?.click()}
              className='flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium text-slate-600 transition hover:bg-emerald-50 hover:text-emerald-600'
            >
              <FontAwesomeIcon
                icon={faImage}
                className='text-lg text-emerald-500'
              />
              Photo/video
            </button>

            <input
              ref={fileInputRef}
              type='file'
              accept='image/*,video/*'
              onChange={handleFileChange}
              className='hidden'
            />

            <button
              type='submit'
              disabled={(!body.trim() && !image) || isSubmitting}
              className='flex items-center gap-2 rounded-xl bg-[#548FA5] px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#315F70] disabled:cursor-not-allowed disabled:opacity-50'
            >
              {isSubmitting ? 'Posting...' : 'Post'}

              {!isSubmitting && <FontAwesomeIcon icon={faPaperPlane} />}
            </button>
          </div>
        </form>
      )}
    </>
  )
}
