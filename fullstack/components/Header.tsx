/*
 * Authors:     braden246-sd - 2026-12-02, sticky header and Home link
 *              jerry        - 2026-12-07, log in / log out, admin badge, IMR name
 * Description: The site header shown at the top of every page. It takes no
 *              props; its input is the logged in session from AuthContext.
 *              It renders the Internet Movies Rental (IMR) name, which links
 *              back to the home page, and a navigation bar with Home and
 *              Contact links plus either a Log In button or the user's name,
 *              an Admin badge for admins, and a Log Out button. The header is
 *              "sticky", so it stays at the top of the screen while the user
 *              scrolls. The output is a <header> element.
 */
"use client"
import { useContext } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AuthContext } from "@/components/AuthProvider";
import { supabase } from "@/lib/supabase";

export const Header = () => {
  const { session, isAdmin } = useContext(AuthContext);

  // Display name: a "name" saved on the account if there is one, otherwise
  // the part of the email before the "@"
  const profileName: string =
    session?.user.user_metadata?.name ?? session?.user.email?.split("@")[0] ?? "";

  const pathname = usePathname();

  // Already on the home page: scroll back to the top instead of reloading it
  const handleHomeClick = (e: React.MouseEvent) => {
    if (pathname === "/") {
      e.preventDefault();
      window.scrollTo({ top: 0 });
    }
  };

  const handleLogOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    // Sticky bar that stays at the top of the screen when scrolling
    <header className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur sticky top-0 z-10">
      <div className="max-w-6xl mx-auto w-full px-6 py-4 flex items-center justify-between">
        {/* Site name / logo, links to the home page */}
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl font-bold text-zinc-100">
            IMR <span className="hidden sm:inline font-normal text-zinc-400">Internet Movies Rental</span>
          </span>
        </Link>

        {/* Navigation: Home goes to the home page, or scrolls to the top if already there */}
        <nav className="flex items-center gap-6 text-sm font-medium text-zinc-400">
          <Link href="/" onClick={handleHomeClick} className="hover:text-emerald-400 transition">
            Home
          </Link>
          {/* Jumps to the contact details in the footer */}
          <a href="#contact" className="hover:text-emerald-400 transition">
            Contact
          </a>

          {session ? (
            // Logged in: show a profile chip (initial + name) and a log out button
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500/15 text-xs font-bold uppercase text-emerald-300 ring-1 ring-emerald-500/30">
                  {profileName.charAt(0)}
                </span>
                <span className="text-zinc-200">{profileName}</span>
                {isAdmin && (
                  <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-semibold text-amber-300 ring-1 ring-amber-500/30">
                    Admin
                  </span>
                )}
              </div>
              <button
                onClick={handleLogOut}
                className="rounded-lg bg-zinc-800 px-3 py-1.5 font-semibold text-zinc-200 hover:bg-zinc-700 transition cursor-pointer"
              >
                Log Out
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-lg bg-emerald-500 px-3 py-1.5 font-semibold text-zinc-950 hover:bg-emerald-400 transition"
            >
              Log In
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
};
