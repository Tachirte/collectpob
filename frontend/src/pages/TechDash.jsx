import React, { useState } from 'react';
import { Home, MapPin, Package, Settings, Bell, Calendar, FileText, LogOut, ChevronLeft, ChevronRight, Trash2, UserCircle, Wrench, CheckCircle, Clock } from 'lucide-react';

const TechDash = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeItem, setActiveItem] = useState('dashboard');
  const userName = "M.Technician";

  const menuItems = [
    { icon: Home, label: 'Tableau de bord', id: 'dashboard' },
    { icon: Trash2, label: 'Conteneurs Assignés', id: 'containers' },
    { icon: MapPin, label: 'Carte Interactive', id: 'map' },
    { icon: Package, label: 'Maintenance', id: 'maintenance' },
    { icon: Bell, label: 'Interventions', id: 'interventions', badge: 5 },
    { icon: Calendar, label: 'Mon Planning', id: 'schedule' },
    { icon: FileText, label: 'Rapports Techniques', id: 'reports' },
    { icon: Settings, label: 'Paramètres', id: 'settings' },
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar Technician */}
      <div className={`${isCollapsed ? 'w-20' : 'w-72'} bg-gradient-to-b from-cyan-50 to-blue-50 backdrop-blur-sm shadow-2xl transition-all duration-300 flex flex-col relative border-r border-white/50`}>
        
        {/* Header */}
        <div className="p-6 border-b border-white/30 backdrop-blur-md">
          <div className="flex items-center justify-between">
            {!isCollapsed && (
              <div className="flex items-center gap-3">
                <div className="bg-cyan-500 p-2.5 rounded-xl shadow-lg">
                  <Wrench className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-lg font-bold text-cyan-700">EcoCollect</h1>
                  <p className="text-xs text-gray-600">Tech Panel</p>
                </div>
              </div>
            )}
            {isCollapsed && (
              <div className="bg-cyan-500 p-2.5 rounded-xl shadow-lg mx-auto">
                <Wrench className="w-6 h-6 text-white" />
              </div>
            )}
          </div>
        </div>

        {/* User Profile */}
        {!isCollapsed && (
          <div className="px-4 pt-4 pb-2">
            <div className="bg-white/60 backdrop-blur-md rounded-xl p-3 shadow-sm border border-white/50">
              <div className="flex items-center gap-3">
                <div className="bg-cyan-500 p-2 rounded-lg">
                  <UserCircle className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-cyan-700">{userName}</p>
                  <p className="text-xs text-gray-500 font-medium">Technicien</p>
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
                    isActive ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border-l-4 border-cyan-500 shadow-md' : 'hover:bg-cyan-100/70 hover:shadow-sm'
                  }`}
                >
                  <Icon className={`w-5 h-5 transition-transform duration-200 ${isActive ? 'text-cyan-700' : 'text-gray-600 group-hover:scale-110'}`} />
                  {!isCollapsed && (
                    <>
                      <span className={`flex-1 text-left text-sm font-medium ${isActive ? 'text-cyan-700' : 'text-gray-700'}`}>
                        {item.label}
                      </span>
                      {item.badge && (
                        <span className="bg-cyan-500 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow-sm">
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                  {isCollapsed && item.badge && (
                    <span className="absolute -top-1 -right-1 bg-cyan-500 text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full shadow-md">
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
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-cyan-100/70 transition-all duration-200 group">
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
          className="absolute -right-3 top-20 bg-cyan-500 text-white p-1.5 rounded-full shadow-lg hover:scale-110 transition-transform duration-200"
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Main Content Technician */}
      <div className="flex-1 overflow-auto p-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Bienvenue, {userName}</h1>
            <p className="text-gray-600">Gestion des interventions et maintenance</p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-cyan-500 p-3 rounded-lg">
                  <Wrench className="w-6 h-6 text-white" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-1">12</h3>
              <p className="text-sm text-gray-600">Interventions du Jour</p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-green-500 p-3 rounded-lg">
                  <CheckCircle className="w-6 h-6 text-white" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-1">8</h3>
              <p className="text-sm text-gray-600">Complétées</p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-orange-500 p-3 rounded-lg">
                  <Clock className="w-6 h-6 text-white" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-1">4</h3>
              <p className="text-sm text-gray-600">En Cours</p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-blue-500 p-3 rounded-lg">
                  <MapPin className="w-6 h-6 text-white" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-1">45</h3>
              <p className="text-sm text-gray-600">Conteneurs Assignés</p>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Prochaines Interventions</h2>
            <p className="text-gray-600">
              Tableau de bord technicien avec gestion des interventions et maintenance. 
              Vous pouvez naviguer entre les différentes sections à l'aide du menu latéral.
            </p>
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">
                Section active : <span className="font-semibold text-cyan-600">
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

export default TechDash;