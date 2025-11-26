import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { axiosClient } from '../api/axios';

export default function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const validateForm = () => {
    const newErrors = {};
    if (!name.trim()) {
      newErrors.name = 'Name is required.';
    } else if (name.length < 3) {
      newErrors.name = 'Name must be at least 3 characters.';
    }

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

    if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match.';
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
      
      // 2. Faire l'inscription
      const response = await axiosClient.post('/register', {
        name,
        email,
        password,
        password_confirmation: password,
      }, {
        withCredentials: true,
      });

      console.log('Response:', response);

      // Vérifier le statut de la réponse
      if (response.status === 200 || response.status === 204 || response.status === 302) {
        navigate("/login");
      } else {
        console.log("Error during register");
      }

    } catch (error) {
      console.error('Register error:', error);
      
      if (error.response) {
        // Le serveur a répondu avec un statut d'erreur
        if (error.response.status === 422) {
          setErrors({ submit: 'Invalid credentials.' });
        } else if (error.response.status === 401) {
          setErrors({ submit: 'Unauthorized. Please check your credentials.' });
        } else {
          setErrors({ submit: `Register failed: ${error.response.status}` });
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
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 px-4 py-8">
      {/* Background Elements avec couleurs vertes */}
      <div className="absolute inset-0 bg-grid-slate-100 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))]"></div>
      
      {/* Animated Orbs en vert */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-green-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse"></div>
      <div className="absolute top-1/3 right-1/4 w-72 h-72 bg-emerald-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse delay-1000"></div>
      <div className="absolute bottom-1/4 left-1/3 w-72 h-72 bg-teal-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse delay-500"></div>

      <div className="relative z-10 w-full max-w-md bg-white/80 backdrop-blur-sm p-8 rounded-3xl border border-white/50 shadow-xl hover:shadow-2xl transition-all duration-300">
        {/* Header avec le style vert */}
        <div className="mb-8 text-center">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-white/80 backdrop-blur-sm border border-green-200 shadow-sm mb-4">
            <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-ping"></div>
            <span className="text-sm font-medium text-green-700">Création de Compte</span>
          </div>
          <h1 className="text-3xl font-extrabold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-2">
            Créer un Compte
          </h1>
          <p className="text-sm text-gray-600">Remplissez les informations ci-dessous pour vous inscrire</p>
        </div>

        {/* Formulaire */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Champ Nom */}
          <div className="flex flex-col">
            <div className="flex items-center justify-between">
              <label htmlFor="name" className="w-1/3 text-sm font-medium text-gray-800">
                Nom:
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className={`w-2/3 px-3 py-2 text-sm rounded-xl border ${
                  errors.name ? 'border-red-500' : 'border-gray-300'
                } bg-white/50 focus:bg-white focus:border-green-500 focus:ring-2 focus:ring-green-100 outline-none transition-all duration-200`}
                required
              />
            </div>
            {errors.name && <p className="text-red-500 text-xs text-right mt-1">{errors.name}</p>}
          </div>

          {/* Champ Email */}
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
                className={`w-2/3 px-3 py-2 text-sm rounded-xl border ${
                  errors.email ? 'border-red-500' : 'border-gray-300'
                } bg-white/50 focus:bg-white focus:border-green-500 focus:ring-2 focus:ring-green-100 outline-none transition-all duration-200`}
                required
              />
            </div>
            {errors.email && <p className="text-red-500 text-xs text-right mt-1">{errors.email}</p>}
          </div>

          {/* Champ Password */}
          <div className="flex flex-col">
            <div className="flex items-center justify-between relative">
              <label htmlFor="password" className="w-1/3 text-sm font-medium text-gray-800">
                Mot de passe:
              </label>
              <div className="w-2/3 relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`w-full px-3 py-2 text-sm rounded-xl border ${
                    errors.password ? 'border-red-500' : 'border-gray-300'
                  } bg-white/50 focus:bg-white focus:border-green-500 focus:ring-2 focus:ring-green-100 outline-none transition-all duration-200 pr-8`}
                  required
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
            {errors.password && <p className="text-red-500 text-xs text-right mt-1">{errors.password}</p>}
          </div>

          {/* Champ Confirm Password */}
          <div className="flex flex-col">
            <div className="flex items-center justify-between relative">
              <label htmlFor="confirmPassword" className="w-1/3 text-sm font-medium text-gray-800">
                Confirmer:
              </label>
              <div className="w-2/3 relative">
                <input
                  id="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`w-full px-3 py-2 text-sm rounded-xl border ${
                    errors.confirmPassword ? 'border-red-500' : 'border-gray-300'
                  } bg-white/50 focus:bg-white focus:border-green-500 focus:ring-2 focus:ring-green-100 outline-none transition-all duration-200 pr-8`}
                  required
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
            {errors.confirmPassword && <p className="text-red-500 text-xs text-right mt-1">{errors.confirmPassword}</p>}
          </div>

          {/* Error message */}
          {errors.submit && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 backdrop-blur-sm">
              <p className="text-red-600 text-sm text-center">{errors.submit}</p>
            </div>
          )}

          {/* Bouton d'inscription */}
          <div className="flex justify-center pt-4">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 text-sm font-bold text-white bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 rounded-xl shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105"
            >
              {isLoading ? 'Inscription...' : "S'inscrire"}
            </button>
          </div>
        </form>

        {/* Lien vers Login */}
        <div className="mt-8 pt-4 border-t border-gray-200/50">
          <p className="text-center text-sm text-gray-600">
            Vous avez déjà un compte?{' '}
            <a
              href="/login"
              className="font-semibold text-green-600 hover:text-green-700 hover:underline"
            >
              Se connecter
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}