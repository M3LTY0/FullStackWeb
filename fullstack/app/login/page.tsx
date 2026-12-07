/*
 * File:        app/login/page.tsx
 * Author:      jerry
 * Date:        2026-12-07
 * Description: The log in page of the IMR app, shown at "/login". It takes no
 *              input of its own. It renders a heading and the LoginForm
 *              component, which validates the email and password and logs
 *              the user in or signs them up through Supabase. The output is
 *              the page content, which the root layout wraps with the shared
 *              header and footer.
 */
import LoginForm from "@/components/LoginForm";

// Login page component: a heading above the log in / sign up form
export const LoginPage = () => {
  return (
    <main className="max-w-md mx-auto p-6">
      <h2 className="text-2xl font-bold text-zinc-100 mb-4">
        Log in or sign up
      </h2>
      <LoginForm />
    </main>
  );
};

export default LoginPage;
