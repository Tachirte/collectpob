import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

import { useNavigate } from 'react-router-dom';
import { axiosClient } from '../api/axios';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const validateForm = () => {
    const newErrors = {};

    if (!email.trim()) {
      newErrors.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Please enter a valid email address.';
    }

    if (!password.trim()) {
      newErrors.password = 'Password is required.';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setErrors({});

    try {
      // 1. Récupérer le cookie CSRF
      await axiosClient.get('/sanctum/csrf-cookie');
      
      // 2. Faire le login
      const response = await axiosClient.post('/login', {
        email,
        password,
      }, {
        withCredentials: true,
      });

      console.log('Response:', response);

      // Vérifier le statut de la réponse
      if (response.status === 200 || response.status === 204 || response.status === 302) {
          if (email.endsWith('@admin.com')) {
    navigate('/admin/dashboard');
  } 
  else if (email.endsWith('@chauffeur.com')) {
    navigate('/chauffeur/dashboard');
  } 
  else if (email.endsWith('@technician.com')) {
    navigate('/technician/dashboard');
  } 
  else {
    // par défaut, si un domaine ne correspond pas
    navigate('/');
  }
      } else {
        setErrors({ submit: 'Login failed. Please try again.' });
      }

    } catch (error) {
      console.error('Login error:', error);
      
      if (error.response) {
        // Le serveur a répondu avec un statut d'erreur
        if (error.response.status === 422) {
          setErrors({ submit: 'Invalid credentials.' });
        } else if (error.response.status === 401) {
          setErrors({ submit: 'Unauthorized. Please check your credentials.' });
        } else {
          setErrors({ submit: `Login failed: ${error.response.status}` });
        }
      } else if (error.request) {
        // La requête a été faite mais aucune réponse n'a été reçue
        setErrors({ submit: 'Network error. Please check your connection.' });
      } else {
        // Quelque chose s'est mal passé lors de la configuration de la requête
        setErrors({ submit: 'An unexpected error occurred.' });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-green-50 to-white px-4 py-8">
      <div className="w-full max-w-md bg-white p-8 rounded-3xl border border-gray-200 shadow-xl hover:shadow-2xl transition-shadow duration-300">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-extrabold text-green-700 mb-2">Welcome Back</h1>
          <p className="text-sm text-gray-600">Sign in to your account to continue</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email */}
          <div className="flex flex-col">
            <div className="flex items-center justify-between">
              <label htmlFor="email" className="w-1/3 text-sm font-medium text-gray-800">
                Email:
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={`w-2/3 px-3 py-2 text-sm rounded-md border ${
                  errors.email ? 'border-red-500' : 'border-gray-300'
                } bg-gray-50 focus:bg-white focus:border-green-500 focus:ring-2 focus:ring-green-100 outline-none transition-all duration-200`}
              />
            </div>
            {errors.email && <p className="text-red-500 text-xs text-right mt-1">{errors.email}</p>}
          </div>

          {/* Password */}
          <div className="flex flex-col">
            <div className="flex items-center justify-between relative">
              <label htmlFor="password" className="w-1/3 text-sm font-medium text-gray-800">
                Password:
              </label>
              <div className="w-2/3 relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`w-full px-3 py-2 text-sm rounded-md border ${
                    errors.password ? 'border-red-500' : 'border-gray-300'
                  } bg-gray-50 focus:bg-white focus:border-green-500 focus:ring-2 focus:ring-green-100 outline-none transition-all duration-200 pr-8`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-green-600 transition-colors p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            {errors.password && (
              <p className="text-red-500 text-xs text-right mt-1">{errors.password}</p>
            )}
          </div>

          {/* Error message */}
          {errors.submit && (
            <div className="bg-red-50 border border-red-200 rounded-md p-3">
              <p className="text-red-600 text-sm text-center">{errors.submit}</p>
            </div>
          )}

          {/* Remember + Forgot */}
          <div className="flex items-center justify-between pt-2">
            <label className="flex items-center gap-2 text-gray-800 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 text-green-600 border-2 border-gray-300 rounded focus:ring-green-400"
              />
              <span>Remember me</span>
            </label>
            <a
              href="/forgot-password"
              className="text-sm text-green-600 hover:text-green-700 font-medium hover:underline"
            >
              Forgot password?
            </a>
          </div>

          {/* Bouton */}
          <div className="flex justify-center pt-4">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 text-sm font-bold text-white bg-green-600 hover:bg-green-700 rounded-md shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Signing In...' : 'Sign In'}
            </button>
          </div>
        </form>

        <div className="mt-8 pt-4 border-t border-gray-200">
          <p className="text-center text-sm text-gray-600">
            Don't have an account?{' '}
            <a
              href="/register"
              className="font-semibold text-green-600 hover:text-green-700 hover:underline"
            >
              Create one now
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}