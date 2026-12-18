import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import { registerAdmin } from '../../utils/api';

const RegisterAdmin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [registrationCode, setRegistrationCode] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await registerAdmin(email, password, registrationCode);
      setSuccess(true);
    } catch (err) {
      setError(err.message || 'Admin registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 font-sans">
      <Header />
      <main className="flex min-h-[calc(100vh-160px)] items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">
            <h1 className="display-serif text-4xl font-bold tracking-tight text-slate-900">
              Register <span className="text-[#c59d5f]">Admin</span>
            </h1>
            <p className="mt-3 text-sm font-semibold uppercase tracking-[0.3em] text-slate-500">
              Jailani Cards Admin Portal
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xl">
            {success ? (
              <div className="space-y-5 text-center">
                <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
                  Admin account created. You can now sign in.
                </p>
                <Link
                  to="/admin/login"
                  className="block w-full rounded-2xl bg-gradient-to-r from-[#c59d5f] to-[#b8863f] px-6 py-4 text-center text-sm font-bold uppercase tracking-widest text-white transition hover:-translate-y-0.5"
                >
                  Go to Admin Login
                </Link>
              </div>
            ) : (
              <form className="space-y-5" onSubmit={handleSubmit}>
                {error && (
                  <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-center text-sm text-red-700">
                    {error}
                  </p>
                )}
                <div>
                  <label htmlFor="admin-email" className="mb-2 ml-1 block text-xs font-bold uppercase tracking-widest text-slate-500">
                    Admin Email
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-slate-900 shadow-sm focus:border-[#c59d5f] focus:outline-none focus:ring-2 focus:ring-[#c59d5f]/30"
                  />
                </div>
                <div>
                  <label htmlFor="admin-password" className="mb-2 ml-1 block text-xs font-bold uppercase tracking-widest text-slate-500">
                    Password
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-slate-900 shadow-sm focus:border-[#c59d5f] focus:outline-none focus:ring-2 focus:ring-[#c59d5f]/30"
                  />
                </div>
                <div>
                  <label htmlFor="admin-confirm-password" className="mb-2 ml-1 block text-xs font-bold uppercase tracking-widest text-slate-500">
                    Confirm Password
                  </label>
                  <input
                    id="admin-confirm-password"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-slate-900 shadow-sm focus:border-[#c59d5f] focus:outline-none focus:ring-2 focus:ring-[#c59d5f]/30"
                  />
                </div>
                <div>
                  <label htmlFor="admin-registration-code" className="mb-2 ml-1 block text-xs font-bold uppercase tracking-widest text-slate-500">
                    Admin Registration Code
                  </label>
                  <input
                    id="admin-registration-code"
                    type="password"
                    autoComplete="off"
                    required
                    value={registrationCode}
                    onChange={(event) => setRegistrationCode(event.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-slate-900 shadow-sm focus:border-[#c59d5f] focus:outline-none focus:ring-2 focus:ring-[#c59d5f]/30"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-2xl bg-gradient-to-r from-[#c59d5f] to-[#b8863f] px-6 py-4 text-sm font-bold uppercase tracking-widest text-white shadow-xl transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? 'Registering...' : 'Register Admin'}
                </button>
              </form>
            )}
            {!success && (
              <p className="mt-6 text-center text-sm text-slate-500">
                Already registered?{' '}
                <Link to="/admin/login" className="font-semibold text-[#9a6d2f] hover:underline">
                  Admin Login
                </Link>
              </p>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default RegisterAdmin;
