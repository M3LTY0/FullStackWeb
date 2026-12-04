/*
 * Author:      braden246-sd
 * Description: The site footer shown at the bottom of every page. It takes no
 *              input (no props) and does no data processing. It lays out two
 *              short lines of text, the app name and year and a one-line
 *              reminder of how the app works, side by side on wide screens
 *              and stacked on small screens. The output is a <footer>
 *              element, which layout.tsx places below the page content.
 */
export const Footer = () => {
  return (
    <footer className="border-t border-black-800">
      {/* Stacked on mobile, side by side from the "sm" breakpoint up */}
      <div className="max-w-6xl mx-auto w-full px-6 py-6 text-sm text-black-500 flex flex-col sm:flex-row items-center justify-between gap-2">
        <p>2026 Movie Picks</p>
        <p>Submit a movie, then accept or withdraw it.</p>
      </div>
    </footer>
  );
};
