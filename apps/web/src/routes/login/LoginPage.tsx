import { PlaceholderScreen } from '../../app/PlaceholderScreen.js';

export function LoginPage() {
  return (
    <PlaceholderScreen
      badge="Auth · /login"
      title="Sign in to HomeTales"
      description="Sign in with email OTP or Google via Amazon Cognito to manage your personal Story Base or host a room on the TV. Guests joining from a phone never need an account."
      phaseNote="Implemented in Phases 3 & 4 (Cognito Hosted UI PKCE + local ?devUser= bypass)."
    />
  );
}
