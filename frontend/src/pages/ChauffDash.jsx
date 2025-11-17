import React, { useState } from 'react';
import { Home, MapPin, Truck, Settings, Bell, Calendar, FileText, LogOut, ChevronLeft, ChevronRight, Trash2, UserCircle, Route, Package, Clock, CheckCircle } from 'lucide-react';

const ChauffDash = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeItem, setActiveItem] = useState('dashboard');
  const userName = "M.chauffeur";

  const menuItems = [
    { icon: Home, label: 'Tableau de bord', id: 'dashboard' },
    { icon: MapPin, label: 'Itinéraire du Jour', id: 'route' },
    { icon: Trash2, label: 'Points de Collecte', id: 'collection' },
    { icon: Truck, label: 'Mon Véhicule', id: 'vehicle' },
    { icon: Bell, label: 'Notifications', id: 'notifications', badge: 2 },
    { icon: Calendar, label: 'Mon Planning', id: 'schedule' },
    { icon: FileText, label: 'Feuilles de Route', id: 'routes' },
    { icon: Settings, label: 'Paramètres', id: 'settings' },
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar Chauffeur */}
      <div className={`${isCollapsed ? 'w-20' : 'w-72'} bg-gradient-to-b from-teal-50 to-cyan-50 backdrop-blur-sm shadow-2xl transition-all duration-300 flex flex-col relative border-r border-white/50`}>
        
        {/* Header */}
        <div className="p-6 border-b border-white/30 backdrop-blur-md">
          <div className="flex items-center justify-between">
            {!isCollapsed && (
              <div className="flex items-center gap-3">
                <div className="bg-teal-500 p-2.5 rounded-xl shadow-lg">
                  <Truck className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-lg font-bold text-teal-700">EcoCollect</h1>
                  <p className="text-xs text-gray-600">Driver Panel</p>
                </div>
              </div>
            )}
            {isCollapsed && (
              <div className="bg-teal-500 p-2.5 rounded-xl shadow-lg mx-auto">
                <Truck className="w-6 h-6 text-white" />
              </div>
            )}
          </div>
        </div>

        {/* User Profile */}
        {!isCollapsed && (
          <div className="px-4 pt-4 pb-2">
            <div className="bg-white/60 backdrop-blur-md rounded-xl p-3 shadow-sm border border-white/50">
              <div className="flex items-center gap-3">
                <div className="bg-teal-500 p-2 rounded-lg">
                  <UserCircle className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-teal-700">{userName}</p>
                  <p className="text-xs text-gray-500 font-medium">Chauffeur</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto">
          <div className="space-y-1">
            {menuItems.map((item, index) => {
              const Icon = item.icon;
              const isActive = activeItem === item.id;
              
              return (
                <button 
                  key={index} 
                  onClick={() => setActiveItem(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative ${
                    isActive ? 'bg-gradient-to-r from-teal-500/20 to-cyan-500/20 border-l-4 border-teal-500 shadow-md' : 'hover:bg-teal-100/70 hover:shadow-sm'
                  }`}
                >
                  <Icon className={`w-5 h-5 transition-transform duration-200 ${isActive ? 'text-teal-700' : 'text-gray-600 group-hover:scale-110'}`} />
                  {!isCollapsed && (
                    <>
                      <span className={`flex-1 text-left text-sm font-medium ${isActive ? 'text-teal-700' : 'text-gray-700'}`}>
                        {item.label}
                      </span>
                      {item.badge && (
                        <span className="bg-teal-500 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow-sm">
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                  {isCollapsed && item.badge && (
                    <span className="absolute -top-1 -right-1 bg-teal-500 text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full shadow-md">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-white/30 backdrop-blur-md">
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-teal-100/70 transition-all duration-200 group">
            <LogOut className="w-5 h-5 text-gray-600 group-hover:text-red-500 transition-colors" />
            {!isCollapsed && (
              <span className="text-sm font-medium text-gray-700 group-hover:text-red-500 transition-colors">
                Déconnexion
              </span>
            )}
          </button>
        </div>

        {/* Toggle */}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-20 bg-teal-500 text-white p-1.5 rounded-full shadow-lg hover:scale-110 transition-transform duration-200"
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Main Content Chauffeur */}
      <div className="flex-1 overflow-auto p-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Bienvenue, {userName}</h1>
            <p className="text-gray-600">Votre itinéraire et collectes du jour</p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-teal-500 p-3 rounded-lg">
                  <Route className="w-6 h-6 text-white" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-1">28 km</h3>
              <p className="text-sm text-gray-600">Distance du Jour</p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-blue-500 p-3 rounded-lg">
                  <Package className="w-6 h-6 text-white" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-1">35</h3>
              <p className="text-sm text-gray-600">Points de Collecte</p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-green-500 p-3 rounded-lg">
                  <CheckCircle className="w-6 h-6 text-white" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-1">22</h3>
              <p className="text-sm text-gray-600">Collectés</p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-orange-500 p-3 rounded-lg">
                  <Clock className="w-6 h-6 text-white" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-1">13</h3>
              <p className="text-sm text-gray-600">Restants</p>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Itinéraire du Jour</h2>
            <p className="text-gray-600">
              Tableau de bord chauffeur avec gestion des itinéraires et points de collecte. 
              Vous pouvez naviguer entre les différentes sections à l'aide du menu latéral.
            </p>
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">
                Section active : <span className="font-semibold text-teal-600">
                  {menuItems.find(item => item.id === activeItem)?.label}
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChauffDash;