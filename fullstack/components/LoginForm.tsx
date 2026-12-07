/*
 * Author:      jerry
 * Date:        2026-12-07
 * Description: The log in / sign up form on the /login page. Its inputs are
 *              the email and password the user types, and the current
 *              session from AuthContext. Processing validates both fields
 *              with loginSchema, then calls Supabase to log in (Log in
 *              button) or create an account (Sign up button). The output is
 *              the form with an error under each invalid field and any error
 *              from Supabase above the buttons, or, once logged in, a short
 *              message with a link back to the movies.
 */
"use client";

import { useContext, useState } from "react";
import Link from "next/link";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, LoginInput } from "@/schemas/login";
import { supabase } from "@/lib/supabase";
import { AuthContext } from "@/components/AuthProvider";

// ---- Shared Tailwind classes for the form fields (same look as MovieAdd) ----
const labelClass = "block text-sm font-medium text-zinc-300 mb-1";
const fieldClass =
  "w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-2 text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none transition";
const errorClass = "text-sm text-rose-400 mt-1";

export const LoginForm = () => {
  const { session } = useContext(AuthContext);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  // ---- Log in: check the email and password with Supabase ----
  const onLogIn: SubmitHandler<LoginInput> = async (data) => {
    setServerError("");
    const { error } = await supabase.auth.signInWithPassword(data);

    if (error) {
      setServerError(error.message);
    }
  };

  // ---- Sign up: create a new account with Supabase ----
  const onSignUp: SubmitHandler<LoginInput> = async (data) => {
    setServerError("");
    const { error } = await supabase.auth.signUp(data);

    if (error) {
      setServerError(error.message);
    }
  };

  // ---- Already logged in: show who they are instead of the form ----
  if (session) {
    return (
      <div className="bg-zinc-900 rounded-xl border border-zinc-800 p-6">
        <p className="text-zinc-300 mb-4">
          You are logged in as {session.user.email}.
        </p>
        <Link href="/" className="font-semibold text-emerald-400 hover:text-emerald-300 transition">
          Back to the movies
        </Link>
      </div>
    );
  }
  return (
    <form
      onSubmit={handleSubmit(onLogIn)}
      className="bg-zinc-900 rounded-xl border border-zinc-800 p-6"
    >
      <div className="mb-4">
        <label className={labelClass}>Email</label>
        <input
          type="email"
          {...register("email")}
          placeholder="you@example.com"
          className={fieldClass}
        />
        {errors.email && <p className={errorClass}>{errors.email.message}</p>}
      </div>
      <div className="mb-4">
        <label className={labelClass}>Password</label>
        <input
          type="password"
          {...register("password")}
          className={fieldClass}
        />
        {errors.password && (
          <p className={errorClass}>{errors.password.message}</p>
        )}
      </div>
      <p className="text-sm text-rose-400 mb-2">{serverError}</p>
      <div className="flex gap-3 mt-2">
        <button
          type="submit"
          className="flex-1 rounded-lg bg-emerald-500 px-4 py-2 font-semibold text-zinc-950 hover:bg-emerald-400 transition cursor-pointer"
        >
          Log in
        </button>
        <button
          type="button"
          onClick={handleSubmit(onSignUp)}
          className="flex-1 rounded-lg bg-zinc-800 px-4 py-2 font-semibold text-zinc-200 hover:bg-zinc-700 transition cursor-pointer"
        >
          Sign up
        </button>
      </div>
    </form>
  );
};
export default LoginForm;
