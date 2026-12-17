import { useContext, useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { AuthContext } from '../Context/AuthContext/AuthContext'


const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-2 rounded-full px-3 py-1.5 text-sm transition-all duration-200 ${
    isActive
      ? 'bg-[#91C5D7] font-semibold text-white shadow-md ring-1 ring-[#91C5D7]'
      : 'font-medium text-slate-500 hover:bg-[#91C5D7]/50  hover:text-[#315F70]'
  }`

export default function Navbar () {
  const [isScrolled, setIsScrolled] = useState(false)
  const { isAuthenticated, user, logout, unreadNotificationsCount } =
    useContext(AuthContext)

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 12)
    handleScroll()

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header
      className={`navbar sticky top-0 z-50 flex min-h-14 flex-nowrap items-center justify-between gap-2 px-3 py-1 backdrop-blur-xl backdrop-saturate-150 transition-all duration-300 sm:px-8 sm:py-2 lg:px-12 ${
        isScrolled
          ? 'border-b border-white/60 bg-white/60 shadow-[0_8px_24px_rgba(15,23,42,0.08)]'
          : 'border-b border-white/30 bg-white/35 shadow-none'
      }`}
    >
      <div className='flex-none'>
        <Link to='/' className='inline-flex h-auto items-center gap-2 p-0'>
          <img
            src='/favicon.png'
            alt=''
            className='size-13 object-contain sm:size-12'
          />
          <span className='hidden bg-linear-to-r from-[#548FA5] via-[#91C5D7] to-[#315F70] bg-clip-text text-lg font-bold tracking-tight text-transparent sm:inline sm:text-xl'>
            FaceNote
          </span>
        </Link>
      </div>

      {isAuthenticated && (
        <nav
          aria-label='Main navigation'
          className='absolute left-1/2 top-1/2 flex shrink-0 -translate-x-1/2 -translate-y-1/2 items-center justify-center gap-0.5 rounded-full border border-slate-200/80 bg-slate-100/80 p-1 shadow-inner'
        >
          <NavLink to='/' end className={navLinkClass} aria-label='Feed'>
            <i className='fa-solid fa-house' aria-hidden='true' />
            <span className='hidden sm:inline'>Feed</span>
          </NavLink>
          <NavLink to='/profile' className={navLinkClass} aria-label='Profile'>
            <i className='fa-regular fa-user' aria-hidden='true' />
            <span className='hidden sm:inline'>Profile</span>
          </NavLink>
          <NavLink
            to='/notifications'
            className={navLinkClass}
            aria-label='Notifications'
          >
            <span className='relative inline-flex'>
              <i className='fa-regular fa-bell' aria-hidden='true' />
              {unreadNotificationsCount > 0 && (
                <span
                  aria-label={`${unreadNotificationsCount} unread notifications`}
                  className='absolute -right-1 -top-1 size-2 rounded-full bg-[#91C5D7] ring-2 ring-white animate-pulse'
                />
              )}
            </span>
            <span className='hidden sm:inline'>Notifications</span>
          </NavLink>
        </nav>
      )}

      <div className='ml-auto flex items-center'>
        {isAuthenticated ? (
          <div className='dropdown dropdown-end'>
            <button
              type='button'
              tabIndex={0}
              className='btn btn-ghost btn-circle avatar size-10 min-h-0 ring-2 ring-[#91C5D7]/30 hover:ring-[#91C5D7] transition-all'
              aria-label='Open account menu'
            >
              <div className='w-10 rounded-full'>
                <img
                  alt='User profile'
                  src={user?.photo}
                />
              </div>
            </button>

            <ul
              tabIndex={-1}
              className='menu dropdown-content z-50 mt-4 w-60 rounded-2xl border border-slate-100 bg-white p-2 shadow-xl shadow-slate-900/10'
            >
              {/* User Info */}
              <li className='pointer-events-none mb-2'>
                <div className='flex items-center gap-3 rounded-xl bg-[#91C5D7]/10 px-3 py-3'>
                  <div className='avatar'>
                    <div className='w-10 rounded-full'>
                      <img
                        alt='User profile'
                        src={user?.photo}
                      />
                    </div>
                  </div>

                  <div className='min-w-0'>
                    <p className='text-sm font-bold text-slate-800'>
                      {user?.name}
                    </p>
                    <p className='text-xs text-slate-500'>Welcome back!</p>
                  </div>
                </div>
              </li>

              {/* Profile */}
              <li>
                <Link
                  to='/profile'
                  className='flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition-all hover:bg-[#91C5D7]/15 hover:text-[#548FA5]'
                >
                  <span className='grid size-9 place-items-center rounded-lg bg-[#91C5D7]/15 text-[#548FA5]'>
                    <i className='fa-regular fa-user text-base'></i>
                  </span>
                  Profile
                </Link>
              </li>

              {/* Settings */}
              <li>
                <Link
                  to='/settings'
                  className='flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition-all hover:bg-[#91C5D7]/15 hover:text-[#548FA5]'
                >
                  <span className='grid size-9 place-items-center rounded-lg bg-[#91C5D7]/15 text-[#548FA5]'>
                    <i className='fa-solid fa-gear text-base'></i>
                  </span>
                  Settings
                </Link>
              </li>

              <div className='my-2 border-t border-slate-100'></div>

              {/* Logout */}
              <li>
                <button
                  type='button'
                  onClick={logout}
                  className='flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-500 transition-all hover:bg-red-50 hover:text-red-600'
                >
                  <span className='grid size-9 place-items-center rounded-lg bg-red-50 text-red-500'>
                    <i className='fa-solid fa-right-from-bracket text-base'></i>
                  </span>
                  Logout
                </button>
              </li>
            </ul>
          </div>
        ) : (
          <nav
            aria-label='Account navigation'
            className='flex items-center gap-2'
          >
            <NavLink
              to='/auth/register'
              className={navLinkClass}
              aria-label='Register'
            >
              <i className='fa-solid fa-user-plus' aria-hidden='true' />
              <span className='hidden sm:inline'>Register</span>
            </NavLink>
            <NavLink
              to='/auth/login'
              className={navLinkClass}
              aria-label='Login'
            >
              <i className='fa-solid fa-right-to-bracket' aria-hidden='true' />
              <span className='hidden sm:inline'>Login</span>
            </NavLink>
          </nav>
        )}
      </div>
    </header>
  )
}
