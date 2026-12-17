import { z } from 'zod'

function isAtLeast18 (birthDate: string) {
  const today = new Date()
  const birth = new Date(birthDate)

  const year = today.getFullYear() - birth.getFullYear()
  const month = today.getMonth() - birth.getMonth()
  const day = today.getDate() - birth.getDate()

  if (year > 18) return true
  if (year < 18) return false

  if (month > 0) return true
  if (month < 0) return false

  return day >= 0
}
const passwordPattern =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':\\|,.<>/?~`]).{8,}$/

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'Name is required')
      .min(3, 'Name must be at least 3 characters')
      .max(20, 'Username must be 20 characters at most'),
    email: z
      .string()
      .min(1, 'Email is required')
      .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email'),
    dateOfBirth: z
      .string()
      .min(1, 'Date of birth is required')
      .refine(date => date === '' || isAtLeast18(date), {
        message: 'Age must be at least 18 years'
      }),
    gender: z.enum(['male', 'female'], {
      error: issue =>
        issue.input === ''
          ? 'Please select your gender'
          : 'Please select a valid gender'
    }),
    password: z
      .string()
      .min(1, 'Password is required')
      .regex(
        passwordPattern,
        'Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number and one special character'
      ),
    rePassword: z.string().min(1, 'Please confirm your password')
  })
  .refine(data => data.password === data.rePassword, {
    path: ['rePassword'],
    message: 'Passwords do not match'
  })





