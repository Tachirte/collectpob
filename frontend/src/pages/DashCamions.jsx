import React, { useState, useEffect } from 'react';
import { Truck, Wrench, CheckCircle, X, Plus, RefreshCw, Edit, Trash2 } from 'lucide-react';
import { axiosClient } from '../api/axios';

const DashCamions = () => {
    const [camions, setCamions] = useState([]);
    const [stats, setStats] = useState({});
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedCamion, setSelectedCamion] = useState(null);
    const [newCamion, setNewCamion] = useState({
        immatricule: '',
        modele: '',
        capacite: '',
        statut: 'en_service'
    });

    const fetchCamions = async () => {
        try {
            setLoading(true);
            const response = await axiosClient.get('/api/camions');
            
            if (response.data.success) {
                setCamions(response.data.data || []);
                setStats(response.data.stats || {});
            } else {
                useMockData();
            }

        } catch (err) {
            console.error('Erreur fetch camions:', err);
            useMockData();
        } finally {
            setLoading(false);
        }
    };

    const useMockData = () => {
        setCamions([
            { IDC: 1, immatricule: 'AB-123-CD', modele: 'Renault D Wide', capacite: 15000, statut: 'en_service' },
            { IDC: 2, immatricule: 'EF-456-GH', modele: 'Mercedes Arocs', capacite: 20000, statut: 'en_service' },
            { IDC: 3, immatricule: 'IJ-789-KL', modele: 'Volvo FE', capacite: 12000, statut: 'hors_service' },
            { IDC: 4, immatricule: 'MN-012-OP', modele: 'Iveco Eurocargo', capacite: 10000, statut: 'en_service' }
        ]);
        setStats({
            total: 4,
            en_service: 3,
            hors_service: 1
        });
    };

    // AJOUTER un camion
    const handleAddCamion = async () => {
        try {
            const response = await axiosClient.post('/api/camions', newCamion);
            if (response.data.success) {
                setShowAddModal(false);
                setNewCamion({ immatricule: '', modele: '', capacite: '', statut: 'en_service' });
                fetchCamions();
            }
        } catch (error) {
            console.error('Erreur ajout camion:', error);
            const newCamionWithId = {
                ...newCamion,
                IDC: Math.max(...camions.map(c => c.IDC), 0) + 1
            };
            setCamions([...camions, newCamionWithId]);
            setShowAddModal(false);
            setNewCamion({ immatricule: '', modele: '', capacite: '', statut: 'en_service' });
        }
    };

    // MODIFIER un camion
    const handleEditCamion = (camion) => {
        setSelectedCamion(camion);
        setShowEditModal(true);
    };

    const handleUpdateCamion = async () => {
        try {
            const response = await axiosClient.put(`/api/camions/${selectedCamion.IDC}`, selectedCamion);
            if (response.data.success) {
                setShowEditModal(false);
                setSelectedCamion(null);
                fetchCamions();
            }
        } catch (error) {
            console.error('Erreur modification camion:', error);
            setCamions(camions.map(c => 
                c.IDC === selectedCamion.IDC ? selectedCamion : c
            ));
            setShowEditModal(false);
            setSelectedCamion(null);
        }
    };

    // SUPPRIMER un camion
    const handleDeleteCamion = async (camionId) => {
        if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce camion ?')) {
            return;
        }

        try {
            const response = await axiosClient.delete(`/api/camions/${camionId}`);
            if (response.data.success) {
                fetchCamions();
            }
        } catch (error) {
            console.error('Erreur suppression camion:', error);
            setCamions(camions.filter(c => c.IDC !== camionId));
        }
    };

    useEffect(() => {
        fetchCamions();
    }, []);

    const getStatutBadge = (statut) => {
        if (statut === 'hors_service') {
            return { text: 'Hors Service', class: 'bg-red-100 text-red-800' };
        }
        return { text: 'En Service', class: 'bg-green-100 text-green-800' };
    };

    const getStatutIcon = (statut) => {
        if (statut === 'hors_service') {
            return <Wrench className="w-4 h-4 text-red-500" />;
        }
        return <CheckCircle className="w-4 h-4 text-green-500" />;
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
                    <h1 className="text-3xl font-bold text-gray-800 mb-2">Gestion de la Flotte de Camions</h1>
                    <p className="text-gray-600">Surveillance et gestion des véhicules de collecte</p>
                </div>
                <div className="flex gap-3">
                    <button 
                        onClick={fetchCamions}
                        className="flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        <RefreshCw className="w-4 h-4" />
                        Actualiser
                    </button>
                    <button 
                        onClick={() => setShowAddModal(true)}
                        className="flex items-center gap-2 bg-emerald-500 text-white px-4 py-2 rounded-lg hover:bg-emerald-600 transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                        Ajouter un Camion
                    </button>
                </div>
            </div>

            {/* Modal AJOUTER Camion */}
            {showAddModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-semibold">Ajouter un Camion</h3>
                            <button 
                                onClick={() => setShowAddModal(false)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Immatriculation
                                </label>
                                <input
                                    type="text"
                                    value={newCamion.immatricule}
                                    onChange={(e) => setNewCamion({...newCamion, immatricule: e.target.value})}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                    placeholder="AB-123-CD"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Modèle
                                </label>
                                <input
                                    type="text"
                                    value={newCamion.modele}
                                    onChange={(e) => setNewCamion({...newCamion, modele: e.target.value})}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                    placeholder="Renault D Wide"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Capacité (kg)
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    value={newCamion.capacite}
                                    onChange={(e) => setNewCamion({...newCamion, capacite: parseInt(e.target.value) || 0})}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Statut
                                </label>
                                <select
                                    value={newCamion.statut}
                                    onChange={(e) => setNewCamion({...newCamion, statut: e.target.value})}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                >
                                    <option value="en_service">En Service</option>
                                    <option value="hors_service">Hors Service</option>
                                </select>
                            </div>
                            <div className="flex gap-3 justify-end">
                                <button
                                    onClick={() => setShowAddModal(false)}
                                    className="px-4 py-2 text-gray-600 hover:text-gray-800"
                                >
                                    Annuler
                                </button>
                                <button
                                    onClick={handleAddCamion}
                                    className="px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600"
                                >
                                    Ajouter
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal MODIFIER Camion */}
            {showEditModal && selectedCamion && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-semibold">Modifier le Camion</h3>
                            <button 
                                onClick={() => setShowEditModal(false)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Immatriculation
                                </label>
                                <input
                                    type="text"
                                    value={selectedCamion.immatricule}
                                    onChange={(e) => setSelectedCamion({...selectedCamion, immatricule: e.target.value})}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Modèle
                                </label>
                                <input
                                    type="text"
                                    value={selectedCamion.modele}
                                    onChange={(e) => setSelectedCamion({...selectedCamion, modele: e.target.value})}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Capacité (kg)
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    value={selectedCamion.capacite}
                                    onChange={(e) => setSelectedCamion({...selectedCamion, capacite: parseInt(e.target.value) || 0})}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Statut
                                </label>
                                <select
                                    value={selectedCamion.statut}
                                    onChange={(e) => setSelectedCamion({...selectedCamion, statut: e.target.value})}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                >
                                    <option value="en_service">En Service</option>
                                    <option value="hors_service">Hors Service</option>
                                </select>
                            </div>
                            <div className="flex gap-3 justify-end">
                                <button
                                    onClick={() => setShowEditModal(false)}
                                    className="px-4 py-2 text-gray-600 hover:text-gray-800"
                                >
                                    Annuler
                                </button>
                                <button
                                    onClick={handleUpdateCamion}
                                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center gap-2"
                                >
                                    <Edit className="w-4 h-4" />
                                    Modifier
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Cartes de statistiques */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                        <div className="bg-blue-500 p-3 rounded-lg">
                            <Truck className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-blue-600 text-sm font-semibold">Total</span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-1">{stats.total || camions.length}</h3>
                    <p className="text-sm text-gray-600">Camions</p>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                        <div className="bg-green-500 p-3 rounded-lg">
                            <CheckCircle className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-green-600 text-sm font-semibold">{stats.en_service || camions.filter(c => c.statut === 'en_service').length}</span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-1">{stats.en_service || camions.filter(c => c.statut === 'en_service').length}</h3>
                    <p className="text-sm text-gray-600">En Service</p>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                        <div className="bg-red-500 p-3 rounded-lg">
                            <Wrench className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-red-600 text-sm font-semibold">{stats.hors_service || camions.filter(c => c.statut === 'hors_service').length}</span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-1">{stats.hors_service || camions.filter(c => c.statut === 'hors_service').length}</h3>
                    <p className="text-sm text-gray-600">Hors Service</p>
                </div>
            </div>

            {/* Tableau des camions */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h2 className="text-xl font-semibold text-gray-800">Liste des Camions</h2>
                </div>
                
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    ID
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Immatriculation
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Modèle
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Capacité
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
                            {camions.map((camion) => {
                                const statutInfo = getStatutBadge(camion.statut);
                                return (
                                    <tr key={camion.IDC} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">
                                                #{camion.IDC}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-2">
                                                <Truck className="w-4 h-4 text-gray-400" />
                                                <span className="text-sm font-mono text-gray-600">{camion.immatricule}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="text-sm text-gray-600">{camion.modele}</span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="text-sm text-gray-600">{camion.capacite} kg</span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-2">
                                                {getStatutIcon(camion.statut)}
                                                <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${statutInfo.class}`}>
                                                    {statutInfo.text}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex gap-2">
                                                <button 
                                                    onClick={() => handleEditCamion(camion)}
                                                    className="text-blue-600 hover:text-blue-900 p-1 rounded transition-colors"
                                                >
                                                    <Edit className="w-4 h-4" />
                                                </button>
                                                <button 
                                                    onClick={() => handleDeleteCamion(camion.IDC)}
                                                    className="text-red-600 hover:text-red-900 p-1 rounded transition-colors"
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

                {camions.length === 0 && !loading && (
                    <div className="text-center py-12">
                        <Truck className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-500">Aucun camion trouvé</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DashCamions;