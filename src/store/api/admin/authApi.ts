import { adminFetch, useAdminMutation } from './adminClient';
import { addRecaptchaHeader } from '@/lib/recaptcha';
import type { AdminLoginResponse, AdminPasswordResponse } from './types';

/** Step one: the right password emails a code (`data.codeRequired`). */
export const useAdminLoginMutation = () =>
  useAdminMutation<{ email: string; password: string }, AdminPasswordResponse>(async (body) => {
    const headers = new Headers();
    await addRecaptchaHeader(headers, 'admin_login');
    return adminFetch<AdminPasswordResponse>('/unsecure/adminlogin', {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });
  });

/** Step two: the emailed code returns the admin session. */
export const useAdminLoginVerifyMutation = () =>
  useAdminMutation<{ email: string; otp: string }, AdminLoginResponse>((body) =>
    adminFetch<AdminLoginResponse>('/unsecure/adminlogin/verify', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  );
