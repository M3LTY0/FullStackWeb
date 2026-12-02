import Link from "next/link";

export const Header = () => {
  return (
    <header className="border-b border-black-800 bg-black-950 backdrop-blur sticky top-0 z-10">
      <div className="max-w-6xl mx-auto w-full px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl font-bold text-black-100">Movie Picks</span>
        </Link>
        <nav className="flex gap-6 text-sm font-medium text-black-400">
          <a href="#" className="hover:text-emerald-400 transition">
            Home
          </a>
        </nav>
      </div>
    </header>
  );
};
