import { useState } from 'react';
import { Link } from 'react-router-dom';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  import.meta.env.VITE_PUBLIC_SUPABASE_URL,
  import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY
);

// Secret admin access code
const ADMIN_ACCESS_CODE = 'SMARTRENT_ADMIN_2024';

export default function SignupPage() {
  const [loading, setLoading] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);
  const [showAdminOption, setShowAdminOption] = useState(false);
  const [adminCode, setAdminCode] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'tenant',
  });

  const handleGoogleSignup = async () => {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}${__BASE_PATH__}/dashboard`,
        },
      });

      if (error) throw error;
    } catch (error: any) {
      console.error('Error with Google signup:', error);
      setErrors({ submit: error.message || 'Failed to signup with Google' });
    }
  };

  const handleFacebookSignup = async () => {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'facebook',
        options: {
          redirectTo: `${window.location.origin}${__BASE_PATH__}/dashboard`,
        },
      });

      if (error) throw error;
    } catch (error: any) {
      console.error('Error with Facebook signup:', error);
      setErrors({ submit: error.message || 'Failed to signup with Facebook' });
    }
  };

  const handleAppleSignup = async () => {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'apple',
        options: {
          redirectTo: `${window.location.origin}${__BASE_PATH__}/dashboard`,
        },
      });

      if (error) throw error;
    } catch (error: any) {
      console.error('Error with Apple signup:', error);
      setErrors({ submit: error.message || 'Failed to signup with Apple' });
    }
  };

  // Check for admin access code
  const handleAdminCodeCheck = () => {
    if (adminCode === ADMIN_ACCESS_CODE) {
      setShowAdminOption(true);
      setFormData({ ...formData, role: 'admin' });
    } else {
      alert('Invalid admin access code');
      setAdminCode('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      alert('Passwords do not match!');
      return;
    }

    if (formData.password.length < 6) {
      alert('Password must be at least 6 characters long');
      return;
    }

    setLoading(true);

    try {
      // Sign up user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          emailRedirectTo: `${window.location.origin}/login`,
          data: {
            full_name: formData.fullName,
            phone: formData.phone,
            role: formData.role,
          },
        },
      });

      if (authError) throw authError;

      if (authData.user) {
        // Create user profile using Edge Function (bypasses RLS)
        const profileResponse = await fetch(
          import.meta.env.VITE_PUBLIC_SUPABASE_URL + '/functions/v1/create-user-profile',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY}`,
            },
            body: JSON.stringify({
              userId: authData.user.id,
              email: formData.email,
              fullName: formData.fullName,
              phone: formData.phone,
              role: formData.role,
            }),
          }
        );

        const profileData = await profileResponse.json();

        if (!profileResponse.ok) {
          throw new Error(profileData.error || 'Failed to create profile');
        }

        // Send verification email
        try {
          await fetch(import.meta.env.VITE_PUBLIC_SUPABASE_URL + '/functions/v1/send-email', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY}`,
            },
            body: JSON.stringify({
              type: 'email_verification',
              userId: authData.user.id,
              verificationToken: profileData.verificationToken,
            }),
          });
        } catch (emailError) {
          console.error('Email sending error:', emailError);
        }

        setVerificationSent(true);
      }
    } catch (error: any) {
      console.error('Signup error:', error);
      alert(error.message || 'Failed to create account');
    } finally {
      setLoading(false);
    }
  };

  if (verificationSent) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 to-cyan-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="ri-mail-check-line text-3xl text-green-600"></i>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Check Your Email</h2>
          <p className="text-gray-600 mb-6">
            We've sent a verification link to <strong>{formData.email}</strong>. Please check your inbox and click the link to verify your account.
          </p>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <p className="text-sm text-blue-900">
              <i className="ri-information-line mr-2"></i>
              The verification link will expire in 24 hours. If you don't see the email, check your spam folder.
            </p>
          </div>
          <Link
            to="/login"
            className="inline-block px-6 py-3 bg-teal-500 text-white font-semibold rounded-full hover:bg-teal-600 transition-colors whitespace-nowrap"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-cyan-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center space-x-3 mb-6">
            <img
              src="https://public.readdy.ai/ai/img_res/8ac537f6-3690-4103-bfd7-baaca2c126cd.png"
              alt="SmartRent Logo"
              className="h-12 w-12 object-contain"
            />
            <span className="text-2xl font-bold text-gray-900">SmartRent</span>
          </Link>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Create Account</h2>
          <p className="text-gray-600">Join SmartRent today</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
            <input
              type="text"
              required
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              placeholder="John Doe"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              placeholder="john@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
            <input
              type="tel"
              required
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              placeholder="+1 (555) 123-4567"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">I am a</label>
            {!showAdminOption ? (
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent cursor-pointer"
              >
                <option value="tenant">Tenant (Looking for property)</option>
                <option value="landlord">Landlord (Property owner)</option>
              </select>
            ) : (
              <div className="w-full px-4 py-3 border-2 border-red-500 bg-red-50 rounded-lg flex items-center justify-between">
                <span className="text-red-700 font-semibold">
                  <i className="ri-shield-star-line mr-2"></i>
                  Administrator
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setShowAdminOption(false);
                    setFormData({ ...formData, role: 'tenant' });
                    setAdminCode('');
                  }}
                  className="text-red-600 hover:text-red-700 text-sm cursor-pointer"
                >
                  <i className="ri-close-line"></i>
                </button>
              </div>
            )}
          </div>

          {/* Hidden Admin Access Code Input */}
          {!showAdminOption && (
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  const code = prompt('Enter admin access code:');
                  if (code) {
                    setAdminCode(code);
                    if (code === ADMIN_ACCESS_CODE) {
                      setShowAdminOption(true);
                      setFormData({ ...formData, role: 'admin' });
                    } else {
                      alert('Invalid admin access code');
                    }
                  }
                }}
                className="text-xs text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                •
              </button>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
            <input
              type="password"
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              placeholder="••••••••"
              minLength={6}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Confirm Password</label>
            <input
              type="password"
              required
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              placeholder="••••••••"
              minLength={6}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-teal-500 text-white font-semibold rounded-full hover:bg-teal-600 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
          >
            {loading ? (
              <>
                <i className="ri-loader-4-line animate-spin mr-2"></i>
                Creating Account...
              </>
            ) : (
              'Create Account'
            )}
          </button>

          <button
            type="button"
            onClick={handleGoogleSignup}
            className="flex items-center justify-center space-x-2 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
          >
            <i className="ri-google-fill text-xl text-red-500"></i>
            <span className="text-sm font-medium text-gray-700">Google</span>
          </button>

          <button
            type="button"
            onClick={handleFacebookSignup}
            className="flex items-center justify-center space-x-2 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
          >
            <i className="ri-facebook-fill text-xl text-blue-600"></i>
            <span className="text-sm font-medium text-gray-700">Facebook</span>
          </button>

          <button
            type="button"
            onClick={handleAppleSignup}
            className="flex items-center justify-center space-x-2 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
          >
            <i className="ri-apple-fill text-xl text-gray-900"></i>
            <span className="text-sm font-medium text-gray-700">Apple</span>
          </button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-teal-600 hover:text-teal-700 font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
