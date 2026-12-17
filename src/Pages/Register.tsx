import { Link, useNavigate, useOutletContext } from 'react-router-dom'
import { useEffect, useState } from 'react'
import type { AuthContextType, RegisterFieldType } from '../Types/Auth'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import axios from 'axios'
import { registerSchema } from '../validation/RigesterSchema'
import toast from 'react-hot-toast'
import { apiBaseUrl } from '../Services/api'

export default function Register () {
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showRePassword, setShowRePassword] = useState(false)
  const navigate = useNavigate()

  const {
    register,
    formState: { errors },
    handleSubmit
  } = useForm<RegisterFieldType>({
    resolver: zodResolver(registerSchema)
  })

  const { setWelcome } = useOutletContext<AuthContextType>()

  useEffect(() => {
    setWelcome({
      welcome: 'Welcome!',
      title: 'Join\nOUR\nCOMMUNITY',
      description: 'Create your account and get started.'
    })
  }, [setWelcome])

  // Submit Function
  async function onSubmit (data: RegisterFieldType) {
    setIsLoading(true)
    await axios
      .post(`${apiBaseUrl}/users/signup`, data)
      .then(res => {
        const message = res.data?.message
        toast.success(
          typeof message === 'string'
            ? message
            : 'Account created successfully.'
        )
        navigate("/auth/login")
      })
      .catch(err => {
        const message =
          axios.isAxiosError(err) &&
          typeof err.response?.data?.message === 'string'
            ? err.response.data.message
            : 'Unable to create account. Please try again.'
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
      {/* Register Title */}
      <h2 className='text-2xl sm:text-3xl font-semibold text-center text-[#91c5d7] mb-6'>
        Register
      </h2>

      <form className='space-y-3' onSubmit={handleSubmit(onSubmit)} noValidate>
        {/* Name */}
        <div>
          <label htmlFor='name' className={labelClass}>
            Full Name
          </label>

          <input
            type='text'
            id='name'
            placeholder='Enter your name'
            className={`${inputClass} ${
              errors.name ? 'border-red-600 animate-pulse' : ''
            }`}
            {...register('name')}
          />

          {errors.name && <p className={errorClass}>{errors.name.message}</p>}
        </div>

        {/* Email */}
        <div>
          <label htmlFor='email' className={labelClass}>
            Email
          </label>

          <input
            type='email'
            id='email'
            placeholder='example@email.com'
            className={`${inputClass} ${
              errors.email ? 'border-red-600 animate-pulse' : ''
            }`}
            {...register('email')}
          />

          {errors.email && <p className={errorClass}>{errors.email.message}</p>}
        </div>

        {/* Date Of Birth */}
        <div>
          <label htmlFor='dateOfBirth' className={labelClass}>
            Date Of Birth
          </label>

          <input
            type='date'
            id='dateOfBirth'
            className={`${inputClass} ${
              errors.dateOfBirth ? 'border-red-600 animate-pulse' : ''
            }`}
            {...register('dateOfBirth')}
          />

          {errors.dateOfBirth && (
            <p className={errorClass}>{errors.dateOfBirth.message}</p>
          )}
        </div>

        {/* Gender */}
        <div>
          <label htmlFor='gender' className={labelClass}>
            Gender
          </label>

          <select
            id='gender'
            defaultValue=''
            className={`${inputClass} ${
              errors.gender ? 'border-red-600 animate-pulse' : ''
            } bg-white`}
            {...register('gender')}
          >
            <option value='' disabled>
              Select your gender
            </option>

            <option value='male'>Male</option>
            <option value='female'>Female</option>
          </select>

          {errors.gender && (
            <p className={errorClass}>{errors.gender.message}</p>
          )}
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
                className={`fa-regular ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}
                aria-hidden='true'
              />
            </button>
          </div>

          {errors.password && (
            <p className={errorClass}>{errors.password.message}</p>
          )}
        </div>

        {/* Confirm Password */}
        <div>
          <label htmlFor='rePassword' className={labelClass}>
            Confirm Password
          </label>

          <div className='relative'>
            <input
              type={showRePassword ? 'text' : 'password'}
              id='rePassword'
              placeholder='Confirm your password'
              className={`${inputClass} pr-10 ${
                errors.rePassword ? 'border-red-600 animate-pulse' : ''
              }`}
              {...register('rePassword')}
            />
            <button
              type='button'
              onClick={() => setShowRePassword(value => !value)}
              className='absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition-colors hover:text-[#548FA5]'
              aria-label={
                showRePassword ? 'Hide confirmed password' : 'Show confirmed password'
              }
              aria-pressed={showRePassword}
            >
              <i
                className={`fa-regular ${showRePassword ? 'fa-eye-slash' : 'fa-eye'}`}
                aria-hidden='true'
              />
            </button>
          </div>

          {errors.rePassword && (
            <p className={errorClass}>{errors.rePassword.message}</p>
          )}
        </div>

        {/* Register Button */}
        <div className='flex justify-center pt-3'>
          <button
            type='submit'
            disabled={isLoading}
            className='w-full sm:w-2/3 h-10 bg-[#91c5d7] hover:bg-[#79b6cb] cursor-pointer text-white rounded-md transition-colors text-lg'
          >
            <span className='inline-flex items-center justify-center gap-2'>
              Create Account
              {isLoading && (
                <span
                  className='inline-block size-4 animate-spin rounded-full border-2 border-current border-r-transparent'
                  role='status'
                  aria-label='Creating account'
                />
              )}
            </span>
          </button>
        </div>
      </form>
      

      {/* Login Link */}
      <p className='text-center text-[11px] sm:text-xs text-gray-400 mt-6'>
        Already have an account?
        <Link to='/auth/login' className='text-[#79b6cb] ml-1 hover:underline'>
          Login
        </Link>
      </p>

    </>
  )
}
