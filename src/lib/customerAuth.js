// Each app install gets its own invisible (anonymous) Supabase account the
// first time the customer joins. Supabase keeps it signed in, and the database
// only lets that account see and change its own card.
import { supabase } from "../supabaseClient";
import { getCaptchaToken } from "./captcha";

export async function getDeviceSession() {
  const { data } = await supabase.auth.getSession();
  return data.session;
}

// The phone can hold a saved login whose account no longer exists on the server
// (for example the project was paused or restored). Saving a card against it
// fails, so join must start over with a new account. A network error is not
// proof that the account is gone, so only the server's "no such user" answers
// count.
export const isMissingAccountError = (error) =>
  Boolean(error && (error.code === "user_not_found" || error.status === 403 || error.status === 404));

async function accountIsGone() {
  const { error } = await supabase.auth.getUser();
  if (!isMissingAccountError(error)) return false;
  await supabase.auth.signOut({ scope: "local" });
  return true;
}

// Reuses this device's account, or creates one (after the bot check). Null if
// sign-in failed.
export async function ensureCustomerSession() {
  const session = await getDeviceSession();
  if (session && !(session.user.is_anonymous && (await accountIsGone()))) return session;
  try {
    const captchaToken = await getCaptchaToken();
    const { data, error } = await supabase.auth.signInAnonymously({ options: { captchaToken } });
    return error ? null : data.session;
  } catch {
    return null;
  }
}

// A device holds one login at a time; a non-anonymous one is a staff login.
export const isStaffSession = (session) => Boolean(session && !session.user.is_anonymous);
