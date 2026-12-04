/*
 * Author:      braden246-sd
 * Description: The site header shown at the top of every page. It takes no
 *              input (no props). It renders the "Movie Picks" name, which
 *              links back to the home page, and a navigation bar with a Home
 *              link. The header is "sticky", so it stays at the top of the
 *              screen while the user scrolls, and the Home link jumps back to
 *              the top of the page (smooth scrolling is turned on in
 *              layout.tsx). The output is a <header> element.
 */
import Link from "next/link";

export const Header = () => {
  return (
    // Sticky bar that stays at the top of the screen when scrolling
    <header className="border-b border-black-800 bg-black-950 backdrop-blur sticky top-0 z-10">
      <div className="max-w-6xl mx-auto w-full px-6 py-4 flex items-center justify-between">
        {/* Site name / logo, links to the home page */}
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl font-bold text-black-100">Movie Picks</span>
        </Link>

        {/* Navigation: "#" scrolls back to the top of the page */}
        <nav className="flex gap-6 text-sm font-medium text-black-400">
          <a href="#" className="hover:text-emerald-400 transition">
            Home
          </a>
        </nav>
      </div>
    </header>
  );
};
