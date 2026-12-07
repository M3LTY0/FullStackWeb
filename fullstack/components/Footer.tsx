/*
 * Authors:     braden246-sd - 2026-12-02, footer layout
 *              jerry        - 2026-12-07, IMR company and contact info
 * Description: The site footer shown at the bottom of every page. It takes no
 *              input (no props) and does no data processing. It shows the
 *              Internet Movies Rental (IMR) name and a short company line,
 *              then the contact details: email, phone, address and opening
 *              hours. It has id="contact" so the navbar can link straight to
 *              it. The output is a <footer> element, which layout.tsx places
 *              below the page content.
 */
export const Footer = () => {
  return (
    <footer id="contact" className="border-t border-zinc-800 scroll-mt-20">
      {/* Stacked on mobile, side by side from the "sm" breakpoint up */}
      <div className="max-w-6xl mx-auto w-full px-6 py-8 text-sm text-zinc-400 grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Company name and short description */}
        <div>
          <p className="text-base font-bold text-zinc-100">Internet Movies Rental (IMR)</p>
          <p className="mt-2">
            Rent and stream movies online. Our team picks every title in the
            catalogue from the movies you suggest.
          </p>
          <p className="mt-4 text-zinc-500">© 2026 Internet Movies Rental</p>
        </div>

        {/* Contact details */}
        <div>
          <p className="font-semibold text-zinc-100">Contact us</p>
          <ul className="mt-2 space-y-1">
            <li>
              Email:{" "}
              <a href="mailto:support@imr.example.com" className="hover:text-emerald-400 transition">
                support@imr.example.com
              </a>
            </li>
            <li>
              Phone:{" "}
              <a href="tel:+15555550123" className="hover:text-emerald-400 transition">
                (555) 555-0123
              </a>
            </li>
            <li>Address: 123 Cinema Street, Movie City</li>
            <li>Hours: Mon–Fri 9am–5pm</li>
          </ul>
        </div>
      </div>
    </footer>
  );
};
