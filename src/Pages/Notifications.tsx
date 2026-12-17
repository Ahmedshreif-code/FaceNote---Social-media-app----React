import { useContext, useEffect, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faBell,
  faCheckDouble,
  faComment,
  faHeart,
  faSpinner
} from '@fortawesome/free-solid-svg-icons'
import axios from 'axios'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import type { Notification } from '../Interfaces/Notification'
import notificationService from '../Services/NotificationServices'
import timeAgoFun from '../helpers/TimeAgofun'
import { AuthContext } from '../Context/AuthContext/AuthContext'

const pageSize = 20

async function getAllNotifications (): Promise<Notification[]> {
  const firstPage = await notificationService.getNotifications(1, pageSize)
  const notifications = [...firstPage.data.notifications]

  for (
    let page = 2;
    page <= firstPage.meta.pagination.numberOfPages;
    page += 1
  ) {
    const response = await notificationService.getNotifications(page, pageSize)
    notifications.push(...response.data.notifications)
  }

  return notifications
}

function getErrorMessage (error: unknown) {
  return axios.isAxiosError(error) &&
    typeof error.response?.data?.message === 'string'
    ? error.response.data.message
    : 'Unable to load notifications. Please try again.'
}

function getNotificationAction (type: Notification['type']) {
  if (type === 'like_post') return 'liked your post'
  if (type === 'comment_post') return 'commented on your post'
  return 'interacted with your post'
}

function getNotificationIcon (type: Notification['type']) {
  if (type === 'like_post') return faHeart
  if (type === 'comment_post') return faComment
  return faBell
}

function NotificationsLoading () {
  return (
    <div className='divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white'>
      {[1, 2, 3].map(item => (
        <div key={item} className='flex animate-pulse items-center gap-4 p-4 sm:p-5'>
          <div className='skeleton size-12 shrink-0 rounded-full' />
          <div className='flex-1 space-y-2'>
            <div className='skeleton h-3 w-2/3' />
            <div className='skeleton h-3 w-1/3' />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function Notifications () {
  const navigate = useNavigate()
  const { setUnreadNotificationsCount } = useContext(AuthContext)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [activeFilter, setActiveFilter] = useState<'all' | 'unread'>('all')
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [isMarkingAllRead, setIsMarkingAllRead] = useState(false)
  const [markingNotificationId, setMarkingNotificationId] = useState<
    string | null
  >(null)

  const unreadCount = notifications.filter(item => !item.isRead).length
  const visibleNotifications =
    activeFilter === 'unread'
      ? notifications.filter(item => !item.isRead)
      : notifications

  useEffect(() => {
    let isActive = true

    getAllNotifications()
      .then(items => {
        if (!isActive) return
        setNotifications(items)
        setUnreadNotificationsCount(items.filter(item => !item.isRead).length)
        setLoadError('')
      })
      .catch(error => {
        if (!isActive) return
        const message = getErrorMessage(error)
        setLoadError(message)
        toast.error(message)
      })
      .finally(() => {
        if (isActive) setIsLoading(false)
      })

    return () => {
      isActive = false
    }
  }, [setUnreadNotificationsCount])

  async function retryLoadingNotifications () {
    setIsLoading(true)
    setLoadError('')

    try {
      const items = await getAllNotifications()
      setNotifications(items)
      setUnreadNotificationsCount(items.filter(item => !item.isRead).length)
    } catch (error) {
      const message = getErrorMessage(error)
      setLoadError(message)
      toast.error(message)
    } finally {
      setIsLoading(false)
    }
  }

  async function handleMarkAllAsRead () {
    if (isMarkingAllRead || unreadCount === 0) return

    try {
      setIsMarkingAllRead(true)
      await notificationService.markAllNotificationsAsRead()
      setNotifications(current =>
        current.map(item => ({ ...item, isRead: true }))
      )
      setUnreadNotificationsCount(0)
      toast.success('All notifications marked as read.')
    } catch (error) {
      toast.error(
        axios.isAxiosError(error) &&
          typeof error.response?.data?.message === 'string'
          ? error.response.data.message
          : 'Unable to mark notifications as read. Please try again.'
      )
    } finally {
      setIsMarkingAllRead(false)
    }
  }

  async function handleNotificationClick (item: Notification) {
    if (!item.isRead) {
      try {
        setMarkingNotificationId(item._id)
        await notificationService.markNotificationAsRead(item._id)
        setNotifications(current =>
          current.map(notification =>
            notification._id === item._id
              ? { ...notification, isRead: true }
              : notification
          )
        )
        setUnreadNotificationsCount(current => Math.max(0, current - 1))
      } catch (error) {
        toast.error(
          axios.isAxiosError(error) &&
            typeof error.response?.data?.message === 'string'
            ? error.response.data.message
            : 'Unable to mark this notification as read.'
        )
      } finally {
        setMarkingNotificationId(null)
      }
    }

    if (item.entityId && !item.entity?.unavailable) {
      navigate(`/${item.entityId}`)
    }
  }

  return (
    <main className='min-h-screen px-4 pb-10'>
      <div className='mx-auto max-w-6xl'>
        <section className='overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/5'>
          <header className='border-b border-slate-200/80 px-5 py-5 sm:px-8 sm:py-6'>
            <div className='flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between'>
              <div>
                <h1 className='text-2xl font-extrabold tracking-tight text-slate-900'>
                  Notifications
                </h1>
                <p className='mt-1 text-sm text-slate-500'>
                  Realtime updates for likes, comments, shares, and follows.
                </p>
              </div>

              <button
                type='button'
                onClick={() => void handleMarkAllAsRead()}
                disabled={isLoading || isMarkingAllRead || unreadCount === 0}
                className='inline-flex w-fit items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-[#91C5D7] hover:bg-[#91C5D7]/10 hover:text-[#315F70] disabled:cursor-not-allowed disabled:opacity-50'
              >
                <FontAwesomeIcon
                  icon={isMarkingAllRead ? faSpinner : faCheckDouble}
                  className={isMarkingAllRead ? 'animate-spin' : ''}
                />
                {isMarkingAllRead ? 'Marking...' : 'Mark all as read'}
              </button>
            </div>

            <div className='mt-5 flex items-center gap-2' role='group' aria-label='Filter notifications'>
              {(['all', 'unread'] as const).map(filter => (
                <button
                  key={filter}
                  type='button'
                  aria-pressed={activeFilter === filter}
                  onClick={() => setActiveFilter(filter)}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold capitalize transition-colors ${
                    activeFilter === filter
                      ? 'bg-[#548FA5] text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-[#91C5D7]/20 hover:text-[#315F70]'
                  }`}
                >
                  {filter}
                  {filter === 'unread' && unreadCount > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none ${
                        activeFilter === filter
                          ? 'bg-white/20 text-white'
                          : 'bg-white text-[#548FA5]'
                      }`}
                    >
                      {unreadCount}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </header>

          <div className='p-4 sm:p-5'>
            {isLoading ? (
              <NotificationsLoading />
            ) : loadError ? (
              <div className='flex min-h-28 flex-col items-center justify-center gap-3 rounded-2xl border border-red-100 bg-slate-50/70 px-5 py-6 text-center'>
                <p className='text-sm text-slate-600'>{loadError}</p>
                <button
                  type='button'
                  onClick={() => void retryLoadingNotifications()}
                  className='rounded-xl bg-[#548FA5] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#315F70]'
                >
                  Try again
                </button>
              </div>
            ) : visibleNotifications.length === 0 ? (
              <div className='flex min-h-28 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50/70 px-5 py-6 text-center'>
                <p className='text-sm text-slate-500'>
                  {activeFilter === 'unread'
                    ? "You're all caught up."
                    : 'No notifications yet.'}
                </p>
              </div>
            ) : (
              <div className='divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white'>
                {visibleNotifications.map(item => {
                  const preview =
                    item.type === 'comment_post'
                      ? item.entity.topComment?.content || item.entity.body
                      : item.entity.body
                  const isMarking = markingNotificationId === item._id

                  return (
                    <button
                      key={item._id}
                      type='button'
                      onClick={() => void handleNotificationClick(item)}
                      disabled={isMarking}
                      className={`flex cursor-pointer w-full items-start gap-3 px-4 py-4 text-left transition-colors hover:bg-[#91C5D7]/10 sm:gap-4 sm:px-5 ${
                        item.isRead ? 'bg-white' : 'bg-[#91C5D7]/8'
                      } disabled:cursor-wait`}
                    >
                      <div className='relative shrink-0'>
                        {item.actor.photo ? (
                          <img
                            src={item.actor.photo}
                            alt=''
                            className='size-11 rounded-full object-cover ring-2 ring-white sm:size-12'
                          />
                        ) : (
                          <span className='grid size-11 place-items-center rounded-full bg-[#91C5D7]/25 font-bold text-[#315F70] sm:size-12'>
                            {item.actor.name?.charAt(0).toUpperCase() || '?'}
                          </span>
                        )}
                        <span className='absolute -bottom-1 -right-1 grid size-5 place-items-center rounded-full border-2 border-white bg-[#548FA5] text-[9px] text-white'>
                          <FontAwesomeIcon icon={getNotificationIcon(item.type)} />
                        </span>
                      </div>

                      <div className='min-w-0 flex-1 pt-0.5'>
                        <p className='text-sm leading-6 text-slate-700'>
                          <span className='font-bold text-slate-900'>
                            {item.actor.name}
                          </span>{' '}
                          {getNotificationAction(item.type)}
                        </p>
                        {preview && (
                          <p className='mt-0.5 line-clamp-1 text-sm text-slate-500'>
                            {preview}
                          </p>
                        )}
                        <p className='mt-1 text-xs font-medium text-slate-400'>
                          {timeAgoFun(item.createdAt)}
                        </p>
                      </div>

                      {!item.isRead && (
                        <span
                          aria-label='Unread'
                          className='mt-2 size-2 shrink-0 rounded-full bg-[#548FA5]'
                        />
                      )}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  )
}
