import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Modal from './Modal';
import FormField from './FormField';
import { updatePasswordRequest } from '../api/auth.api';
import { useToast } from '../context/ToastContext';
import { applyServerFieldErrors, updatePasswordSchema } from '../utils/validation';

const UpdatePasswordModal = ({ isOpen, onClose }) => {
  const toast = useToast();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(updatePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  useEffect(() => {
    if (!isOpen) {
      reset();
    }
  }, [isOpen, reset]);

  const onSubmit = async (values) => {
    try {
      await updatePasswordRequest({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      toast.success('Your password has been updated.');
      reset();
      onClose();
    } catch (error) {
      const msg = applyServerFieldErrors(error, setError);
      toast.error(msg);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Update password"
      subtitle="8–16 characters, including at least one uppercase letter and one special character."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <FormField
          id="currentPassword"
          label="Current password"
          type="password"
          autoComplete="current-password"
          required
          error={errors.currentPassword?.message}
          {...register('currentPassword')}
        />

        <FormField
          id="newPassword"
          label="New password"
          type="password"
          autoComplete="new-password"
          required
          helperText="8–16 chars, 1 uppercase letter, 1 special character"
          error={errors.newPassword?.message}
          {...register('newPassword')}
        />

        <FormField
          id="confirmPassword"
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          required
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <div className="flex justify-end gap-2 border-t border-[#E5E4DF] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md px-3.5 py-2 text-sm font-medium text-[#52525B] hover:bg-zinc-100 hover:text-[#18181B] focus:outline-none focus:ring-1 focus:ring-zinc-900"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-md bg-[#18181B] px-4 py-2 text-sm font-medium text-white hover:bg-[#27272A] disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus:ring-1 focus:ring-zinc-900"
          >
            {isSubmitting ? 'Updating...' : 'Update password'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default UpdatePasswordModal;
