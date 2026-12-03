'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from "@/lib/supabase";
import { Eye, EyeOff, AlertCircle, X } from 'lucide-react';

// Map role IDs (or role names) to dashboard routes.
// Extend this object as you add new dashboards.
const ROLE_ROUTES = {
  1: '/dashboard/super-admin', // Super Admin
  // 2: '/admin/dashboard',
  // 3: '/staff/dashboard',
  // 4: '/user/dashboard',
  5: '/dashboard',          // Default user role
};

export default function SignIn() {
  const router = useRouter();

  // State for form inputs
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // State for UI
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [emailError, setEmailError] = useState(false);

  // Fetch user role and determine redirect path
  const getRedirectPath = async (userId) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('role_id')
      .eq('id', userId)
      .single();

    if (error || !data) {
      console.warn('Could not fetch role, defaulting to /dashboard:', error?.message);
      return '/dashboard';
    }

    return ROLE_ROUTES[data.role_id] ?? '/dashboard';
  };

  // Handle Login Logic
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setEmailError(false);

    // Basic validation
    if (!email) {
      setError('Enter an email address.');
      setEmailError(true);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      // Determine where to send the user based on their role
      const redirectPath = await getRedirectPath(data.user.id);

      router.push(redirectPath);
      router.refresh();

    } catch (err) {
      console.error('Login error:', err.message);
      if (err.message.includes('Invalid login credentials')) {
        setError('Invalid email or password.');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="relative w-full max-w-md space-y-8 bg-white p-8 shadow-lg rounded-lg border border-gray-200">

        {/* Close Button */}
        <button
          onClick={() => router.push('/')}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
        >
          <X className="h-6 w-6" />
        </button>

        {/* Header */}
        <div className="text-center">
          <h2 className="mt-6 text-3xl font-serif font-bold text-slate-900">
            Log In
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Don't have an account?{' '}
            <Link href="/auth/signup" className="font-medium text-[#99773a] hover:text-[#7a5e2e] underline">
              Sign up
            </Link>
          </p>
        </div>

        {/* Login Form */}
        <form className="mt-8 space-y-6" onSubmit={handleLogin}>

          {/* Email Input */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <div className="relative">
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailError) setEmailError(false);
                }}
                className={`block w-full appearance-none rounded-md border px-3 py-2 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-1 sm:text-sm
                  ${emailError
                    ? 'border-red-500 focus:border-red-500 focus:ring-red-500 bg-red-50'
                    : 'border-gray-300 focus:border-[#99773a] focus:ring-[#99773a]'
                  }`}
              />
            </div>

            {error && emailError && (
              <div className="mt-2 flex items-center text-sm text-red-600 bg-red-50 p-2 rounded border border-red-100">
                <AlertCircle className="h-4 w-4 mr-2 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Password Input */}
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="block w-full appearance-none rounded-md border border-gray-300 px-3 py-2 pr-10 text-gray-900 placeholder-gray-500 focus:border-[#99773a] focus:outline-none focus:ring-1 focus:ring-[#99773a] sm:text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <div className="flex items-center">
            <Link href="/forgot-password" className="text-sm text-gray-700 underline hover:text-gray-900">
              Forgot Password
            </Link>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative flex w-full justify-center rounded-md bg-[#99773a] py-2.5 px-4 text-sm font-semibold text-white hover:bg-[#856530] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#99773a] disabled:opacity-70"
            >
              {loading ? 'Logging in...' : 'Log In'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}