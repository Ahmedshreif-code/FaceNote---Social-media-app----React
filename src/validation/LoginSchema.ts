import { z } from 'zod'

const passwordPattern =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':\\|,.<>/?~`]).{8,}$/

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Please enter a valid email')
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email'),
  password: z
    .string()
    .min(1, 'Password is required')
    .regex(
      passwordPattern,
      'Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number and one special character'
    )
})

// Ahmed@123