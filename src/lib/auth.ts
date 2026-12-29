import { supabase } from './supabase';

/** Must match the minimum length in the Supabase email settings, or be longer. */
export const minPasswordLength = 8;

export type FieldErrors = { email?: string; password?: string };

export function checkEmail(email: string) {
  if (!email.trim()) return 'Enter your email';
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) return 'Check your email address';
}

/** Turns a Supabase error into a message under the field it belongs to. */
function toFieldErrors(error: { name: string; code?: string }): FieldErrors {
  switch (error.code) {
    case 'invalid_credentials':
      return { password: 'That email and password don’t match' };
    case 'email_not_confirmed':
      return { email: 'Tap the link we emailed you, then sign in' };
    case 'user_already_exists':
    case 'email_exists':
      return { email: 'This email already has an account. Sign in instead.' };
    case 'email_address_invalid':
    case 'email_address_not_authorized':
      return { email: 'We can’t send email to this address' };
    case 'weak_password':
      return { password: 'Choose a stronger password' };
    case 'over_request_rate_limit':
    case 'over_email_send_rate_limit':
      return { password: 'Too many tries. Wait a few minutes and try again.' };
  }
  if (error.name === 'AuthRetryableFetchError') {
    return { password: 'Can’t connect. Check your internet and try again.' };
  }
  return { password: 'Something went wrong. Try again.' };
}

export async function signIn(email: string, password: string): Promise<FieldErrors | null> {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  return error ? toFieldErrors(error) : null;
}

type SignUpResult = { errors: FieldErrors } | { errors: null; needsConfirmation: boolean };

export async function signUp(email: string, password: string): Promise<SignUpResult> {
  const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
  if (error) return { errors: toFieldErrors(error) };
  // Supabase reports a taken email as a user without identities, and sends no email.
  if (data.user?.identities?.length === 0) {
    return { errors: toFieldErrors({ name: '', code: 'user_already_exists' }) };
  }
  return { errors: null, needsConfirmation: data.session === null };
}
