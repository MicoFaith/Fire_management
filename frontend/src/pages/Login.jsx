import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Flame, Mail, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import PasswordInput from '../components/PasswordInput';

const DEMO_ACCOUNTS = [
  { label: 'Admin', email: 'admin@tzw.ltd' },
  { label: 'Inspector', email: 'inspector@tzw.ltd' },
  { label: 'User', email: 'user@tzw.ltd' },
];

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, resendVerification } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [unverifiedEmail, setUnverifiedEmail] = useState('');
  const [resendMsg, setResendMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const showResendHint = location.state?.resend;

  useEffect(() => {
    const saved = sessionStorage.getItem('fems_login_email');
    if (saved) {
      setEmail(saved);
      sessionStorage.removeItem('fems_login_email');
    } else if (location.state?.email) {
      setEmail(location.state.email);
    }
  }, [location.state?.email]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResendMsg('');
    setUnverifiedEmail('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      const code = err.response?.data?.code;
      if (code === 'EMAIL_NOT_VERIFIED') {
        setUnverifiedEmail(email);
      }
      const msg = err.response?.data?.message;
      const status = err.response?.status;
      if (!err.response) {
        setError('Cannot reach API. Start backend (npm run dev:microservices or npm run dev) on port 8080.');
      } else if (status === 404) {
        setError('API route not found. Restart the API gateway after code updates.');
      } else {
        setError(msg || 'Login failed');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen">
      <div className="hidden w-1/2 bg-gradient-to-br from-slate-900 via-red-950 to-slate-900 lg:flex lg:flex-col lg:justify-center lg:px-16">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-600">
          <Flame className="h-8 w-8 text-white" />
        </div>
        <h1 className="mt-8 text-4xl font-bold text-white">TZW Fire Safety</h1>
        <p className="mt-4 max-w-md text-lg text-slate-300">
          RESTful microservices platform for managing fire extinguishers, inspections, compliance, and real-time reporting.
        </p>
        <div className="mt-12">
          <p className="text-sm text-slate-400">Demo accounts (password: User12345!)</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {DEMO_ACCOUNTS.map((d) => (
              <button
                key={d.email}
                type="button"
                onClick={() => { setEmail(d.email); setPassword('User12345!'); }}
                className="rounded-lg border border-slate-600 bg-slate-800/50 px-3 py-1.5 text-xs text-slate-300 hover:border-red-500 hover:text-white"
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center bg-slate-50 px-6">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-600">
              <Flame className="h-7 w-7 text-white" />
            </div>
            <h1 className="mt-4 text-2xl font-bold text-slate-900">Sign in to TZW FEMS</h1>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-lg">
            <h2 className="hidden text-2xl font-bold text-slate-900 lg:block">Welcome back</h2>
            <p className="mt-1 hidden text-slate-500 lg:block">Sign in to your account</p>

            {showResendHint && (
              <p className="mt-4 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
                Enter your email and password, then use <strong>Resend verification email</strong> if needed.
              </p>
            )}

            {error && (
              <div className="mt-4 flex flex-col gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {error}
                </div>
                {unverifiedEmail && (
                  <button
                    type="button"
                    className="text-left font-semibold underline"
                    onClick={async () => {
                      try {
                        const r = await resendVerification(unverifiedEmail);
                        setResendMsg(r.message);
                      } catch {
                        setResendMsg('Could not resend verification email');
                      }
                    }}
                  >
                    Resend verification email
                  </button>
                )}
                {resendMsg && <p className="text-emerald-700">{resendMsg}</p>}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-4 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20"
                    required
                  />
                </div>
              </div>
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-sm font-medium text-slate-700">Password</label>
                  <Link
                    to="/forgot-password"
                    state={{ email }}
                    className="text-sm font-medium text-red-600 hover:text-red-700"
                  >
                    Forgot password?
                  </Link>
                </div>
                <PasswordInput
                  showIcon
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-red-600 py-3 font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
              >
                {loading ? 'Signing in...' : 'Sign in'}
              </button>
            </form>

            <p className="mt-4 text-center text-xs text-slate-500 lg:hidden">
              Demo password: User12345!
            </p>

            <p className="mt-6 text-center text-sm text-slate-600">
              No account?{' '}
              <Link to="/register" className="font-semibold text-red-600 hover:text-red-700">
                Register
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
