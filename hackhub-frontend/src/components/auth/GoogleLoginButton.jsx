import { useEffect, useRef, useState } from 'react';
import Modal from '../common/Modal';

const GoogleIcon = () => (
  <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
    />
  </svg>
);

const GoogleLoginButton = ({
  onSuccess,
  onError,
  text = 'Continue with Google',
  className = '',
  disabled = false,
  role = 'participant',
}) => {
  const buttonRef = useRef(null);
  const rawClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const clientId = rawClientId ? rawClientId.trim() : '';

  const [showConfigModal, setShowConfigModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const initializedRef = useRef(false);

  useEffect(() => {
    if (!clientId || initializedRef.current) return;

    const handleCredentialResponse = (response) => {
      if (response && response.credential) {
        setLoading(true);
        setErrorMessage('');
        onSuccess(response.credential, role)
          .catch((err) => {
            const msg = err.response?.data?.message || err.message || 'Google login failed';
            setErrorMessage(msg);
            if (onError) onError(err);
          })
          .finally(() => setLoading(false));
      }
    };

    const initializeGoogleBtn = () => {
      if (!window.google?.accounts?.id || initializedRef.current) return;

      try {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: handleCredentialResponse,
          auto_select: false,
          cancel_on_tap_outside: true,
        });
        initializedRef.current = true;

        if (buttonRef.current) {
          buttonRef.current.innerHTML = '';
          window.google.accounts.id.renderButton(buttonRef.current, {
            theme: 'outline',
            size: 'large',
            width: '360',
            text: text.toLowerCase().includes('sign') ? 'signin_with' : 'continue_with',
            shape: 'pill',
          });
        }
      } catch (err) {
        console.error('Google Sign-In initialization error:', err);
      }
    };

    if (window.google?.accounts?.id) {
      initializeGoogleBtn();
    } else {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = initializeGoogleBtn;
      document.body.appendChild(script);
    }
  }, [clientId, onSuccess, onError, text, role]);

  const handleCustomButtonClick = () => {
    if (!clientId) {
      setShowConfigModal(true);
      return;
    }

    if (window.google?.accounts?.id) {
      window.google.accounts.id.prompt();
    } else {
      setShowConfigModal(true);
    }
  };

  const handleDemoGoogleLogin = async () => {
    setShowConfigModal(false);
    setLoading(true);
    setErrorMessage('');
    try {
      await onSuccess('demo_google_credential', role);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Demo Google login failed';
      setErrorMessage(msg);
      if (onError) onError(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className={`w-full flex flex-col items-center gap-2 ${className}`}>
        {errorMessage && (
          <div className="w-full p-2.5 text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 rounded-xl text-center">
            {errorMessage}
          </div>
        )}

        {clientId ? (
          <div className="relative w-full flex justify-center min-h-[44px]">
            <div ref={buttonRef} className="w-full max-w-[360px] flex justify-center" />
            {loading && (
              <div className="absolute inset-0 bg-white/90 dark:bg-slate-900/90 rounded-2xl flex items-center justify-center text-xs font-semibold text-brand-600 dark:text-brand-400 border border-brand-200 dark:border-brand-800 shadow-sm">
                Authenticating with Google...
              </div>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={handleCustomButtonClick}
            disabled={disabled || loading}
            className="w-full inline-flex items-center justify-center gap-3 px-4 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-xs cursor-pointer active:scale-[0.99] disabled:opacity-50"
          >
            <GoogleIcon />
            <span>{text}</span>
          </button>
        )}
      </div>

      <Modal
        isOpen={showConfigModal}
        onClose={() => setShowConfigModal(false)}
        title="Google OAuth Sign-In Options"
      >
        <div className="space-y-4 text-sm text-slate-600 dark:text-slate-300">
          <div className="p-4 bg-brand-50/80 dark:bg-brand-950/50 border border-brand-200 dark:border-brand-800/80 rounded-2xl space-y-2">
            <h4 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
              <GoogleIcon /> Instant Demo Google Login
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Test the complete Google OAuth authentication flow immediately without setting up Google Cloud Console keys.
            </p>
            <button
              type="button"
              onClick={handleDemoGoogleLogin}
              className="w-full py-2.5 px-4 bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs rounded-xl shadow-md shadow-brand-600/20 transition-all cursor-pointer"
            >
              🚀 Continue as Alex Rivera (Google Demo User)
            </button>
          </div>

          <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-2">
            <h4 className="font-bold text-slate-900 dark:text-white text-xs uppercase tracking-wider">
              Or Use Your Own Google Client ID
            </h4>
            <p className="text-xs text-slate-500">
              Paste your Google OAuth Client ID into your project `.env` files:
            </p>
            <div className="bg-slate-100 dark:bg-slate-950 p-3 rounded-xl text-xs font-mono border border-slate-200 dark:border-slate-800 space-y-1 overflow-x-auto">
              <div><span className="text-brand-500">Frontend (.env):</span> VITE_GOOGLE_CLIENT_ID=your_id</div>
              <div><span className="text-indigo-500">Backend (.env):</span> GOOGLE_CLIENT_ID=your_id</div>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default GoogleLoginButton;
