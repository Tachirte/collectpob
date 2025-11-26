import { Link, Outlet } from "react-router-dom";

export default function Layout() {
  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      {/* HEADER - STYLE ADAPTÉ À LA PALETTE VERTE */}
      <header className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-sm border-b border-gray-200/50">
        <div className="w-full flex justify-between items-center px-8 py-4">
          {/* Titre avec le style vert */}
          <h1 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
            EcoCollect
          </h1>
          
          {/* Navigation - STYLE HARMONISÉ VERT */}
          <nav className="flex gap-8">
            <Link 
              to="/" 
              className="py-2 text-gray-700 font-semibold text-lg hover:text-green-600 transition-colors whitespace-nowrap border-b-2 border-transparent hover:border-green-600"
            >
              Home
            </Link>
            <Link 
              to="/login" 
              className="py-2 text-gray-700 font-semibold text-lg hover:text-green-600 transition-colors whitespace-nowrap border-b-2 border-transparent hover:border-green-600"
            >
              Login
            </Link>
            <Link 
              to="/register" 
              className="py-2 text-gray-700 font-semibold text-lg hover:text-green-600 transition-colors whitespace-nowrap border-b-2 border-transparent hover:border-green-600"
            >
              Register
            </Link>
          </nav>
        </div>
      </header>

      {/* Contenu principal */}
      <main className="w-full">
        <Outlet />
      </main>
    </div>
  );
}