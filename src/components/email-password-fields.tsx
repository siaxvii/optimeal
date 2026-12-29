import { TextField } from '@/components/ui/text-field';
import { minPasswordLength, type FieldErrors } from '@/lib/auth';

type EmailPasswordFieldsProps = {
  email: string;
  password: string;
  onChangeEmail: (email: string) => void;
  onChangePassword: (password: string) => void;
  onSubmit: () => void;
  errors: FieldErrors;
  disabled: boolean;
  /** Lets the password manager suggest a new password. */
  isNewPassword?: boolean;
};

export function EmailPasswordFields({
  email,
  password,
  onChangeEmail,
  onChangePassword,
  onSubmit,
  errors,
  disabled,
  isNewPassword = false,
}: EmailPasswordFieldsProps) {
  return (
    <>
      <TextField
        label="Email"
        placeholder="you@example.com"
        error={errors.email}
        value={email}
        onChangeText={onChangeEmail}
        editable={!disabled}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="username"
        returnKeyType="next"
      />
      <TextField
        label="Password"
        help={isNewPassword ? `At least ${minPasswordLength} characters` : undefined}
        error={errors.password}
        value={password}
        onChangeText={onChangePassword}
        onSubmitEditing={onSubmit}
        editable={!disabled}
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete={isNewPassword ? 'new-password' : 'current-password'}
        textContentType={isNewPassword ? 'newPassword' : 'password'}
        returnKeyType="go"
      />
    </>
  );
}
