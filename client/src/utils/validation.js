import { z } from 'zod';

export const PASSWORD_UPPERCASE_REGEX = /[A-Z]/;
export const PASSWORD_SPECIAL_REGEX = /[^A-Za-z0-9\s]/;

export const nameSchema = z
  .string({ required_error: 'Name is required.' })
  .trim()
  .min(1, 'Name is required.')
  .min(20, 'Name must be at least 20 characters.')
  .max(60, 'Name must be at most 60 characters.');

export const emailSchema = z
  .string({ required_error: 'Email is required.' })
  .trim()
  .toLowerCase()
  .min(1, 'Email is required.')
  .email('Please enter a valid email address.')
  .max(255, 'Email must be at most 255 characters.');

export const addressSchema = z
  .string({ required_error: 'Address is required.' })
  .trim()
  .min(1, 'Address is required.')
  .max(400, 'Address must be at most 400 characters.');

export const passwordSchema = z
  .string({ required_error: 'Password is required.' })
  .min(1, 'Password is required.')
  .min(8, 'Password must be between 8 and 16 characters.')
  .max(16, 'Password must be between 8 and 16 characters.')
  .regex(PASSWORD_UPPERCASE_REGEX, 'Password must include at least one uppercase letter.')
  .regex(PASSWORD_SPECIAL_REGEX, 'Password must include at least one special character.');

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string({ required_error: 'Password is required.' }).min(1, 'Password is required.'),
});

export const signupSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  address: addressSchema,
  password: passwordSchema,
});

export const updatePasswordSchema = z
  .object({
    currentPassword: z
      .string({ required_error: 'Current password is required.' })
      .min(1, 'Current password is required.'),
    newPassword: passwordSchema,
    confirmPassword: z
      .string({ required_error: 'Please confirm your new password.' })
      .min(1, 'Please confirm your new password.'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'New password and confirmation do not match.',
    path: ['confirmPassword'],
  });

export const createUserSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  address: addressSchema,
  password: passwordSchema,
  role: z.enum(['ADMIN', 'USER', 'STORE_OWNER'], {
    errorMap: () => ({ message: 'Please select a valid role.' }),
  }),
});

export const createStoreSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  address: addressSchema,
  ownerId: z
    .union([z.string(), z.number(), z.null(), z.undefined()])
    .transform((val) => {
      if (val === '' || val === null || val === undefined) return null;
      const num = Number(val);
      return Number.isNaN(num) ? null : num;
    }),
});

export const ratingSchema = z.object({
  rating: z
    .number({ invalid_type_error: 'Please select a rating between 1 and 5.' })
    .int('Rating must be a whole number.')
    .min(1, 'Rating must be at least 1.')
    .max(5, 'Rating must be at most 5.'),
});

export const extractApiErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  return error?.response?.data?.message || error?.message || fallback;
};

export const applyServerFieldErrors = (error, setError) => {
  const fieldErrors = error?.response?.data?.errors;
  if (Array.isArray(fieldErrors) && setError) {
    fieldErrors.forEach(({ field, message }) => {
      if (field && message) {
        setError(field, { type: 'server', message });
      }
    });
  }
  return extractApiErrorMessage(error);
};
