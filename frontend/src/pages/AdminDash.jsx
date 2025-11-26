import React, { useState, useEffect } from 'react';
import { Home, Users, Truck, MapPin, BarChart3, Settings, Bell, Calendar, FileText, LogOut, ChevronLeft, ChevronRight, Trash2, UserCircle, AlertTriangle } from 'lucide-react';
import DashboardPoubelles from './DashboardPoubelles'; // Vérifiez ce chemin
import DashCamions from './DashCamions';
import DashboardPlanning from './DashboardPlanning';
import DashboardInterventions from './DashboardInterventions';
import DashboardAlertes from './DashboardAlertes';
import { axiosClient } from '../api/axios';

const AdminDash = () => {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [activeItem, setActiveItem] = useState('dashboard');
    const userName = "M.Admin";
    const [problemes, setProblemes] = useState([]);
    useEffect(() => {
    if (activeItem === 'problemes') {
        chargerProblemes();
    }
}, [activeItem]);

const chargerProblemes = async () => {
    try {
        const response = await axiosClient.get('/api/admin/problemes');
        setProblemes(response.data.problemes || []);
    } catch (error) {
        console.error('Erreur:', error);
    }
};
const resoudreProbleme = async (problemeId) => {
    console.log('Bouton résoudre cliqué pour problème:', problemeId);
    
    try {
        console.log('Envoi requête à:', `/api/admin/problemes/${problemeId}/resoudre`);
        
        const response = await axiosClient.put(`/api/admin/problemes/${problemeId}/resoudre`);
        
        console.log('Réponse serveur:', response.data);
        
        if (response.data.success) {
            alert('Problème marqué comme résolu!');
            chargerProblemes(); // Recharger la liste
        } else {
            alert('Erreur: ' + (response.data.message || 'Erreur inconnue'));
        }
    } catch (error) {
        console.error('Erreur complète:', error);
        console.error('Détails erreur:', error.response?.data);
        alert('Erreur lors de la résolution du problème: ' + (error.response?.data?.message || error.message));
    }
};

    const menuItems = [
        { icon: Home, label: 'Tableau de bord', id: 'dashboard' },
        { icon: Trash2, label: 'Gérer Poubelles', id: 'poubelles' }, // ✅ Cet item doit être présent
        { icon: Truck, label: 'Gérer Véhicules', id: 'vehicles' },
        { icon: Calendar, label: 'Tournée', id: 'schedule' },
         { icon: MapPin, label: 'intervention ', id: 'zones' },
        { icon: Bell, label: 'Alertes', id: 'alerts' },
        { icon: AlertTriangle, label: 'Problèmes Signalés', id: 'problemes', badge: problemes.filter(p => p.statut === 'en_attente').length },

    ];

    const renderContent = () => {
        switch (activeItem) {
            case 'poubelles':
                return <DashboardPoubelles />;
                  case 'vehicles': 
                return <DashCamions/>;
                 case 'schedule': 
                return <DashboardPlanning/>;
                case 'zones': 
                return <DashboardInterventions/>;
                 case 'alerts': 
                return <DashboardAlertes/>;
            case 'dashboard':
            default:
                return (
                    <div>
                        <div className="mb-8">
                            <h1 className="text-3xl font-bold text-gray-800 mb-2">Bienvenue, {userName}</h1>
                            <p className="text-gray-600">Vue d'ensemble de la plateforme de collecte intelligente</p>
                        </div>
                        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                            <h2 className="text-xl font-bold text-gray-800 mb-4">Activités Récentes</h2>
                            <p className="text-gray-600">
                                Tableau de bord administrateur avec gestion complète du système. 
                            </p>
                            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                                <p className="text-sm text-gray-600">
                                    Section active : <span className="font-semibold text-emerald-600">
                                        {menuItems.find(item => item.id === activeItem)?.label}
                                    </span>
                                </p>
                            </div>
                        </div>
                    </div>
                );
                case 'problemes':
    return (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Problèmes Signalés par les Chauffeurs</h2>
            {problemes.length === 0 ? (
                <p className="text-gray-500">Aucun problème signalé</p>
            ) : (
                <div className="space-y-4">
                    {problemes.map(probleme => (
                        <div key={probleme.IDPbm} className="border border-gray-200 rounded-lg p-4">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="font-semibold">
                                        {probleme.type === 'poubelle_bloquee' && '🚫 Poubelle Bloquée'}
                                        {probleme.type === 'route_fermee' && '🛣️ Route Fermée'}
                                        {probleme.type === 'autre' && '⚠️ Autre Problème'}
                                    </p>
                                    <p className="text-sm text-gray-600 mt-1">{probleme.description}</p>
                                    <p className="text-xs text-gray-500 mt-2">
                                        Chauffeur: {probleme.email_chauffeur} | 
                                        Poubelle: {probleme.poubelle?.position || `#${probleme.IDP}`} | 
                                        Signalé le: {new Date(probleme.date_signalement).toLocaleDateString()}
                                    </p>
                                </div>
                                <div className="flex gap-2">
                                    <span className={`px-2 py-1 rounded text-xs font-medium ${probleme.statut === 'en_attente' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>
                                        {probleme.statut}
                                    </span>
                                    <button 
                                        onClick={() => resoudreProbleme(probleme.IDPbm)}
                                        className="bg-green-500 text-white px-3 py-1 rounded text-xs hover:bg-green-600"
                                    >
                                        Résoudre
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
        }
        
    };
    

    return (
        <div className="flex h-screen bg-gray-50">
            {/* Sidebar */}
            <div className={`${isCollapsed ? 'w-20' : 'w-72'} bg-gradient-to-b from-emerald-50 to-teal-50 backdrop-blur-sm shadow-2xl transition-all duration-300 flex flex-col relative border-r border-white/50`}>
                
                {/* Header */}
                <div className="p-6 border-b border-white/30 backdrop-blur-md">
                    <div className="flex items-center justify-between">
                        {!isCollapsed && (
                            <div className="flex items-center gap-3">
                                <div className="bg-emerald-500 p-2.5 rounded-xl shadow-lg">
                                    <Trash2 className="w-6 h-6 text-white" />
                                </div>
                                <div>
                                    <h1 className="text-lg font-bold text-emerald-700">EcoCollect</h1>
                                    <p className="text-xs text-gray-600">Admin Panel</p>
                                </div>
                            </div>
                        )}
                        {isCollapsed && (
                            <div className="bg-emerald-500 p-2.5 rounded-xl shadow-lg mx-auto">
                                <Trash2 className="w-6 h-6 text-white" />
                            </div>
                        )}
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 px-3 py-4 overflow-y-auto">
                    <div className="space-y-1">
                        {menuItems.map((item, index) => {
                            const Icon = item.icon;
                            const isActive = activeItem === item.id;
                            
                            return (
                                <button 
                                    key={index} 
                                    onClick={() => setActiveItem(item.id)} // ✅ Ceci change la section active
                                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative ${
                                        isActive ? 'bg-gradient-to-r from-emerald-500/20 to-teal-500/20 border-l-4 border-emerald-500 shadow-md' : 'hover:bg-emerald-100/70 hover:shadow-sm'
                                    }`}
                                >
                                    <Icon className={`w-5 h-5 transition-transform duration-200 ${isActive ? 'text-emerald-700' : 'text-gray-600 group-hover:scale-110'}`} />
                                    {!isCollapsed && (
                                        <>
                                            <span className={`flex-1 text-left text-sm font-medium ${isActive ? 'text-emerald-700' : 'text-gray-700'}`}>
                                                {item.label}
                                            </span>
                                            {item.badge && (
                                                <span className="bg-emerald-500 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow-sm">
                                                    {item.badge}
                                                </span>
                                            )}
                                        </>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </nav>

                {/* Le reste de votre sidebar */}
            </div>

            {/* Main Content */}
            <div className="flex-1 overflow-auto p-8">
                <div className="max-w-7xl mx-auto">
                    {renderContent()} {/* ✅ Ceci affiche le contenu selon la section active */}
                </div>
            </div>
        </div>
        
    );
};


export default AdminDash;