import React, { useState, useEffect, useRef } from 'react';
import { Home, MapPin, Package, Settings, Bell, Calendar, FileText, LogOut, ChevronLeft, ChevronRight, Trash2, UserCircle, Wrench, CheckCircle, Clock, AlertCircle, RefreshCw, Info, Map, Calendar as CalendarIcon, Navigation, ChevronDown } from 'lucide-react';
import { axiosClient } from '../api/axios';

const TechDash = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeItem, setActiveItem] = useState('dashboard');
  const [interventions, setInterventions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [apiStatus, setApiStatus] = useState('checking');
  const [poubellesDetails, setPoubellesDetails] = useState({});
  const [loadingPoubelles, setLoadingPoubelles] = useState({});
  const [expandedIntervention, setExpandedIntervention] = useState(null);

  const userName = " M.Technician";
  const userEmail = "saad@technician.com";

  // États possibles de l'intervention
  const statuses = [
    { value: 'signalee', label: 'Signalée', colorClass: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
    { value: 'en_cours', label: 'En cours', colorClass: 'bg-blue-100 text-blue-800 border-blue-200' },
    { value: 'terminee', label: 'Terminée', colorClass: 'bg-green-100 text-green-800 border-green-200' }
  ];

  const menuItems = [
    { icon: Home, label: 'Tableau de bord', id: 'dashboard' },
  ];

  const stats = {
    total: interventions.length,
    signalees: interventions.filter(i => i.statut === 'signalee').length,
    en_cours: interventions.filter(i => i.statut === 'en_cours').length,
    terminees: interventions.filter(i => i.statut === 'terminee').length
  };

  // Test de connexion API
  const testApiConnection = async () => {
    try {
      const response = await axiosClient.get('/api/test');
      setApiStatus('connected');
      return true;
    } catch (error) {
      setApiStatus('disconnected');
      return false;
    }
  };

  // Fonction pour récupérer les détails d'une poubelle - VERSION AMÉLIORÉE
  const fetchPoubelleDetails = async (poubelleId) => {
    if (!poubelleId) {
      console.error('❌ ID de poubelle manquant');
      return null;
    }
    
    try {
      console.log(`🔄 Chargement détails poubelle #${poubelleId}`);
      setLoadingPoubelles(prev => ({ ...prev, [poubelleId]: true }));
      
      const response = await axiosClient.get(`/api/poubelles/${poubelleId}`);
      console.log(`✅ Réponse API COMPLÈTE poubelle #${poubelleId}:`, response);
      console.log(`📊 Données poubelle #${poubelleId}:`, response.data);
      
      if (response.data.success) {
        const poubelleData = response.data.data;
        console.log(`🗂️ Champs disponibles pour poubelle #${poubelleId}:`, Object.keys(poubelleData));
        setPoubellesDetails(prev => ({
          ...prev,
          [poubelleId]: poubelleData
        }));
        return poubelleData;
      } else {
        throw new Error(response.data.message || 'Erreur API');
      }
    } catch (error) {
      console.error(`❌ Erreur chargement poubelle ${poubelleId}:`, error);
      
      let errorMessage = 'Erreur chargement';
      if (error.response) {
        errorMessage = `Erreur ${error.response.status}: ${error.response.data?.message || 'API error'}`;
      } else if (error.request) {
        errorMessage = 'Serveur inaccessible';
      } else {
        errorMessage = error.message;
      }
      
      setPoubellesDetails(prev => ({
        ...prev,
        [poubelleId]: { 
          error: errorMessage,
          IDP: poubelleId // Garder l'ID pour référence
        }
      }));
      return null;
    } finally {
      setLoadingPoubelles(prev => ({ ...prev, [poubelleId]: false }));
    }
  };

  // Fonction pour récupérer tous les détails des poubelles d'une intervention
  const fetchAllPoubellesDetails = async (intervention) => {
    if (!intervention.poubelles_a_fixer?.length) {
      console.log('Aucune poubelle à charger pour cette intervention');
      return;
    }
    
    console.log(`📦 Chargement des ${intervention.poubelles_a_fixer.length} poubelles pour intervention #${intervention.IDI}`);
    const poubelleIds = intervention.poubelles_a_fixer;
    
    // Charger en parallèle pour meilleures performances
    const promises = poubelleIds.map(poubelleId => {
      // Ne recharger que si pas déjà chargé ou en erreur
      if (!poubellesDetails[poubelleId] && !loadingPoubelles[poubelleId]) {
        return fetchPoubelleDetails(poubelleId);
      }
      return Promise.resolve();
    });
    
    await Promise.all(promises);
  };

  // FONCTION SIMPLIFIÉE pour récupérer les interventions
  const fetchInterventions = async () => {
    try {
      setLoading(true);
      setError(null);

      const apiConnected = await testApiConnection();
      if (!apiConnected) {
        throw new Error('Impossible de se connecter à l\'API Laravel');
      }

      // Essai 1: Route par email spécifique
      try {
        const response = await axiosClient.get(`/api/interventions/technician/${userEmail}`);
        
        if (response.data.success) {
          const interventionsData = response.data.data || [];
          console.log('✅ Interventions chargées:', interventionsData);
          setInterventions(interventionsData);
          return;
        }
      } catch (error1) {
        console.warn('Route technician failed:', error1.message);
        
        // Essai 2: Route my-interventions
        try {
          const response = await axiosClient.get(`/api/my-interventions?email=${userEmail}`);
          
          if (response.data.success) {
            const interventionsData = response.data.data || [];
            setInterventions(interventionsData);
            return;
          }
        } catch (error2) {
          throw new Error(`Tous les endpoints ont échoué: ${error2.message}`);
        }
      }

    } catch (error) {
      console.error('Erreur:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Erreur inconnue';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // FONCTION DE MISE À JOUR DU STATUT
  const updateInterventionStatus = async (interventionId, newStatus) => {
    console.log(`🔄 Début mise à jour: intervention #${interventionId} -> ${newStatus}`);
    
    try {
      // 1. Mise à jour IMMÉDIATE dans le state local
      setInterventions(prev => prev.map(intervention => 
        intervention.IDI === interventionId 
          ? { ...intervention, statut: newStatus }
          : intervention
      ));

      // 2. Appel API vers Laravel
      const response = await axiosClient.put(`/api/interventions/${interventionId}/status`, {
        statut: newStatus
      });
      
      console.log('✅ Réponse API:', response.data);
      
      if (response.data.success) {
        console.log(`✅ Statut mis à jour avec succès dans la BD`);
        return true;
      } else {
        console.error('❌ Erreur API:', response.data.message);
        setError(`Erreur: ${response.data.message}`);
        
        // Recharger les données pour récupérer l'état réel
        fetchInterventions();
        return false;
      }
    } catch (error) {
      console.error('❌ Erreur complète:', error);
      
      // Log détaillé de l'erreur
      if (error.response) {
        console.error('❌ Données erreur:', error.response.data);
        console.error('❌ Status erreur:', error.response.status);
        setError(`Erreur ${error.response.status}: ${error.response.data.message || 'Erreur API'}`);
      } else if (error.request) {
        console.error('❌ Pas de réponse API');
        setError('Impossible de contacter le serveur');
      } else {
        console.error('❌ Erreur inconnue');
        setError('Erreur inconnue: ' + error.message);
      }
      
      // Recharger les données
      fetchInterventions();
      return false;
    }
  };

  useEffect(() => {
    fetchInterventions();
  }, []);

  // Fonction pour formater la date
  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  // Toggle l'expansion d'une intervention
  const toggleInterventionExpansion = async (interventionId) => {
    const intervention = interventions.find(i => i.IDI === interventionId);
    
    if (expandedIntervention === interventionId) {
      // Fermer
      setExpandedIntervention(null);
    } else {
      // Ouvrir et charger les détails des poubelles
      setExpandedIntervention(interventionId);
      if (intervention) {
        await fetchAllPoubellesDetails(intervention);
      }
    }
  };

  // COMPOSANT StatusButton
  const StatusButton = ({ intervention }) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    // Trouver le statut actuel
    const currentStatus = statuses.find(status => status.value === intervention.statut) || statuses[0];

    const handleStatusChange = async (newStatus) => {
      console.log(`📝 Changement demandé: ${intervention.statut} -> ${newStatus}`);
      
      // Fermer le dropdown immédiatement
      setIsOpen(false);
      
      // Mettre à jour le statut
      await updateInterventionStatus(intervention.IDI, newStatus);
    };

    // Fermer le dropdown quand on clique en dehors
    useEffect(() => {
      const handleClickOutside = (event) => {
        if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
          setIsOpen(false);
        }
      };

      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }, []);

    return (
      <div className="relative" ref={dropdownRef}>
        {/* Bouton du statut actuel */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`flex items-center gap-2 px-4 py-2 rounded-full border-2 font-medium transition-all duration-200 min-w-[120px] justify-center ${
            currentStatus.colorClass
          } ${isOpen ? 'ring-2 ring-cyan-200 border-cyan-300' : 'border-transparent'}`}
        >
          <span className="text-sm font-semibold">{currentStatus.label}</span>
          <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </button>

        {/* Menu déroulant */}
        {isOpen && (
          <div className="absolute top-full left-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-50 min-w-[140px] overflow-hidden">
            {statuses
              .filter(status => status.value !== intervention.statut)
              .map((status) => (
                <button
                  key={status.value}
                  onClick={() => handleStatusChange(status.value)}
                  className={`w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors duration-200 border-b border-gray-100 last:border-b-0 ${status.colorClass}`}
                >
                  <span className="text-sm font-medium">{status.label}</span>
                </button>
              ))
            }
          </div>
        )}
      </div>
    );
  };

  // COMPOSANT pour afficher les détails d'une poubelle
  const PoubelleDetails = ({ poubelleId }) => {
    const poubelleDetail = poubellesDetails[poubelleId];
    const isLoading = loadingPoubelles[poubelleId];

    if (isLoading) {
      return (
        <div className="bg-white p-3 rounded border animate-pulse">
          <div className="flex items-center gap-2 mb-2">
            <div className="h-4 bg-gray-200 rounded w-20"></div>
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-cyan-500"></div>
          </div>
          <div className="space-y-2">
            <div className="h-3 bg-gray-200 rounded w-3/4"></div>
            <div className="h-3 bg-gray-200 rounded w-1/2"></div>
          </div>
        </div>
      );
    }

    if (!poubelleDetail) {
      return (
        <div className="bg-white p-3 rounded border">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="font-medium text-gray-800">Poubelle #{poubelleId}</span>
              </div>
              <button
                onClick={() => fetchPoubelleDetails(poubelleId)}
                className="text-cyan-600 hover:text-cyan-700 text-sm font-medium underline"
              >
                Charger les détails
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (poubelleDetail.error) {
      return (
        <div className="bg-white p-3 rounded border border-red-200">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="font-medium text-gray-800">Poubelle #{poubelleId}</span>
                <AlertCircle className="w-4 h-4 text-red-500" />
              </div>
              <p className="text-red-500 text-sm mb-2">{poubelleDetail.error}</p>
              <button
                onClick={() => fetchPoubelleDetails(poubelleId)}
                className="text-cyan-600 hover:text-cyan-700 text-sm font-medium underline"
              >
                Réessayer
              </button>
            </div>
          </div>
        </div>
      );
    }

    // Données de la poubelle chargées avec succès - CHAMPS CORRIGÉS
    return (
      <div className="bg-white p-3 rounded border">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="font-medium text-gray-800">
                Poubelle #{poubelleDetail.IDP || poubelleId}
              </span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600">
              <div>
                <strong>Position:</strong> {poubelleDetail.position || 'Non spécifié'}
              </div>
              <div>
                <strong>Niveau de remplissage:</strong> 
                <span className="ml-1">
                  {poubelleDetail.niveau_remplissage !== undefined ? `${poubelleDetail.niveau_remplissage}%` : 'Non spécifié'}
                </span>
              </div>
              <div>
                <strong>Statut:</strong> 
                <span className={`ml-1 px-2 py-1 rounded-full text-xs ${
                  poubelleDetail.statut === 'en_panne' ? 'bg-red-100 text-red-800' :
                  poubelleDetail.statut === 'pleine' ? 'bg-orange-100 text-orange-800' :
                  poubelleDetail.statut === 'ok' ? 'bg-green-100 text-green-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {poubelleDetail.statut || 'Non spécifié'}
                </span>
              </div>
              <div>
                <strong>Type:</strong> 
                <span className={`ml-1 px-2 py-1 rounded-full text-xs ${
                  poubelleDetail.type === 'recyclage' ? 'bg-blue-100 text-blue-800' :
                  poubelleDetail.type === 'organique' ? 'bg-green-100 text-green-800' :
                  poubelleDetail.type === 'general' ? 'bg-gray-100 text-gray-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {poubelleDetail.type || 'Général'}
                </span>
              </div>
              
              {/* Barre de progression pour le niveau de remplissage */}
              {poubelleDetail.niveau_remplissage !== undefined && (
                <div className="md:col-span-2">
                  <div className="flex items-center justify-between mb-1">
                    <strong>Remplissage:</strong>
                    <span className="text-xs text-gray-500">{poubelleDetail.niveau_remplissage}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        poubelleDetail.niveau_remplissage > 85 ? 'bg-red-500' :
                        poubelleDetail.niveau_remplissage > 60 ? 'bg-orange-500' :
                        'bg-green-500'
                      }`}
                      style={{ width: `${poubelleDetail.niveau_remplissage}%` }}
                    ></div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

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
                  <p className="text-xs text-gray-400 truncate">{userEmail}</p>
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
                      {item.badge > 0 && (
                        <span className="bg-cyan-500 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow-sm">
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
          {/* En-tête avec statut API */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Bienvenue, {userName}</h1>
            <p className="text-gray-600">Gestion des interventions et maintenance</p>
            
           
          </div>

          {/* Message d'erreur */}
          {error && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <div className="flex items-center">
                <AlertCircle className="w-5 h-5 text-yellow-600 mr-2" />
                <span className="text-yellow-800 font-medium">Attention</span>
                <button 
                  onClick={() => setError(null)}
                  className="ml-auto text-yellow-600 hover:text-yellow-800"
                >
                  ×
                </button>
              </div>
              <p className="text-yellow-700 text-sm mt-1">{error}</p>
            </div>
          )}

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-cyan-500 p-3 rounded-lg">
                  <Wrench className="w-6 h-6 text-white" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-1">{stats.total}</h3>
              <p className="text-sm text-gray-600">Interventions Total</p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-green-500 p-3 rounded-lg">
                  <CheckCircle className="w-6 h-6 text-white" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-1">{stats.terminees}</h3>
              <p className="text-sm text-gray-600">Complétées</p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-orange-500 p-3 rounded-lg">
                  <Clock className="w-6 h-6 text-white" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-1">{stats.en_cours}</h3>
              <p className="text-sm text-gray-600">En Cours</p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-yellow-500 p-3 rounded-lg">
                  <AlertCircle className="w-6 h-6 text-white" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-1">{stats.signalees}</h3>
              <p className="text-sm text-gray-600">Signalées</p>
            </div>
          </div>

          {/* Interventions List */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-800">Mes Interventions</h2>
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-600">
                  Technicien: <strong>{userEmail}</strong>
                </span>
                <button 
                  onClick={fetchInterventions}
                  disabled={loading}
                  className="bg-cyan-500 text-white px-4 py-2 rounded-lg hover:bg-cyan-600 transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                  Actualiser
                </button>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500 mx-auto"></div>
                <p className="text-gray-600 mt-4">Chargement des interventions...</p>
              </div>
            ) : interventions.length === 0 ? (
              <div className="text-center py-8">
                <Wrench className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">Aucune intervention assignée</p>
              </div>
            ) : (
              <div className="space-y-6">
                {interventions.map((intervention) => {
                  const isExpanded = expandedIntervention === intervention.IDI;
                  
                  return (
                    <div key={intervention.IDI}>
                      {/* Carte d'intervention principale */}
                      <div className="border rounded-xl p-6 hover:shadow-md transition-all duration-200 bg-white">
                        {/* En-tête de l'intervention */}
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="text-lg font-bold text-gray-800">
                                Intervention #{intervention.IDI}
                              </h3>
                              {/* Bouton de statut cliquable */}
                              <StatusButton intervention={intervention} />
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-gray-600">
                              <div className="flex items-center gap-2">
                                <CalendarIcon className="w-4 h-4 text-cyan-600" />
                                <span><strong>Date prévue:</strong> {formatDate(intervention.dateI)}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Package className="w-4 h-4 text-cyan-600" />
                                <span><strong>Poubelles:</strong> {intervention.poubelles_a_fixer?.length || 0}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Clock className="w-4 h-4 text-cyan-600" />
                                <span><strong>Créée le:</strong> {formatDate(intervention.created_at)}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <UserCircle className="w-4 h-4 text-cyan-600" />
                                <span><strong>Assignée à:</strong> {intervention.technicien?.name || userName}</span>
                              </div>
                            </div>
                          </div>
                          
                          <button
                            onClick={() => toggleInterventionExpansion(intervention.IDI)}
                            className="ml-4 p-2 text-gray-500 hover:text-cyan-600 transition-colors"
                          >
                            <ChevronRight className={`w-5 h-5 transform transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                          </button>
                        </div>

                        {/* Description */}
                        {intervention.description && (
                          <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                            <p className="text-gray-700 text-sm">
                              <strong>Description:</strong> {intervention.description}
                            </p>
                          </div>
                        )}

                        {/* Section détails des poubelles (affichée quand expandée) */}
                        {isExpanded && (
                          <div className="mt-4 p-4 bg-gray-50 rounded-lg border">
                            <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                              <Package className="w-4 h-4" />
                              Détails des poubelles à réparer ({intervention.poubelles_a_fixer?.length || 0})
                            </h4>
                            
                            {!intervention.poubelles_a_fixer?.length ? (
                              <p className="text-gray-500 text-sm">Aucune poubelle assignée</p>
                            ) : (
                              <div className="grid gap-3">
                                {intervention.poubelles_a_fixer.map((poubelleId) => (
                                  <PoubelleDetails 
                                    key={poubelleId} 
                                    poubelleId={poubelleId} 
                                  />
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TechDash;