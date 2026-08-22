import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader2, AlertCircle, ArrowLeft } from 'lucide-react';

export const AuthCallbackPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { exchangeGoogleCode } = useAuth();
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const code = searchParams.get('code');
    const error = searchParams.get('error');

    if (error) {
      setErrorMsg(`Google Sign-In was cancelled or encountered an error: ${error}`);
      return;
    }

    if (!code) {
      setErrorMsg('No authorization code found in callback.');
      return;
    }

    exchangeGoogleCode(code)
      .then(() => {
        navigate('/dashboard', { replace: true });
      })
      .catch((err: any) => {
        setErrorMsg(err.message || 'Failed to authenticate with Google.');
      });
  }, [searchParams]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-slate-200 shadow-xl text-center space-y-6">
        {errorMsg ? (
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Sign-In Failed</h2>
            <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-200 text-left font-mono">
              {errorMsg}
            </p>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition shadow"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Sign In</span>
            </Link>
          </div>
        ) : (
          <div className="space-y-4 py-6">
            <Loader2 className="w-10 h-10 text-emerald-600 animate-spin mx-auto" />
            <h2 className="text-lg font-bold text-slate-900">Connecting Google Account</h2>
            <p className="text-xs text-slate-500">
              Verifying your profile details with Google OAuth...
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
