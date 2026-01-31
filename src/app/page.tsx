import Link from 'next/link';
import { HiOutlineShieldCheck, HiOutlineLightningBolt, HiOutlineDatabase } from 'react-icons/hi';

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-white dark:bg-black theme-transition">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-8 py-6 md:px-16">
        <div className="text-2xl font-bold text-blue-600">AntiGravity Auth</div>
        <div className="flex items-center gap-6">
          <Link href="/auth/login" className="text-sm font-medium text-gray-600 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400">
            Log In
          </Link>
          <Link href="/auth/register" className="rounded-full bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-all shadow-md hover:shadow-lg active:scale-95">
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex flex-1 flex-col items-center justify-center px-8 text-center md:px-16">
        <div className="max-w-4xl animate-in fade-in slide-in-from-bottom-4 duration-700">
          <h1 className="text-5xl font-extrabold tracking-tight text-gray-900 sm:text-7xl dark:text-white">
            Modern <span className="text-blue-600">User Management</span> for Next.js
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-gray-600 dark:text-gray-400">
            A secure, scalable, and beautiful foundation for your next application.
            Featuring JWT authentication, MySQL persistence, and a powerful Admin Dashboard.
          </p>
          <div className="mt-10 flex items-center justify-center gap-6">
            <Link href="/auth/register" className="rounded-xl bg-blue-600 px-8 py-4 text-lg font-bold text-white shadow-xl hover:bg-blue-700 transition-all hover:-translate-y-1 active:scale-95">
              Create Free Account
            </Link>
            <Link href="/dashboard" className="text-lg font-semibold leading-7 text-gray-900 transition-all hover:text-blue-600 dark:text-white">
              Live Demo <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <div className="mt-24 grid w-full max-w-6xl gap-12 sm:grid-cols-3">
          <div className="flex flex-col items-center p-4">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400">
              <HiOutlineShieldCheck className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-bold dark:text-white text-gray-900">Secure by Default</h3>
            <p className="mt-2 text-center text-gray-500 dark:text-gray-400">
              Bcrypt hashing, JWT sessions in HTTP-only cookies, and middleware protection.
            </p>
          </div>

          <div className="flex flex-col items-center p-4">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400">
              <HiOutlineLightningBolt className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-bold dark:text-white text-gray-900">Blazing Fast</h3>
            <p className="mt-2 text-center text-gray-500 dark:text-gray-400">
              Built on Next.js 16 with Turbopack for near-instant rendering and updates.
            </p>
          </div>

          <div className="flex flex-col items-center p-4">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400">
              <HiOutlineDatabase className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-bold dark:text-white text-gray-900">MySQL Database</h3>
            <p className="mt-2 text-center text-gray-500 dark:text-gray-400">
              Reliable data persistence with a optimized connection pool for performance.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-16 border-t border-gray-100 py-10 text-center dark:border-zinc-800">
        <p className="text-sm text-gray-500 dark:text-gray-500">
          © 2026 AntiGravity Code. All rights reserved. Built with ❤️ and Next.js.
        </p>
      </footer>
    </div>
  );
}
