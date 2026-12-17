
import { useContext, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPaperPlane, faSpinner } from '@fortawesome/free-solid-svg-icons'
import { AuthContext } from '../Context/AuthContext/AuthContext'
import axios from 'axios'
import toast from 'react-hot-toast'

interface CreateCommentProps {
  onCreateComment: (content: string) => Promise<void>
}

export default function CreateComment({
  onCreateComment
}: CreateCommentProps) {
  const [content, setContent] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { user } = useContext(AuthContext)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!content.trim() || isSubmitting) return

    try {
      setIsSubmitting(true)

      await onCreateComment(content.trim())

      setContent('')
    } catch (error) {
      const message =
        axios.isAxiosError(error) &&
        typeof error.response?.data?.message === 'string'
          ? error.response.data.message
          : 'Unable to add comment. Please try again.'
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className='flex items-center gap-3'>
      <img
        src={user?.photo}
        alt={user?.name ?? ''}
        className='size-9 shrink-0 rounded-full object-cover ring-2 ring-[#91C5D7]/25 ring-offset-2 ring-offset-white'
      />

      <div className='flex min-w-0 flex-1 items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-4 pr-1 shadow-sm transition focus-within:border-[#91C5D7] focus-within:ring-4 focus-within:ring-[#91C5D7]/15'>
        <input
          type='text'
          value={content}
          onChange={event => setContent(event.target.value)}
          placeholder={
            user?.username || user?.name
              ? `Comment as ${user.username || user.name}...`
              : 'Write a comment...'
          }
          aria-label='Write a comment'
          aria-busy={isSubmitting}
          disabled={isSubmitting}
          className='h-10 min-w-0 flex-1 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400 disabled:cursor-not-allowed disabled:opacity-70'
        />

        <button
          type='submit'
          disabled={!content.trim() || isSubmitting}
          aria-label='Send comment'
          className='flex size-9 shrink-0 items-center justify-center rounded-full bg-[#548FA5] text-white shadow-sm transition hover:bg-[#315F70] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#548FA5] disabled:cursor-not-allowed disabled:opacity-45'
        >
          <FontAwesomeIcon
            icon={isSubmitting ? faSpinner : faPaperPlane}
            className={`text-sm ${isSubmitting ? 'animate-spin' : ''}`}
          />
        </button>
      </div>
    </form>
  )
}
