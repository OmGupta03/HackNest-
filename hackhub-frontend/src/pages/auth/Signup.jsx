import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { HiUserPlus, HiArrowRight } from 'react-icons/hi2';
import { useAuth } from '../../hooks/useAuth';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import GoogleLoginButton from '../../components/auth/GoogleLoginButton';
import { emailRule, passwordRule, requiredRule } from '../../utils/validators';

const Signup = () => {
  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: { role: 'participant' },
  });
  const { signup, googleLogin } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const selectedRole = watch('role');

  const onSubmit = async (data) => {
    setLoading(true);
    setServerError('');
    try {
      const user = await signup(data);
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
      const user = await googleLogin({ credential, role: selectedRole });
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
              <HiUserPlus />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Create an Account</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1.5 leading-relaxed">
              Join HackNest as a builder, organizer, or hackathon judge.
            </p>
          </div>

          {serverError && (
            <div className="p-3.5 mb-6 text-xs font-semibold text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/80 border border-red-200 dark:border-red-800/80 rounded-xl flex items-center gap-2">
              <span>⚠️</span>
              <span>{serverError}</span>
            </div>
          )}

          <div className="mb-6 space-y-4">
            <GoogleLoginButton
              onSuccess={handleGoogleSuccess}
              onError={(err) => setServerError(err.message || 'Google Sign-Up failed')}
              text="Sign up with Google"
              role={selectedRole}
            />

            <div className="relative my-6 text-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200 dark:border-slate-800" />
              </div>
              <span className="relative px-4 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 bg-white dark:bg-slate-900">
                Or register with email
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Full Name"
              placeholder="John Doe"
              {...register('name', requiredRule('Name'))}
              error={errors.name?.message}
            />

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
              {...register('password', passwordRule)}
              error={errors.password?.message}
            />

            <Select
              label="Account Role"
              {...register('role', { required: true })}
            >
              <option value="participant">Participant (Build & Submit)</option>
              <option value="organizer">Organizer (Host & Manage)</option>
              <option value="judge">Judge (Evaluate Submissions)</option>
            </Select>

            <Button type="submit" loading={loading} size="lg" className="w-full mt-2">
              Create Account <HiArrowRight className="text-base ml-1" />
            </Button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Already have an account?{' '}
              <Link to="/login" className="text-brand-600 dark:text-brand-400 hover:underline font-semibold">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
