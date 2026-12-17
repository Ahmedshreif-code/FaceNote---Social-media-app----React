import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import axios from 'axios'
import toast from 'react-hot-toast'
import passwordServices from '../Services/PasswordServices'
import {
  changePasswordSchema,
  type ChangePasswordForm
} from '../validation/ChangePasswordSchema'

export default function Settings () {
  const [isLoading, setIsLoading] = useState(false)
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<ChangePasswordForm>({
    resolver: zodResolver(changePasswordSchema)
  })

  async function onSubmit (values: ChangePasswordForm) {
    setIsLoading(true)
    try {
      const response = await passwordServices.ChangePassword(
        values.currentPassword,
        values.newPassword
      )
      localStorage.setItem('token', response.data.token)
      toast.success(
        typeof response.message === 'string'
          ? response.message
          : 'Password updated successfully.'
      )
      reset()
    } catch (error) {
      const message =
        axios.isAxiosError(error) &&
        typeof error.response?.data?.message === 'string'
          ? error.response.data.message
          : 'Unable to update your password. Please try again.'
      toast.error(message)
    } finally {
      setIsLoading(false)
    }
  }

  const inputClass =
    'h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-700 outline-none transition-colors placeholder:text-slate-400 focus:border-[#91C5D7] focus:bg-white focus:ring-2 focus:ring-[#91C5D7]/20'
  const labelClass = 'mb-2 block text-sm font-semibold text-slate-700'
  const errorClass = 'mt-1 text-xs text-red-600'

  return (
    <section className='mx-auto w-full max-w-3xl px-4 pb-10 pt-6 sm:px-6'>
      <div className='rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8'>
        <div className='mb-7 flex items-center gap-4'>
          <span className='grid size-12 shrink-0 place-items-center rounded-full bg-[#91C5D7]/20 text-[#548FA5]'>
            <i className='fa-solid fa-key text-lg' aria-hidden='true' />
          </span>
          <div>
            <h1 className='text-2xl font-bold tracking-tight text-slate-900'>
              Change Password
            </h1>
            <p className='mt-1 text-sm text-slate-500'>
              Keep your account secure by using a strong password.
            </p>
          </div>
        </div>

        <form
          className='space-y-5'
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          <div>
            <label htmlFor='currentPassword' className={labelClass}>
              Current password
            </label>
            <div className='relative'>
              <input
                id='currentPassword'
                type={showCurrentPassword ? 'text' : 'password'}
                autoComplete='current-password'
                placeholder='Enter current password'
                className={`${inputClass} pr-12 ${
                  errors.currentPassword ? 'border-red-500' : ''
                }`}
                aria-invalid={Boolean(errors.currentPassword)}
                {...register('currentPassword')}
              />
              <button
                type='button'
                onClick={() => setShowCurrentPassword(show => !show)}
                className='absolute right-3 top-1/2 -translate-y-1/2 p-2 text-slate-400 transition-colors hover:text-[#548FA5]'
                aria-label={
                  showCurrentPassword
                    ? 'Hide current password'
                    : 'Show current password'
                }
              >
                <i
                  className={`fa-regular ${
                    showCurrentPassword ? 'fa-eye-slash' : 'fa-eye'
                  }`}
                  aria-hidden='true'
                />
              </button>
            </div>
            {errors.currentPassword && (
              <p className={errorClass}>{errors.currentPassword.message}</p>
            )}
          </div>

          <div>
            <label htmlFor='newPassword' className={labelClass}>
              New password
            </label>
            <div className='relative'>
              <input
                id='newPassword'
                type={showNewPassword ? 'text' : 'password'}
                autoComplete='new-password'
                placeholder='Enter new password'
                className={`${inputClass} pr-12 ${
                  errors.newPassword ? 'border-red-500' : ''
                }`}
                aria-invalid={Boolean(errors.newPassword)}
                {...register('newPassword')}
              />
              <button
                type='button'
                onClick={() => setShowNewPassword(show => !show)}
                className='absolute right-3 top-1/2 -translate-y-1/2 p-2 text-slate-400 transition-colors hover:text-[#548FA5]'
                aria-label={
                  showNewPassword ? 'Hide new password' : 'Show new password'
                }
              >
                <i
                  className={`fa-regular ${
                    showNewPassword ? 'fa-eye-slash' : 'fa-eye'
                  }`}
                  aria-hidden='true'
                />
              </button>
            </div>
            {errors.newPassword ? (
              <p className={errorClass}>{errors.newPassword.message}</p>
            ) : (
              <p className='mt-1.5 text-xs text-slate-500'>
                At least 8 characters with uppercase, lowercase, number, and
                special character.
              </p>
            )}
          </div>

          <div>
            <label htmlFor='confirmPassword' className={labelClass}>
              Confirm new password
            </label>
            <div className='relative'>
              <input
                id='confirmPassword'
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete='new-password'
                placeholder='Re-enter new password'
                className={`${inputClass} pr-12 ${
                  errors.confirmPassword ? 'border-red-500' : ''
                }`}
                aria-invalid={Boolean(errors.confirmPassword)}
                {...register('confirmPassword')}
              />
              <button
                type='button'
                onClick={() => setShowConfirmPassword(show => !show)}
                className='absolute right-3 top-1/2 -translate-y-1/2 p-2 text-slate-400 transition-colors hover:text-[#548FA5]'
                aria-label={
                  showConfirmPassword
                    ? 'Hide confirmed password'
                    : 'Show confirmed password'
                }
              >
                <i
                  className={`fa-regular ${
                    showConfirmPassword ? 'fa-eye-slash' : 'fa-eye'
                  }`}
                  aria-hidden='true'
                />
              </button>
            </div>
            {errors.confirmPassword && (
              <p className={errorClass}>{errors.confirmPassword.message}</p>
            )}
          </div>

          <button
            type='submit'
            disabled={isLoading}
            aria-busy={isLoading}
            className='flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#91C5D7] px-4 font-semibold text-white transition-colors hover:bg-[#548FA5] disabled:cursor-not-allowed disabled:opacity-70'
          >
            {isLoading && (
              <span
                className='size-4 animate-spin rounded-full border-2 border-white border-r-transparent'
                aria-hidden='true'
              />
            )}
            {isLoading ? 'Updating password...' : 'Update password'}
          </button>
        </form>
      </div>
    </section>
  )
}
