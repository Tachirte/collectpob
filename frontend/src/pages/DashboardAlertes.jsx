import React, { useState, useEffect } from 'react';
import { Bell, AlertTriangle, Battery, Trash2, CheckCircle, X, RefreshCw, Filter } from 'lucide-react';
import { axiosClient } from '../api/axios';

const DashboardAlertes = () => {
    const [alertes, setAlertes] = useState([]);
    const [stats, setStats] = useState({});
    const [loading, setLoading] = useState(true);
    const [filtreStatut, setFiltreStatut] = useState('tous'); // tous, active, resolue
    const [filtreType, setFiltreType] = useState('tous'); // tous, pleine, en_panne

    const fetchAlertes = async () => {
        try {
            setLoading(true);
            console.log('🔄 Tentative de récupération des alertes...');
            
            const response = await axiosClient.get('/api/alertes');
            console.log('✅ Réponse API alertes:', response);
            
            if (response.data.success) {
                setAlertes(response.data.data || []);
                setStats(response.data.stats || {});
            } else {
                console.log('❌ API a retourné success: false');
                useMockData();
            }

        } catch (err) {
            console.error('❌ Erreur fetch alertes:', err);
            console.error('❌ Détails erreur:', err.response?.data);
            useMockData();
        } finally {
            setLoading(false);
        }
    };

    const useMockData = () => {
    const mockAlertes = [
        { 
            IDA: 1, 
            date_creation: '2024-01-15',
            idP: 2,
            type: 'pleine',
            statut: 'active',
            description: 'Poubelle pleine à 92%',
            created_at: '2024-01-15 10:30:00',
            poubelle: {
                IDP: 2,
                position: 'Zone Industrielle Nord',
                niveau_remplissage: 92,
                statut: 'pleine'
            }
        },
        { 
            IDA: 2, 
            date_creation: '2024-01-15',
            idP: 3,
            type: 'pleine',
            statut: 'active',
            description: 'Poubelle pleine à 95%',
            created_at: '2024-01-15 11:15:00',
            poubelle: {
                IDP: 3,
                position: 'Centre Commercial',
                niveau_remplissage: 95,
                statut: 'pleine'
            }
        },
        { 
            IDA: 3, 
            date_creation: '2024-01-14',
            idP: 4,
            type: 'en_panne',
            statut: 'active',
            description: 'Poubelle signalée en panne',
            created_at: '2024-01-14 14:20:00',
            poubelle: {
                IDP: 4,
                position: 'Rue Principale',
                niveau_remplissage: 0,
                statut: 'en_panne'
            }
        },
        { 
            IDA: 4, 
            date_creation: '2024-01-13',
            idP: 1,
            type: 'pleine',
            statut: 'resolue',
            description: 'Poubelle pleine à 88% (Résolue le 14/01/2024)',
            created_at: '2024-01-13 09:15:00',
            poubelle: {
                IDP: 1,
                position: 'Quartier Centre-Ville',
                niveau_remplissage: 45,
                statut: 'ok'
            }
        }
    ];

    setAlertes(mockAlertes);
    setStats({
        total: 4,
        actives: 3,
        resolues: 1,
        pleines: 3,
        en_panne: 1,
        pleines_actives: 2,
        en_panne_actives: 1
    });
};

    // Supprimer une alerte
    const handleDeleteAlerte = async (alerteId) => {
        if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette alerte ?')) {
            return;
        }

        try {
            const response = await axiosClient.delete(`/api/alertes/${alerteId}`);
            if (response.data.success) {
                fetchAlertes();
            }
        } catch (error) {
            console.error('Erreur suppression alerte:', error);
            setAlertes(alertes.filter(a => a.IDA !== alerteId));
        }
    };

    // Générer des alertes automatiques
    const handleGenererAlertes = async () => {
        try {
            const response = await axiosClient.post('/api/alertes/generer-automatiques');
            if (response.data.success) {
                console.log('✅ Alertes générées automatiquement');
                fetchAlertes();
            }
        } catch (error) {
            console.error('❌ Erreur génération alertes:', error);
        }
    };

    const getTypeBadge = (type) => {
        const classes = {
            'pleine': 'bg-yellow-100 text-yellow-800',
            'en_panne': 'bg-red-100 text-red-800'
        };
        const texts = {
            'pleine': 'Poubelle Pleine',
            'en_panne': 'Poubelle en Panne'
        };
        const icons = {
            'pleine': <Battery className="w-4 h-4" />,
            'en_panne': <AlertTriangle className="w-4 h-4" />
        };
        return { 
            text: texts[type] || 'Inconnu', 
            class: classes[type] || 'bg-gray-100 text-gray-800',
            icon: icons[type] || <Bell className="w-4 h-4" />
        };
    };

    const getStatutBadge = (statut) => {
        const classes = {
            'active': 'bg-red-100 text-red-800',
            'resolue': 'bg-green-100 text-green-800'
        };
        const texts = {
            'active': 'Active',
            'resolue': 'Résolue'
        };
        return { 
            text: texts[statut] || 'Inconnu', 
            class: classes[statut] || 'bg-gray-100 text-gray-800'
        };
    };

    const getNiveauColor = (niveau) => {
        if (niveau > 85) return 'bg-red-500';
        if (niveau > 60) return 'bg-yellow-500';
        return 'bg-green-500';
    };

    // Filtrer les alertes
    const alertesFiltrees = alertes.filter(alerte => {
        const matchStatut = filtreStatut === 'tous' || alerte.statut === filtreStatut;
        const matchType = filtreType === 'tous' || alerte.type === filtreType;
        return matchStatut && matchType;
    });

    useEffect(() => {
        fetchAlertes();
    }, []);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* En-tête */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800 mb-2">Gestion des Alertes</h1>
                    <p className="text-gray-600">Surveillance des poubelles pleines et en panne</p>
                </div>
                <div className="flex gap-3">
                    <button 
                        onClick={fetchAlertes}
                        className="flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        <RefreshCw className="w-4 h-4" />
                        Actualiser
                    </button>
                    <button 
                        onClick={handleGenererAlertes}
                        className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
                    >
                        <Bell className="w-4 h-4" />
                        Générer Alertes
                    </button>
                </div>
            </div>

            {/* Cartes de statistiques */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                        <div className="bg-blue-500 p-3 rounded-lg">
                            <Bell className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-blue-600 text-sm font-semibold">Total</span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-1">{stats.total || alertes.length}</h3>
                    <p className="text-sm text-gray-600">Alertes</p>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                        <div className="bg-red-500 p-3 rounded-lg">
                            <AlertTriangle className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-red-600 text-sm font-semibold">{stats.actives || alertes.filter(a => a.statut === 'active').length}</span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-1">{stats.actives || alertes.filter(a => a.statut === 'active').length}</h3>
                    <p className="text-sm text-gray-600">Alertes Actives</p>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                        <div className="bg-yellow-500 p-3 rounded-lg">
                            <Battery className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-yellow-600 text-sm font-semibold">{stats.pleines_actives || alertes.filter(a => a.type === 'pleine' && a.statut === 'active').length}</span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-1">{stats.pleines_actives || alertes.filter(a => a.type === 'pleine' && a.statut === 'active').length}</h3>
                    <p className="text-sm text-gray-600">Poubelles Pleines</p>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                        <div className="bg-red-500 p-3 rounded-lg">
                            <AlertTriangle className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-red-600 text-sm font-semibold">{stats.en_panne_actives || alertes.filter(a => a.type === 'en_panne' && a.statut === 'active').length}</span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-1">{stats.en_panne_actives || alertes.filter(a => a.type === 'en_panne' && a.statut === 'active').length}</h3>
                    <p className="text-sm text-gray-600">Poubelles en Panne</p>
                </div>
            </div>

            {/* Filtres */}
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                    <div className="flex items-center gap-2">
                        <Filter className="w-4 h-4 text-gray-500" />
                        <span className="text-sm font-medium text-gray-700">Filtres :</span>
                    </div>
                    
                    <div className="flex flex-wrap gap-4">
                        {/* Filtre par statut */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Statut</label>
                            <select
                                value={filtreStatut}
                                onChange={(e) => setFiltreStatut(e.target.value)}
                                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            >
                                <option value="tous">Tous les statuts</option>
                                <option value="active">Actives</option>
                                <option value="resolue">Résolues</option>
                            </select>
                        </div>

                        {/* Filtre par type */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                            <select
                                value={filtreType}
                                onChange={(e) => setFiltreType(e.target.value)}
                                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            >
                                <option value="tous">Tous les types</option>
                                <option value="pleine">Poubelles Pleines</option>
                                <option value="en_panne">Poubelles en Panne</option>
                            </select>
                        </div>

                        {/* Reset filtres */}
                        <div className="flex items-end">
                            <button
                                onClick={() => {
                                    setFiltreStatut('tous');
                                    setFiltreType('tous');
                                }}
                                className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                Réinitialiser
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tableau des alertes */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h2 className="text-xl font-semibold text-gray-800">
                        Liste des Alertes {alertesFiltrees.length > 0 && `(${alertesFiltrees.length})`}
                    </h2>
                </div>
                
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    ID
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Date
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Type
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Poubelle
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Niveau
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Description
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Statut
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {alertesFiltrees.map((alerte) => {
                                const typeInfo = getTypeBadge(alerte.type);
                                const statutInfo = getStatutBadge(alerte.statut);
                                
                                return (
                                    <tr key={alerte.IDA} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">
                                                #{alerte.IDA}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-600">
                                                {new Date(alerte.date_creation).toLocaleDateString('fr-FR')}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-2">
                                                {typeInfo.icon}
                                                <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${typeInfo.class}`}>
                                                    {typeInfo.text}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-600">
                                                #{alerte.idP} - {alerte.poubelle?.position}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-3">
                                                <div className="flex-1 max-w-24">
                                                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                                                        <span>Niveau</span>
                                                        <span>{alerte.poubelle?.niveau_remplissage}%</span>
                                                    </div>
                                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                                        <div 
                                                            className={`h-2 rounded-full transition-all duration-300 ${getNiveauColor(alerte.poubelle?.niveau_remplissage)}`}
                                                            style={{ width: `${alerte.poubelle?.niveau_remplissage}%` }}
                                                        ></div>
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm text-gray-600 max-w-xs">
                                                {alerte.description}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${statutInfo.class}`}>
                                                {statutInfo.text}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex gap-2">
                                                {alerte.statut === 'active' && (
                                                    <button 
                                                        onClick={() => handleResoudreAlerte(alerte.IDA)}
                                                        className="text-green-600 hover:text-green-900 p-1 rounded transition-colors"
                                                        title="Marquer comme résolue"
                                                    >
                                                        <CheckCircle className="w-4 h-4" />
                                                    </button>
                                                )}
                                                <button 
                                                    onClick={() => handleDeleteAlerte(alerte.IDA)}
                                                    className="text-red-600 hover:text-red-900 p-1 rounded transition-colors"
                                                    title="Supprimer"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {alertesFiltrees.length === 0 && !loading && (
                    <div className="text-center py-12">
                        <Bell className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-500">
                            {filtreStatut !== 'tous' || filtreType !== 'tous' 
                                ? 'Aucune alerte ne correspond aux filtres sélectionnés' 
                                : 'Aucune alerte trouvée'
                            }
                        </p>
                        {(filtreStatut !== 'tous' || filtreType !== 'tous') && (
                            <button 
                                onClick={() => {
                                    setFiltreStatut('tous');
                                    setFiltreType('tous');
                                }}
                                className="mt-4 px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors"
                            >
                                Voir toutes les alertes
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default DashboardAlertes;