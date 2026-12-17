import { Link, useOutletContext } from 'react-router-dom'
import { useContext, useEffect, useState } from 'react'
import type { AuthContextType, LoginFieldType } from '../Types/Auth'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { loginSchema } from '../validation/LoginSchema'
import axios from 'axios'
import toast from 'react-hot-toast'
import { AuthContext } from '../Context/AuthContext/AuthContext'
import { apiBaseUrl } from '../Services/api'

export default function Login () {
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const { setIsAuthenticated } = useContext(AuthContext)

  const {
    register,
    formState: { errors },
    handleSubmit
  } = useForm<LoginFieldType>({
    resolver: zodResolver(loginSchema)
  })

  const { setWelcome } = useOutletContext<AuthContextType>()

  useEffect(() => {
    setWelcome({
      welcome: 'Hello!',
      title: 'Have a\nGOOD\nDAY',
      description: ''
    })
  }, [setWelcome])

  // Submit Function
  async function onSubmit (data: LoginFieldType) {
    setIsLoading(true)
    await axios
      .post(`${apiBaseUrl}/users/signin`, data)
      .then(res => {
        const message = res.data?.message
        localStorage.setItem('token', res.data.data.token)
        toast.success(
          typeof message === 'string' ? message : 'Logged in successfully.'
        )
        setIsAuthenticated(true)
      })
      .catch(err => {
        const message =
          axios.isAxiosError(err) &&
          typeof err.response?.data?.message === 'string'
            ? err.response.data.message
            : 'Unable to log in. Please try again.'
        toast.error(message)
      })
      .finally(() => {
        setIsLoading(false)
      })
  }
  // Input Styling
  const inputClass =
    'w-full h-10 border border-[#c6e0e9] rounded-md px-3 outline-none focus:border-[#91c5d7] transition-colors text-gray-700 text-sm'

  const labelClass = 'block text-xs text-gray-500 mb-1'

  // Error Styling
  const errorClass = 'text-red-500 text-xs mt-1'

  return (
    <>
      {isLoading && (
        <div
          className='fixed inset-0 z-100 flex flex-col items-center justify-center gap-4 bg-white/95 backdrop-blur-sm'
          role='status'
          aria-live='polite'
        >
          <span
            className='size-12 animate-spin rounded-full border-4 border-[#91c5d7] border-r-transparent'
            aria-hidden='true'
          />
          <p className='text-sm font-semibold text-[#315F70]'>
            Signing you in...
          </p>
        </div>
      )}

      {/* Login Title */}
      <h2 className='text-2xl sm:text-3xl font-semibold text-center text-[#91c5d7] mb-8'>
        Login
      </h2>

      <form className='space-y-5' onSubmit={handleSubmit(onSubmit)} noValidate>
        {/* Email */}
        <div>
          <label htmlFor='email' className={labelClass}>
            Email
          </label>

          <input
            type='email'
            id='email'
            placeholder='Enter your email'
            className={`${inputClass} ${
              errors.email ? 'border-red-600 animate-pulse' : ''
            }`}
            {...register('email')}
          />

          {errors.email && <p className={errorClass}>{errors.email.message}</p>}
        </div>

        {/* Password */}
        <div>
          <label htmlFor='password' className={labelClass}>
            Password
          </label>

          <div className='relative'>
            <input
              type={showPassword ? 'text' : 'password'}
              id='password'
              placeholder='Enter your password'
              className={`${inputClass} pr-10 ${
                errors.password ? 'border-red-600 animate-pulse' : ''
              }`}
              {...register('password')}
            />
            <button
              type='button'
              onClick={() => setShowPassword(value => !value)}
              className='absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition-colors hover:text-[#548FA5]'
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
            >
              <i
                className={`fa-regular ${
                  showPassword ? 'fa-eye-slash' : 'fa-eye'
                }`}
                aria-hidden='true'
              />
            </button>
          </div>

          {errors.password && (
            <p className={errorClass}>{errors.password.message}</p>
          )}

          <div className='text-right mt-2'>
            <Link
              to='/forgot-password'
              className='text-[10px] text-gray-400 hover:text-[#91c5d7] transition-colors'
            >
              Forgot password?
            </Link>
          </div>
        </div>

        {/* Login Button */}
        <div className='flex justify-center pt-2'>
          <button
            type='submit'
            disabled={isLoading}
            aria-busy={isLoading}
            className='w-full sm:w-2/3 h-10 bg-[#91c5d7] hover:bg-[#79b6cb] text-white rounded-md transition-colors text-lg cursor-pointer'
          >
            <span className='inline-flex items-center justify-center gap-2'>
              Login
              {isLoading && (
                <span
                  className='inline-block size-4 animate-spin rounded-full border-2 border-current border-r-transparent'
                  role='status'
                  aria-label='Logging in'
                />
              )}
            </span>
          </button>
        </div>
      </form>

      {/* Create Account */}
      <p className='text-center text-[11px] sm:text-xs text-gray-400 mt-10 sm:mt-12'>
        Don't have any account?
        <Link
          to='/auth/register'
          className='text-[#79b6cb] ml-1 hover:underline'
        >
          Create an account
        </Link>
      </p>
    </>
  )
}
