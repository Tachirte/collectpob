import React, { useState, useEffect } from 'react';
import { Wrench, Plus, RefreshCw, Edit, Trash2, X, Save, User, MapPin, AlertTriangle } from 'lucide-react';
import { axiosClient } from '../api/axios';

const DashboardInterventions = () => {
    const [interventions, setInterventions] = useState([]);
    const [stats, setStats] = useState({});
    const [formData, setFormData] = useState({
        techniciens: [],
        poubelles: []
    });
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedIntervention, setSelectedIntervention] = useState(null);
    const [newIntervention, setNewIntervention] = useState({
        email_technician: '',
        dateI: '',
        poubelles_a_fixer: [],
        description: ''
    });

    const fetchInterventions = async () => {
        try {
            setLoading(true);
            console.log('🔄 Tentative de récupération des interventions...');
            
            const response = await axiosClient.get('/api/interventions');
            console.log('✅ Réponse API interventions:', response);
            
            if (response.data.success) {
                setInterventions(response.data.data || []);
                setStats(response.data.stats || {});
            } else {
                console.log('❌ API a retourné success: false');
                useMockData();
            }

        } catch (err) {
            console.error('❌ Erreur fetch interventions:', err);
            console.error('❌ Détails erreur:', err.response?.data);
            useMockData();
        } finally {
            setLoading(false);
        }
    };

    const fetchFormData = async () => {
        try {
            console.log('🔄 Tentative de récupération des données formulaire...');
            
            const response = await axiosClient.get('/api/interventions/form-data');
            console.log('✅ Réponse API form-data:', response);
            
            if (response.data.success) {
                setFormData({
                    techniciens: response.data.techniciens || [],
                    poubelles: response.data.poubelles || []
                });
            } else {
                console.log('❌ API form-data a retourné success: false');
                useMockFormData();
            }

        } catch (err) {
            console.error('❌ Erreur fetch form-data:', err);
            console.error('❌ Détails erreur:', err.response?.data);
            useMockFormData();
        }
    };

    const useMockData = () => {
        setInterventions([
            { 
                IDI: 1, 
                email_technician: 'tech1@technician.com', 
                dateI: '2024-01-15',
                poubelles_a_fixer: [4],
                statut: 'signalee',
                description: 'Poubelle en panne complète'
            },
            { 
                IDI: 2, 
                email_technician: 'tech2@technician.com', 
                dateI: '2024-01-16',
                poubelles_a_fixer: [2],
                statut: 'en_cours',
                description: 'Capteur de niveau défectueux'
            }
        ]);
        setStats({
            total: 2,
            signalees: 1,
            en_cours: 1,
            terminees: 0
        });
    };

    const useMockFormData = () => {
        setFormData({
            techniciens: [
                { email: 'tech1@technician.com', name: 'Pierre Technicien' },
                { email: 'tech2@technician.com', name: 'Sophie Réparatrice' }
            ],
            poubelles: [
                { IDP: 4, position: 'Rue Principale', niveau_remplissage: 0 },
                { IDP: 2, position: 'Zone Industrielle Nord', niveau_remplissage: 92 }
            ]
        });
    };

    // AJOUTER une intervention
    const handleAddIntervention = async () => {
        try {
            console.log('🔄 Tentative d\'ajout intervention:', newIntervention);
            
            const response = await axiosClient.post('/api/interventions', newIntervention);
            console.log('✅ Réponse ajout:', response);
            
            if (response.data.success) {
                console.log('✅ Intervention ajoutée avec succès');
                setShowAddModal(false);
                resetForm();
                fetchInterventions();
            } else {
                console.log('❌ Erreur de l\'API:', response.data);
            }
        } catch (error) {
            console.error('❌ Erreur ajout intervention:', error);
            console.error('❌ Détails erreur:', error.response?.data);
            
            // En cas d'erreur, ajouter localement pour le test
            const newInterventionWithId = {
                ...newIntervention,
                IDI: Math.max(...interventions.map(i => i.IDI), 0) + 1,
                statut: 'signalee'
            };
            setInterventions([...interventions, newInterventionWithId]);
            setShowAddModal(false);
            resetForm();
        }
    };

    // MODIFIER une intervention
    const handleEditIntervention = (intervention) => {
        setSelectedIntervention({
            ...intervention,
            poubelles_a_fixer: Array.isArray(intervention.poubelles_a_fixer) 
                ? intervention.poubelles_a_fixer 
                : JSON.parse(intervention.poubelles_a_fixer || '[]')
        });
        setShowEditModal(true);
    };

    const handleUpdateIntervention = async () => {
        try {
            const response = await axiosClient.put(`/api/interventions/${selectedIntervention.IDI}`, selectedIntervention);
            if (response.data.success) {
                setShowEditModal(false);
                setSelectedIntervention(null);
                fetchInterventions();
            }
        } catch (error) {
            console.error('Erreur modification intervention:', error);
            setInterventions(interventions.map(i => 
                i.IDI === selectedIntervention.IDI ? selectedIntervention : i
            ));
            setShowEditModal(false);
            setSelectedIntervention(null);
        }
    };

    // SUPPRIMER une intervention
    const handleDeleteIntervention = async (interventionId) => {
        if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette intervention ?')) {
            return;
        }

        try {
            const response = await axiosClient.delete(`/api/interventions/${interventionId}`);
            if (response.data.success) {
                fetchInterventions();
            }
        } catch (error) {
            console.error('Erreur suppression intervention:', error);
            setInterventions(interventions.filter(i => i.IDI !== interventionId));
        }
    };

    // Gérer la sélection des poubelles
    const handlePoubelleSelection = (poubelleId, isChecked) => {
        if (isChecked) {
            setNewIntervention({
                ...newIntervention,
                poubelles_a_fixer: [...newIntervention.poubelles_a_fixer, poubelleId]
            });
        } else {
            setNewIntervention({
                ...newIntervention,
                poubelles_a_fixer: newIntervention.poubelles_a_fixer.filter(id => id !== poubelleId)
            });
        }
    };

    const handleEditPoubelleSelection = (poubelleId, isChecked) => {
        if (isChecked) {
            setSelectedIntervention({
                ...selectedIntervention,
                poubelles_a_fixer: [...selectedIntervention.poubelles_a_fixer, poubelleId]
            });
        } else {
            setSelectedIntervention({
                ...selectedIntervention,
                poubelles_a_fixer: selectedIntervention.poubelles_a_fixer.filter(id => id !== poubelleId)
            });
        }
    };

    const getStatutBadge = (statut) => {
        const classes = {
            'signalee': 'bg-yellow-100 text-yellow-800',
            'en_cours': 'bg-blue-100 text-blue-800',
            'terminee': 'bg-green-100 text-green-800'
        };
        const texts = {
            'signalee': 'Signalée',
            'en_cours': 'En Cours',
            'terminee': 'Terminée'
        };
        return { 
            text: texts[statut] || 'Inconnu', 
            class: classes[statut] || 'bg-gray-100 text-gray-800' 
        };
    };

    const getStatutIcon = (statut) => {
        if (statut === 'terminee') {
            return <Wrench className="w-4 h-4 text-green-500" />;
        }
        if (statut === 'en_cours') {
            return <Wrench className="w-4 h-4 text-blue-500" />;
        }
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
    };

    // Fonction pour réinitialiser le formulaire
    const resetForm = () => {
        setNewIntervention({
            email_technician: '',
            dateI: '',
            poubelles_a_fixer: [],
            description: ''
        });
    };

    useEffect(() => {
        fetchInterventions();
        fetchFormData();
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
                    <h1 className="text-3xl font-bold text-gray-800 mb-2">Gestion des Interventions</h1>
                    <p className="text-gray-600">Planification et suivi des réparations des poubelles</p>
                </div>
                <div className="flex gap-3">
                    <button 
                        onClick={() => {
                            fetchInterventions();
                            fetchFormData();
                        }}
                        className="flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        <RefreshCw className="w-4 h-4" />
                        Actualiser
                    </button>
                    <button 
                        onClick={() => {
                            setShowAddModal(true);
                            resetForm();
                        }}
                        className="flex items-center gap-2 bg-emerald-500 text-white px-4 py-2 rounded-lg hover:bg-emerald-600 transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                        Nouvelle Intervention
                    </button>
                </div>
            </div>

            {/* Cartes de statistiques */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                        <div className="bg-blue-500 p-3 rounded-lg">
                            <Wrench className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-blue-600 text-sm font-semibold">Total</span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-1">{stats.total || interventions.length}</h3>
                    <p className="text-sm text-gray-600">Interventions</p>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                        <div className="bg-yellow-500 p-3 rounded-lg">
                            <AlertTriangle className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-yellow-600 text-sm font-semibold">{stats.signalees || interventions.filter(i => i.statut === 'signalee').length}</span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-1">{stats.signalees || interventions.filter(i => i.statut === 'signalee').length}</h3>
                    <p className="text-sm text-gray-600">Signalées</p>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                        <div className="bg-blue-500 p-3 rounded-lg">
                            <Wrench className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-blue-600 text-sm font-semibold">{stats.en_cours || interventions.filter(i => i.statut === 'en_cours').length}</span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-1">{stats.en_cours || interventions.filter(i => i.statut === 'en_cours').length}</h3>
                    <p className="text-sm text-gray-600">En Cours</p>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                        <div className="bg-green-500 p-3 rounded-lg">
                            <Wrench className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-green-600 text-sm font-semibold">{stats.terminees || interventions.filter(i => i.statut === 'terminee').length}</span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-1">{stats.terminees || interventions.filter(i => i.statut === 'terminee').length}</h3>
                    <p className="text-sm text-gray-600">Terminées</p>
                </div>
            </div>

            {/* Modal AJOUTER Intervention */}
            {showAddModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-semibold">Planifier une Nouvelle Intervention</h3>
                            <button 
                                onClick={() => setShowAddModal(false)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="space-y-4">
                            {/* Technicien */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    <User className="w-4 h-4 inline mr-2" />
                                    Technicien
                                </label>
                                <select
                                    value={newIntervention.email_technician}
                                    onChange={(e) => setNewIntervention({...newIntervention, email_technician: e.target.value})}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                    required
                                >
                                    <option value="">Sélectionner un technicien</option>
                                    {formData.techniciens.map((technicien) => (
                                        <option key={technicien.email} value={technicien.email}>
                                            {technicien.name} ({technicien.email})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Date */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    <Wrench className="w-4 h-4 inline mr-2" />
                                    Date de l'intervention
                                </label>
                                <input
                                    type="date"
                                    value={newIntervention.dateI}
                                    onChange={(e) => setNewIntervention({...newIntervention, dateI: e.target.value})}
                                    min={new Date().toISOString().split('T')[0]}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                    required
                                />
                            </div>

                            {/* Description */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Description (optionnelle)
                                </label>
                                <textarea
                                    value={newIntervention.description}
                                    onChange={(e) => setNewIntervention({...newIntervention, description: e.target.value})}
                                    rows="3"
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                    placeholder="Description du problème ou des travaux à effectuer..."
                                />
                            </div>

                            {/* Poubelles à fixer */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    <MapPin className="w-4 h-4 inline mr-2" />
                                    Poubelles à réparer (sélection multiple)
                                </label>
                                <div className="max-h-48 overflow-y-auto border border-gray-300 rounded-lg p-3">
                                    {formData.poubelles.length === 0 ? (
                                        <p className="text-gray-500 text-sm text-center py-4">
                                            Aucune poubelle en panne trouvée
                                        </p>
                                    ) : (
                                        formData.poubelles.map((poubelle) => (
                                            <div key={poubelle.IDP} className="flex items-center mb-2">
                                                <input
                                                    type="checkbox"
                                                    id={`poubelle-${poubelle.IDP}`}
                                                    checked={newIntervention.poubelles_a_fixer.includes(poubelle.IDP)}
                                                    onChange={(e) => handlePoubelleSelection(poubelle.IDP, e.target.checked)}
                                                    className="mr-2 rounded border-gray-300 text-emerald-500 focus:ring-emerald-500"
                                                />
                                                <label htmlFor={`poubelle-${poubelle.IDP}`} className="text-sm text-gray-700 flex-1">
                                                    #{poubelle.IDP} - {poubelle.position} 
                                                    <span className="text-red-500 ml-2">(En panne - {poubelle.niveau_remplissage}%)</span>
                                                </label>
                                            </div>
                                        ))
                                    )}
                                </div>
                                {newIntervention.poubelles_a_fixer.length === 0 && (
                                    <p className="text-red-500 text-sm mt-1">Veuillez sélectionner au moins une poubelle</p>
                                )}
                                {newIntervention.poubelles_a_fixer.length > 0 && (
                                    <p className="text-green-500 text-sm mt-1">
                                        {newIntervention.poubelles_a_fixer.length} poubelle(s) sélectionnée(s)
                                    </p>
                                )}
                            </div>

                            <div className="flex gap-3 justify-end pt-4 border-t border-gray-200">
                                <button
                                    onClick={() => setShowAddModal(false)}
                                    className="px-4 py-2 text-gray-600 hover:text-gray-800 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    Annuler
                                </button>
                                <button
                                    onClick={handleAddIntervention}
                                    disabled={!newIntervention.email_technician || !newIntervention.dateI || newIntervention.poubelles_a_fixer.length === 0}
                                    className="px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                                >
                                    <Plus className="w-4 h-4" />
                                    Planifier l'Intervention
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Tableau des interventions */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h2 className="text-xl font-semibold text-gray-800">Liste des Interventions</h2>
                </div>
                
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    ID
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Technicien
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Date
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Poubelles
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
                            {interventions.map((intervention) => {
                                const statutInfo = getStatutBadge(intervention.statut);
                                const poubellesIds = Array.isArray(intervention.poubelles_a_fixer) 
                                    ? intervention.poubelles_a_fixer 
                                    : JSON.parse(intervention.poubelles_a_fixer || '[]');
                                
                                return (
                                    <tr key={intervention.IDI} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">
                                                #{intervention.IDI}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-600">{intervention.email_technician}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-600">
                                                {new Date(intervention.dateI).toLocaleDateString('fr-FR')}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm text-gray-600">
                                                <span className="font-medium">{poubellesIds.length}</span> poubelle(s)
                                                <div className="text-xs text-gray-500 mt-1">
                                                    IDs: {poubellesIds.join(', ')}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm text-gray-600 max-w-xs truncate">
                                                {intervention.description || 'Aucune description'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-2">
                                                {getStatutIcon(intervention.statut)}
                                                <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${statutInfo.class}`}>
                                                    {statutInfo.text}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex gap-2">
                                                <button 
                                                    onClick={() => handleEditIntervention(intervention)}
                                                    className="text-blue-600 hover:text-blue-900 p-1 rounded transition-colors"
                                                    title="Modifier"
                                                >
                                                    <Edit className="w-4 h-4" />
                                                </button>
                                                <button 
                                                    onClick={() => handleDeleteIntervention(intervention.IDI)}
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

                {interventions.length === 0 && !loading && (
                    <div className="text-center py-12">
                        <Wrench className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-500">Aucune intervention planifiée</p>
                        <button 
                            onClick={() => setShowAddModal(true)}
                            className="mt-4 px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors"
                        >
                            Planifier la première intervention
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DashboardInterventions;