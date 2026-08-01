import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { HiLockClosed, HiArrowRight } from 'react-icons/hi2';
import { useAuth } from '../../hooks/useAuth';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import GoogleLoginButton from '../../components/auth/GoogleLoginButton';
import { emailRule, requiredRule } from '../../utils/validators';

const Login = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const { login, googleLogin } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const onSubmit = async (data) => {
    setLoading(true);
    setServerError('');
    try {
      const user = await login(data);
      navigate(`/${user.role}/dashboard`);
    } catch (err) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credential) => {
    setServerError('');
    try {
      const user = await googleLogin({ credential });
      navigate(`/${user.role}/dashboard`);
    } catch (err) {
      setServerError(err.message || 'Google authentication failed');
      throw err;
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md relative">
        {/* Glow behind container */}
        <div className="absolute -inset-1 bg-gradient-to-r from-brand-600 to-indigo-600 rounded-3xl blur-xl opacity-20 dark:opacity-30 pointer-events-none" />

        <div className="relative bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-8 sm:p-10 shadow-2xl backdrop-blur-xl">
          <div className="text-center mb-8">
            <div className="w-12 h-12 mx-auto mb-4 rounded-2xl bg-brand-50 dark:bg-brand-950/80 text-brand-600 dark:text-brand-400 border border-brand-200/80 dark:border-brand-800/60 flex items-center justify-center text-2xl shadow-xs">
              <HiLockClosed />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Welcome Back</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1.5 leading-relaxed">
              Sign in to manage hackathons, teams, or project evaluations.
            </p>
          </div>

          {serverError && (
            <div className="p-3.5 mb-6 text-xs font-semibold text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/80 border border-red-200 dark:border-red-800/80 rounded-xl flex items-center gap-2">
              <span>⚠️</span>
              <span>{serverError}</span>
            </div>
          )}

          <div className="mb-6">
            <GoogleLoginButton
              onSuccess={handleGoogleSuccess}
              onError={(err) => setServerError(err.message || 'Google Sign-In failed')}
              text="Sign in with Google"
            />

            <div className="relative my-6 text-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200 dark:border-slate-800" />
              </div>
              <span className="relative px-4 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 bg-white dark:bg-slate-900">
                Or continue with email
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              {...register('email', emailRule)}
              error={errors.email?.message}
            />
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              {...register('password', requiredRule('Password'))}
              error={errors.password?.message}
            />

            <Button type="submit" loading={loading} size="lg" className="w-full mt-2">
              Sign In <HiArrowRight className="text-base ml-1" />
            </Button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Don't have an account?{' '}
              <Link to="/signup" className="text-brand-600 dark:text-brand-400 hover:underline font-semibold">
                Create one now
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
