import { Link, Outlet } from "react-router-dom";

export default function Layout() {
  return (
    <div className="min-h-screen w-full bg-white">
      {/* HEADER - STYLE ÉPURÉ SANS RECTANGLES */}
      <header className="sticky top-0 z-50 w-full bg-white border-b border-gray-200">
        <div className="w-full flex justify-between items-center px-8 py-4">
          {/* Titre en vert */}
          <h1 className="text-3xl font-bold text-green-600">
            My App
          </h1>
          
          {/* Navigation - STYLE SIMPLE SANS RECTANGLES */}
          <nav className="flex gap-8">
            <Link 
              to="/" 
              className="py-2 text-black font-semibold text-lg hover:text-green-600 transition-colors whitespace-nowrap border-b-2 border-transparent hover:border-green-600"
            >
              Home
            </Link>
            <Link 
              to="/login" 
              className="py-2 text-black font-semibold text-lg hover:text-green-600 transition-colors whitespace-nowrap border-b-2 border-transparent hover:border-green-600"
            >
              Login
            </Link>
            <Link 
              to="/register" 
              className="py-2 text-black font-semibold text-lg hover:text-green-600 transition-colors whitespace-nowrap border-b-2 border-transparent hover:border-green-600"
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