/*
 * Author:      jerry
 * Date:        2026-12-07
 * Description: Defines the validation rules for the log in / sign up form.
 *              Input is the email and password the user types into
 *              LoginForm. Processing is done with Zod: the email must look
 *              like a real email address and the password must be at least
 *              6 characters (the minimum Supabase accepts). Output is
 *              loginSchema, used by the form to show errors under each
 *              field, and the LoginInput type for the form's values.
 */
import { z } from "zod";

// ---- Login schema: what a user must enter to log in or sign up ----
export const loginSchema = z.object({
  email: z.email({ error: "That does not look like an email address." }),
  password: z.string().min(6, { error: "The password needs at least 6 characters." }),
});

// ---- Type: the values the login form holds ----
export type LoginInput = z.infer<typeof loginSchema>;
