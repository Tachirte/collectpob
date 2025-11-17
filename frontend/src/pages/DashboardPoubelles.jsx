import React, { useState, useEffect } from 'react';
import { Trash2, MapPin, Battery, AlertTriangle, Edit, Plus, RefreshCw } from 'lucide-react';
import { axiosClient } from '../api/axios';

const DashboardPoubelles = () => {
    const [poubelles, setPoubelles] = useState([]);
    const [stats, setStats] = useState({});
    const [loading, setLoading] = useState(true);

    const fetchPoubelles = async () => {
        try {
            setLoading(true);

            // Essayez de récupérer les données depuis l'API
            const response = await axiosClient.get('/api/poubelles');
            
            console.log('Response data:', response.data);
            
            if (response.data.success) {
                setPoubelles(response.data.data || []);
                setStats(response.data.stats || {});
            } else {
                // Si l'API retourne une erreur, utiliser les données mockées
                useMockData();
            }

        } catch (err) {
            console.error('Erreur fetch:', err);
            // En cas d'erreur, utiliser les données mockées silencieusement
            useMockData();
        } finally {
            setLoading(false);
        }
    };

    const useMockData = () => {
        // Données mockées pour tester l'interface
        setPoubelles([
            { IDP: 1, position: 'Quartier Centre-Ville', niveau_remplissage: 45, statut: 'ok' },
            { IDP: 2, position: 'Zone Industrielle Nord', niveau_remplissage: 92, statut: 'pleine' },
            { IDP: 3, position: 'Parc Municipal', niveau_remplissage: 15, statut: 'ok' },
            { IDP: 4, position: 'Rue Principale', niveau_remplissage: 0, statut: 'en_panne' }
        ]);
        setStats({
            total: 4,
            pleines: 1,
            en_panne: 1,
            ok: 2
        });
    };

    useEffect(() => {
        fetchPoubelles();
    }, []);

    const getStatutBadge = (statut, niveau) => {
        if (statut === 'en_panne') {
            return { text: 'En Panne', class: 'bg-red-100 text-red-800' };
        }
        if (niveau > 85 || statut === 'pleine') {
            return { text: 'Pleine', class: 'bg-yellow-100 text-yellow-800' };
        }
        return { text: 'OK', class: 'bg-green-100 text-green-800' };
    };

    const getNiveauColor = (niveau) => {
        if (niveau > 85) return 'bg-red-500';
        if (niveau > 60) return 'bg-yellow-500';
        return 'bg-green-500';
    };

    const getNiveauIcon = (niveau) => {
        if (niveau > 85) return <Battery className="w-4 h-4 text-red-500" />;
        if (niveau > 60) return <Battery className="w-4 h-4 text-yellow-500" />;
        return <Battery className="w-4 h-4 text-green-500" />;
    };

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
                    <h1 className="text-3xl font-bold text-gray-800 mb-2">Gestion des Poubelles</h1>
                    <p className="text-gray-600">Surveillance et gestion des conteneurs intelligents</p>
                </div>
                <div className="flex gap-3">
                    <button 
                        onClick={fetchPoubelles}
                        className="flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        <RefreshCw className="w-4 h-4" />
                        Actualiser
                    </button>
                    <button className="flex items-center gap-2 bg-emerald-500 text-white px-4 py-2 rounded-lg hover:bg-emerald-600 transition-colors">
                        <Plus className="w-4 h-4" />
                        Ajouter une Poubelle
                    </button>
                </div>
            </div>

            {/* Cartes de statistiques */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                        <div className="bg-blue-500 p-3 rounded-lg">
                            <Trash2 className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-blue-600 text-sm font-semibold">Total</span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-1">{stats.total || 0}</h3>
                    <p className="text-sm text-gray-600">Poubelles</p>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                        <div className="bg-green-500 p-3 rounded-lg">
                            <Battery className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-green-600 text-sm font-semibold">{stats.ok || 0}</span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-1">{stats.ok || 0}</h3>
                    <p className="text-sm text-gray-600">Fonctionnelles</p>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                        <div className="bg-yellow-500 p-3 rounded-lg">
                            <AlertTriangle className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-yellow-600 text-sm font-semibold">{stats.pleines || 0}</span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-1">{stats.pleines || 0}</h3>
                    <p className="text-sm text-gray-600">Poubelles Pleines</p>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                        <div className="bg-red-500 p-3 rounded-lg">
                            <AlertTriangle className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-red-600 text-sm font-semibold">{stats.en_panne || 0}</span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-1">{stats.en_panne || 0}</h3>
                    <p className="text-sm text-gray-600">En Panne</p>
                </div>
            </div>

            {/* Tableau des poubelles */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h2 className="text-xl font-semibold text-gray-800">Liste des Poubelles</h2>
                </div>
                
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    ID
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Position
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Niveau de Remplissage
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
                            {poubelles.map((poubelle) => {
                                const statutInfo = getStatutBadge(poubelle.statut, poubelle.niveau_remplissage);
                                return (
                                    <tr key={poubelle.IDP} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">
                                                #{poubelle.IDP}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-2">
                                                <MapPin className="w-4 h-4 text-gray-400" />
                                                <span className="text-sm text-gray-600">{poubelle.position}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-3">
                                                {getNiveauIcon(poubelle.niveau_remplissage)}
                                                <div className="flex-1 max-w-32">
                                                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                                                        <span>Niveau</span>
                                                        <span>{poubelle.niveau_remplissage}%</span>
                                                    </div>
                                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                                        <div 
                                                            className={`h-2 rounded-full transition-all duration-300 ${getNiveauColor(poubelle.niveau_remplissage)}`}
                                                            style={{ width: `${poubelle.niveau_remplissage}%` }}
                                                        ></div>
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${statutInfo.class}`}>
                                                {statutInfo.text}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex gap-2">
                                                <button className="text-blue-600 hover:text-blue-900 p-1 rounded transition-colors">
                                                    <Edit className="w-4 h-4" />
                                                </button>
                                                <button className="text-red-600 hover:text-red-900 p-1 rounded transition-colors">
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

                {poubelles.length === 0 && !loading && (
                    <div className="text-center py-12">
                        <Trash2 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-500">Aucune poubelle trouvée</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DashboardPoubelles;