import React, { useState, useEffect } from 'react';
import { Calendar, Plus, RefreshCw, Edit, Trash2, X, Save, User, Truck, MapPin } from 'lucide-react';
import { axiosClient } from '../api/axios';

const DashboardPlanning = () => {
    const [tournees, setTournees] = useState([]);
    const [formData, setFormData] = useState({
        chauffeurs: [],
        camions: [],
        poubelles: []
    });
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedTournee, setSelectedTournee] = useState(null);
    const [newTournee, setNewTournee] = useState({
        email_chauffeur: '',
        immatriculation_camion: '',
        date_tournee: '',
        poubelles_a_collecter: []
    });

    const fetchTournees = async () => {
        try {
            setLoading(true);
            console.log('🔄 Tentative de récupération des tournées...');
            
            const response = await axiosClient.get('/api/tournees');
            console.log('✅ Réponse API tournées:', response);
            
            if (response.data.success) {
                setTournees(response.data.data || []);
            } else {
                console.log('❌ API a retourné success: false');
                useMockData();
            }

        } catch (err) {
            console.error('❌ Erreur fetch tournées:', err);
            console.error('❌ Détails erreur:', err.response?.data);
            useMockData();
        } finally {
            setLoading(false);
        }
    };

    const fetchFormData = async () => {
        try {
            console.log('🔄 Tentative de récupération des données formulaire...');
            
            const response = await axiosClient.get('/api/tournees/form-data');
            console.log('✅ Réponse API form-data:', response);
            
            if (response.data.success) {
                setFormData({
                    chauffeurs: response.data.chauffeurs || [],
                    camions: response.data.camions || [],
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
        setTournees([
            { 
                IDT: 1, 
                email_chauffeur: 'chauffeur1@chauffeur.com', 
                immatriculation_camion: 'AB-123-CD', 
                date_tournee: '2024-01-15',
                poubelles_a_collecter: [1, 2],
                statut: 'planifiee'
            },
            { 
                IDT: 2, 
                email_chauffeur: 'chauffeur2@chauffeur.com', 
                immatriculation_camion: 'EF-456-GH', 
                date_tournee: '2024-01-16',
                poubelles_a_collecter: [3, 4],
                statut: 'en_cours'
            }
        ]);
    };

    const useMockFormData = () => {
        setFormData({
            chauffeurs: [
                { email: 'chauffeur1@chauffeur.com', name: 'Jean Dupont' },
                { email: 'chauffeur2@chauffeur.com', name: 'Marie Martin' }
            ],
            camions: [
                { immatricule: 'AB-123-CD', modele: 'Renault D Wide' },
                { immatricule: 'EF-456-GH', modele: 'Mercedes Arocs' }
            ],
            poubelles: [
                { IDP: 1, position: 'Quartier Centre-Ville', niveau_remplissage: 45 },
                { IDP: 2, position: 'Zone Industrielle Nord', niveau_remplissage: 92 },
                { IDP: 3, position: 'Parc Municipal', niveau_remplissage: 15 },
                { IDP: 4, position: 'Rue Principale', niveau_remplissage: 0 }
            ]
        });
    };

    // AJOUTER une tournée
    const handleAddTournee = async () => {
        try {
            console.log('🔄 Tentative d\'ajout tournée:', newTournee);
            
            const response = await axiosClient.post('/api/tournees', newTournee);
            console.log('✅ Réponse ajout:', response);
            
            if (response.data.success) {
                console.log('✅ Tournée ajoutée avec succès');
                setShowAddModal(false);
                setNewTournee({
                    email_chauffeur: '',
                    immatriculation_camion: '',
                    date_tournee: '',
                    poubelles_a_collecter: []
                });
                fetchTournees();
            } else {
                console.log('❌ Erreur de l\'API:', response.data);
            }
        } catch (error) {
            console.error('❌ Erreur ajout tournée:', error);
            console.error('❌ Détails erreur:', error.response?.data);
            
            // En cas d'erreur, ajouter localement pour le test
            const newTourneeWithId = {
                ...newTournee,
                IDT: Math.max(...tournees.map(t => t.IDT), 0) + 1,
                statut: 'planifiee'
            };
            setTournees([...tournees, newTourneeWithId]);
            setShowAddModal(false);
            setNewTournee({
                email_chauffeur: '',
                immatriculation_camion: '',
                date_tournee: '',
                poubelles_a_collecter: []
            });
        }
    };

    // MODIFIER une tournée
    const handleEditTournee = (tournee) => {
        setSelectedTournee({
            ...tournee,
            poubelles_a_collecter: Array.isArray(tournee.poubelles_a_collecter) 
                ? tournee.poubelles_a_collecter 
                : JSON.parse(tournee.poubelles_a_collecter || '[]')
        });
        setShowEditModal(true);
    };

    const handleUpdateTournee = async () => {
        try {
            const response = await axiosClient.put(`/api/tournees/${selectedTournee.IDT}`, selectedTournee);
            if (response.data.success) {
                setShowEditModal(false);
                setSelectedTournee(null);
                fetchTournees();
            }
        } catch (error) {
            console.error('Erreur modification tournée:', error);
            setTournees(tournees.map(t => 
                t.IDT === selectedTournee.IDT ? selectedTournee : t
            ));
            setShowEditModal(false);
            setSelectedTournee(null);
        }
    };

    // SUPPRIMER une tournée
    const handleDeleteTournee = async (tourneeId) => {
        if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette tournée ?')) {
            return;
        }

        try {
            const response = await axiosClient.delete(`/api/tournees/${tourneeId}`);
            if (response.data.success) {
                fetchTournees();
            }
        } catch (error) {
            console.error('Erreur suppression tournée:', error);
            setTournees(tournees.filter(t => t.IDT !== tourneeId));
        }
    };

    // Gérer la sélection des poubelles
    const handlePoubelleSelection = (poubelleId, isChecked) => {
        if (isChecked) {
            setNewTournee({
                ...newTournee,
                poubelles_a_collecter: [...newTournee.poubelles_a_collecter, poubelleId]
            });
        } else {
            setNewTournee({
                ...newTournee,
                poubelles_a_collecter: newTournee.poubelles_a_collecter.filter(id => id !== poubelleId)
            });
        }
    };

    const handleEditPoubelleSelection = (poubelleId, isChecked) => {
        if (isChecked) {
            setSelectedTournee({
                ...selectedTournee,
                poubelles_a_collecter: [...selectedTournee.poubelles_a_collecter, poubelleId]
            });
        } else {
            setSelectedTournee({
                ...selectedTournee,
                poubelles_a_collecter: selectedTournee.poubelles_a_collecter.filter(id => id !== poubelleId)
            });
        }
    };

    const getStatutBadge = (statut) => {
        const classes = {
            'planifiee': 'bg-blue-100 text-blue-800',
            'en_cours': 'bg-yellow-100 text-yellow-800',
            'terminee': 'bg-green-100 text-green-800',
            'annulee': 'bg-red-100 text-red-800'
        };
        const texts = {
            'planifiee': 'Planifiée',
            'en_cours': 'En Cours',
            'terminee': 'Terminée',
            'annulee': 'Annulée'
        };
        return { 
            text: texts[statut] || 'Inconnu', 
            class: classes[statut] || 'bg-gray-100 text-gray-800' 
        };
    };

    // Fonction pour réinitialiser le formulaire
    const resetForm = () => {
        setNewTournee({
            email_chauffeur: '',
            immatriculation_camion: '',
            date_tournee: '',
            poubelles_a_collecter: []
        });
    };

    useEffect(() => {
        fetchTournees();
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
                    <h1 className="text-3xl font-bold text-gray-800 mb-2">Planning des Tournées</h1>
                    <p className="text-gray-600">Gestion et planification des collectes de déchets</p>
                </div>
                <div className="flex gap-3">
                    <button 
                        onClick={() => {
                            fetchTournees();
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
                        Nouvelle Tournée
                    </button>
                </div>
            </div>

            {/* Modal AJOUTER Tournée */}
            {showAddModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-semibold">Planifier une Nouvelle Tournée</h3>
                            <button 
                                onClick={() => setShowAddModal(false)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="space-y-4">
                            {/* Chauffeur */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    <User className="w-4 h-4 inline mr-2" />
                                    Chauffeur
                                </label>
                                <select
                                    value={newTournee.email_chauffeur}
                                    onChange={(e) => setNewTournee({...newTournee, email_chauffeur: e.target.value})}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                    required
                                >
                                    <option value="">Sélectionner un chauffeur</option>
                                    {formData.chauffeurs.map((chauffeur) => (
                                        <option key={chauffeur.email} value={chauffeur.email}>
                                            {chauffeur.name} ({chauffeur.email})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Camion */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    <Truck className="w-4 h-4 inline mr-2" />
                                    Camion
                                </label>
                                <select
                                    value={newTournee.immatriculation_camion}
                                    onChange={(e) => setNewTournee({...newTournee, immatriculation_camion: e.target.value})}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                    required
                                >
                                    <option value="">Sélectionner un camion</option>
                                    {formData.camions.map((camion) => (
                                        <option key={camion.immatricule} value={camion.immatricule}>
                                            {camion.immatricule} - {camion.modele}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Date */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    <Calendar className="w-4 h-4 inline mr-2" />
                                    Date de la tournée
                                </label>
                                <input
                                    type="date"
                                    value={newTournee.date_tournee}
                                    onChange={(e) => setNewTournee({...newTournee, date_tournee: e.target.value})}
                                    min={new Date().toISOString().split('T')[0]}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                    required
                                />
                            </div>

                            {/* Poubelles à collecter */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    <MapPin className="w-4 h-4 inline mr-2" />
                                    Poubelles à collecter (sélection multiple)
                                </label>
                                <div className="max-h-48 overflow-y-auto border border-gray-300 rounded-lg p-3">
                                    {formData.poubelles.map((poubelle) => (
                                        <div key={poubelle.IDP} className="flex items-center mb-2">
                                            <input
                                                type="checkbox"
                                                id={`poubelle-${poubelle.IDP}`}
                                                checked={newTournee.poubelles_a_collecter.includes(poubelle.IDP)}
                                                onChange={(e) => handlePoubelleSelection(poubelle.IDP, e.target.checked)}
                                                className="mr-2 rounded border-gray-300 text-emerald-500 focus:ring-emerald-500"
                                            />
                                            <label htmlFor={`poubelle-${poubelle.IDP}`} className="text-sm text-gray-700 flex-1">
                                                #{poubelle.IDP} - {poubelle.position} ({poubelle.niveau_remplissage}%)
                                            </label>
                                        </div>
                                    ))}
                                </div>
                                {newTournee.poubelles_a_collecter.length === 0 && (
                                    <p className="text-red-500 text-sm mt-1">Veuillez sélectionner au moins une poubelle</p>
                                )}
                                {newTournee.poubelles_a_collecter.length > 0 && (
                                    <p className="text-green-500 text-sm mt-1">
                                        {newTournee.poubelles_a_collecter.length} poubelle(s) sélectionnée(s)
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
                                    onClick={handleAddTournee}
                                    disabled={!newTournee.email_chauffeur || !newTournee.immatriculation_camion || !newTournee.date_tournee || newTournee.poubelles_a_collecter.length === 0}
                                    className="px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                                >
                                    <Plus className="w-4 h-4" />
                                    Planifier la Tournée
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal MODIFIER Tournée */}
            {showEditModal && selectedTournee && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-semibold">Modifier la Tournée #{selectedTournee.IDT}</h3>
                            <button 
                                onClick={() => setShowEditModal(false)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="space-y-4">
                            {/* Chauffeur */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    <User className="w-4 h-4 inline mr-2" />
                                    Chauffeur
                                </label>
                                <select
                                    value={selectedTournee.email_chauffeur}
                                    onChange={(e) => setSelectedTournee({...selectedTournee, email_chauffeur: e.target.value})}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                >
                                    <option value="">Sélectionner un chauffeur</option>
                                    {formData.chauffeurs.map((chauffeur) => (
                                        <option key={chauffeur.email} value={chauffeur.email}>
                                            {chauffeur.name} ({chauffeur.email})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Camion */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    <Truck className="w-4 h-4 inline mr-2" />
                                    Camion
                                </label>
                                <select
                                    value={selectedTournee.immatriculation_camion}
                                    onChange={(e) => setSelectedTournee({...selectedTournee, immatriculation_camion: e.target.value})}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                >
                                    <option value="">Sélectionner un camion</option>
                                    {formData.camions.map((camion) => (
                                        <option key={camion.immatricule} value={camion.immatricule}>
                                            {camion.immatricule} - {camion.modele}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Date */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    <Calendar className="w-4 h-4 inline mr-2" />
                                    Date de la tournée
                                </label>
                                <input
                                    type="date"
                                    value={selectedTournee.date_tournee}
                                    onChange={(e) => setSelectedTournee({...selectedTournee, date_tournee: e.target.value})}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                />
                            </div>

                            {/* Statut */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Statut
                                </label>
                                <select
                                    value={selectedTournee.statut}
                                    onChange={(e) => setSelectedTournee({...selectedTournee, statut: e.target.value})}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                >
                                    <option value="planifiee">Planifiée</option>
                                    <option value="en_cours">En Cours</option>
                                    <option value="terminee">Terminée</option>
                                    <option value="annulee">Annulée</option>
                                </select>
                            </div>

                            {/* Poubelles à collecter */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    <MapPin className="w-4 h-4 inline mr-2" />
                                    Poubelles à collecter (sélection multiple)
                                </label>
                                <div className="max-h-48 overflow-y-auto border border-gray-300 rounded-lg p-3">
                                    {formData.poubelles.map((poubelle) => (
                                        <div key={poubelle.IDP} className="flex items-center mb-2">
                                            <input
                                                type="checkbox"
                                                id={`edit-poubelle-${poubelle.IDP}`}
                                                checked={selectedTournee.poubelles_a_collecter.includes(poubelle.IDP)}
                                                onChange={(e) => handleEditPoubelleSelection(poubelle.IDP, e.target.checked)}
                                                className="mr-2 rounded border-gray-300 text-emerald-500 focus:ring-emerald-500"
                                            />
                                            <label htmlFor={`edit-poubelle-${poubelle.IDP}`} className="text-sm text-gray-700 flex-1">
                                                #{poubelle.IDP} - {poubelle.position} ({poubelle.niveau_remplissage}%)
                                            </label>
                                        </div>
                                    ))}
                                </div>
                                {selectedTournee.poubelles_a_collecter.length === 0 && (
                                    <p className="text-red-500 text-sm mt-1">Veuillez sélectionner au moins une poubelle</p>
                                )}
                            </div>

                            <div className="flex gap-3 justify-end pt-4 border-t border-gray-200">
                                <button
                                    onClick={() => setShowEditModal(false)}
                                    className="px-4 py-2 text-gray-600 hover:text-gray-800 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    Annuler
                                </button>
                                <button
                                    onClick={handleUpdateTournee}
                                    disabled={!selectedTournee.email_chauffeur || !selectedTournee.immatriculation_camion || !selectedTournee.date_tournee || selectedTournee.poubelles_a_collecter.length === 0}
                                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                                >
                                    <Save className="w-4 h-4" />
                                    Modifier
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Tableau des tournées */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h2 className="text-xl font-semibold text-gray-800">Liste des Tournées</h2>
                </div>
                
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    ID
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Chauffeur
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Camion
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Date
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Poubelles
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
                            {tournees.map((tournee) => {
                                const statutInfo = getStatutBadge(tournee.statut);
                                const poubellesIds = Array.isArray(tournee.poubelles_a_collecter) 
                                    ? tournee.poubelles_a_collecter 
                                    : JSON.parse(tournee.poubelles_a_collecter || '[]');
                                
                                return (
                                    <tr key={tournee.IDT} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">
                                                #{tournee.IDT}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-600">{tournee.email_chauffeur}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-600">{tournee.immatriculation_camion}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-600">
                                                {new Date(tournee.date_tournee).toLocaleDateString('fr-FR')}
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
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${statutInfo.class}`}>
                                                {statutInfo.text}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex gap-2">
                                                <button 
                                                    onClick={() => handleEditTournee(tournee)}
                                                    className="text-blue-600 hover:text-blue-900 p-1 rounded transition-colors"
                                                    title="Modifier"
                                                >
                                                    <Edit className="w-4 h-4" />
                                                </button>
                                                <button 
                                                    onClick={() => handleDeleteTournee(tournee.IDT)}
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

                {tournees.length === 0 && !loading && (
                    <div className="text-center py-12">
                        <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-500">Aucune tournée planifiée</p>
                        <button 
                            onClick={() => setShowAddModal(true)}
                            className="mt-4 px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors"
                        >
                            Planifier la première tournée
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DashboardPlanning;