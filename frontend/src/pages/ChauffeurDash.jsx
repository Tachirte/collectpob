
import React, { useState, useEffect } from 'react';
import { Truck, MapPin, CheckCircle, AlertTriangle, Clock, UserCircle, LogOut, ChevronLeft, ChevronRight } from 'lucide-react';
import { axiosClient } from '../api/axios';

const ChauffeurDash = () => {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [activeItem, setActiveItem] = useState('tournees');
    const [tournees, setTournees] = useState([]);
    const [tourneeActive, setTourneeActive] = useState(null);
    const [poubelles, setPoubelles] = useState([]);
    const [problemes, setProblemes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showProblemModal, setShowProblemModal] = useState(false);
    const [selectedPoubelle, setSelectedPoubelle] = useState(null);
    const [problemForm, setProblemForm] = useState({
        type: 'poubelle_bloquee',
        description: ''
    });

    const userName = "M.Chauffeur";

    const menuItems = [
        { icon: Truck, label: 'Mes Tournées', id: 'tournees' },
        { icon: MapPin, label: 'Itinéraire', id: 'itineraire' },
        { icon: AlertTriangle, label: 'Problèmes Signalés', id: 'problemes', badge: problemes.filter(p => p.statut === 'en_attente').length },
    ];

    useEffect(() => {
        chargerDonnees();
    }, [activeItem]);

    const chargerDonnees = async () => {
    try {
        setLoading(true);
        
        if (activeItem === 'tournees' || activeItem === 'itineraire') {
            const response = await axiosClient.get('/api/chauffeur/tournees');
            console.log('Données tournées:', response.data);
            
            if (response.data.success) {
                setTournees(response.data.tournees || []);
                
                // MODIFICATION: Récupérer TOUTES les tournées actives (en_cours + planifiee)
                const tourneesActives = (response.data.tournees || []).filter(tournee => 
                    tournee.statut === 'en_cours' || tournee.statut === 'planifiee'
                );
                
                // Afficher la première tournée active par défaut
                setTourneeActive(tourneesActives[0] || null);
                setPoubelles(response.data.poubelles || []);
            }
        }
        
        // TOUJOURS charger les problèmes, peu importe l'onglet actif
        const problemResponse = await axiosClient.get('/api/chauffeur/problemes');
        console.log('Données problèmes:', problemResponse.data);
        
        if (problemResponse.data.success) {
            setProblemes(problemResponse.data.problemes || []);
        }
        
    } catch (error) {
        console.error('Erreur:', error);
    } finally {
        setLoading(false);
    }
};
const terminerTournee = async (tourneeId) => {
    try {
        await axiosClient.put(`/api/chauffeur/terminer-tournee/${tourneeId}`);
        
        // Mettre à jour l'état local
        setTournees(prev => prev.map(t => 
            t.IDT === tourneeId ? { ...t, statut: 'terminee' } : t
        ));
        
        // Retirer de la tournée active si c'était celle-ci
        if (tourneeActive && tourneeActive.IDT === tourneeId) {
            setTourneeActive(null);
        }
        
        alert('Tournée marquée comme terminée!');
        chargerDonnees(); // Recharger les données
    } catch (error) {
        console.error('Erreur:', error);
        alert('Erreur lors de la mise à jour de la tournée');
    }
};
const demarrerTournee = async (tourneeId) => {
    try {
        await axiosClient.put(`/api/chauffeur/demarrer-tournee/${tourneeId}`);
        
        // Mettre à jour l'état local
        setTournees(prev => prev.map(t => 
            t.IDT === tourneeId ? { ...t, statut: 'en_cours' } : t
        ));
        
        // Mettre à jour la tournée active si nécessaire
        if (tourneeActive && tourneeActive.IDT === tourneeId) {
            setTourneeActive(prev => ({ ...prev, statut: 'en_cours' }));
        }
        
        alert('Tournée démarrée avec succès!');
        chargerDonnees(); // Recharger les données
    } catch (error) {
        console.error('Erreur:', error);
        alert('Erreur lors du démarrage de la tournée');
    }
};

    const validerCollecte = async (poubelleId) => {
    try {
        const response = await axiosClient.post('/api/chauffeur/valider-collecte', {
            poubelle_id: poubelleId
        });
        
        console.log('Réponse validation:', response.data);
        
        // Mettre à jour l'état local avec la réponse du serveur
        setPoubelles(prev => prev.map(p => 
            p.IDP === poubelleId 
                ? { 
                    ...p, 
                    statut: 'ok', 
                    niveau_remplissage: 0,
                    // Inclure toutes les propriétés de la réponse si disponibles
                    ...response.data.poubelle 
                  } 
                : p
        ));
        
        // Mettre à jour aussi les tournées si nécessaire
        setTournees(prev => prev.map(tournee => {
            if (tournee.poubelles_a_collecter && tournee.poubelles_a_collecter.includes(poubelleId)) {
                // Marquer cette poubelle comme collectée dans la tournée
                return {
                    ...tournee,
                    // Vous pouvez ajouter un champ pour suivre les poubelles collectées
                    poubelles_collectees: [...(tournee.poubelles_collectees || []), poubelleId]
                };
            }
            return tournee;
        }));
        
        alert('Poubelle collectée avec succès!');
        
    } catch (error) {
        console.error('Erreur:', error);
        alert('Erreur lors de la validation');
    }
};

    const ouvrirModalProbleme = (poubelle) => {
        setSelectedPoubelle(poubelle);
        setProblemForm({ type: 'poubelle_bloquee', description: '' });
        setShowProblemModal(true);
    };

    const signalerProbleme = async () => {
    try {
        const response = await axiosClient.post('/api/chauffeur/signaler-probleme', {
            poubelle_id: selectedPoubelle.IDP,
            ...problemForm
        });

        console.log('Réponse signalement:', response.data);
        
        setShowProblemModal(false);
        alert('Problème signalé avec succès!');
        
        // FORCER le rechargement des problèmes
        if (activeItem === 'problemes') {
            await chargerDonnees(); // Recharger immédiatement
        } else {
            // Si on n'est pas dans l'onglet problèmes, on recharge quand même les données
            const problemResponse = await axiosClient.get('/api/chauffeur/problemes');
            setProblemes(problemResponse.data.problemes || []);
        }
        
    } catch (error) {
        console.error('Erreur:', error);
        alert('Erreur lors du signalement');
    }
};
    const renderContent = () => {
        switch (activeItem) {
           case 'itineraire':
    return (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Itinéraire des Tournées</h2>
            
            {(() => {
                const tourneesActives = tournees.filter(tournee => 
                    tournee.statut === 'en_cours' || tournee.statut === 'planifiee'
                );
                
                return tourneesActives.length > 0 ? (
                    <div className="space-y-6">
                        {/* Sélecteur de tournée */}
                        <div className="bg-gray-50 p-4 rounded-lg">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Sélectionner une tournée:
                            </label>
                            <select
                                value={tourneeActive?.IDT || ''}
                                onChange={(e) => {
                                    const selectedTournee = tourneesActives.find(t => t.IDT == e.target.value);
                                    setTourneeActive(selectedTournee);
                                }}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="">Choisir une tournée...</option>
                                {tourneesActives.map(tournee => (
                                    <option key={tournee.IDT} value={tournee.IDT}>
                                        Tournée #{tournee.IDT} - {new Date(tournee.date_tournee).toLocaleDateString()} ({tournee.statut})
                                    </option>
                                ))}
                            </select>
                        </div>

                        {tourneeActive && (
                            <div className="space-y-4">
                                <div className="bg-blue-50 p-4 rounded-lg">
                                    <p className="text-blue-800">
                                        <strong>Tournée #{tourneeActive.IDT}</strong> - {' '}
                                        {new Date(tourneeActive.date_tournee).toLocaleDateString()}
                                    </p>
                                    <p className="text-blue-700 mt-1">
                                        Camion: {tourneeActive.camion?.immatricule || 'N/A'} - {' '}
                                        {tourneeActive.camion?.modele || ''}
                                    </p>
                                    <p className="text-blue-700">
                                        Statut: <span className="font-semibold">{tourneeActive.statut}</span>
                                    </p>
                                </div>
                                
                                {/* Détails des poubelles à collecter */}
                                <div className="bg-green-50 p-4 rounded-lg">
                                    <h3 className="text-lg font-semibold text-green-800 mb-2">
                                        Poubelles à Collecter ({poubelles.length})
                                    </h3>
                                    {poubelles.length === 0 ? (
                                        <p className="text-green-600">Aucune poubelle à collecter</p>
                                    ) : (
                                        <div className="space-y-2">
                                            {poubelles.map(poubelle => (
                                                <div key={poubelle.IDP} className="flex justify-between items-center bg-white p-3 rounded border">
                                                    <div>
                                                        <p className="font-medium">Poubelle #{poubelle.IDP}</p>
                                                        <p className="text-sm text-gray-600">{poubelle.position}</p>
                                                        <p className="text-sm">
                                                            Niveau: <span className={`font-medium ${
                                                                poubelle.niveau_remplissage > 85 ? 'text-red-600' : 
                                                                poubelle.niveau_remplissage > 70 ? 'text-yellow-600' : 'text-green-600'
                                                            }`}>
                                                                {poubelle.niveau_remplissage}%
                                                            </span>
                                                        </p>
                                                    </div>
                                                    <span className={`px-2 py-1 rounded text-xs ${
                                                        poubelle.statut === 'pleine' ? 'bg-red-100 text-red-800' :
                                                        poubelle.statut === 'en_panne' ? 'bg-yellow-100 text-yellow-800' :
                                                        'bg-green-100 text-green-800'
                                                    }`}>
                                                        {poubelle.statut}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Carte / Itinéraire */}
                                <div className="bg-gray-50 p-4 rounded-lg">
                                    <h3 className="text-lg font-semibold text-gray-800 mb-3">Itinéraire sur la Carte</h3>
                                    <div className="h-96 bg-gray-200 rounded-lg flex flex-col items-center justify-center">
                                        <MapPin className="w-12 h-12 text-blue-500 mb-2" />
                                        <p className="text-gray-600 font-medium">Carte interactive</p>
                                        <p className="text-gray-500 text-sm mt-1">
                                            {poubelles.length} points de collecte à visiter
                                        </p>
                                        <div className="mt-4 flex gap-2">
                                            <button className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors">
                                                Démarrer la navigation
                                            </button>
                                            <button className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors">
                                                Voir l'itinéraire complet
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* Ordre de collecte */}
                                <div className="bg-purple-50 p-4 rounded-lg">
                                    <h3 className="text-lg font-semibold text-purple-800 mb-3">Ordre de Collecte Recommandé</h3>
                                    <div className="space-y-2">
                                        {poubelles.length > 0 ? (
                                            poubelles.map((poubelle, index) => (
                                                <div key={poubelle.IDP} className="flex items-center bg-white p-3 rounded border">
                                                    <div className="w-8 h-8 bg-purple-500 text-white rounded-full flex items-center justify-center font-bold mr-3">
                                                        {index + 1}
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="font-medium">Poubelle #{poubelle.IDP}</p>
                                                        <p className="text-sm text-gray-600">{poubelle.position}</p>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-sm font-medium text-purple-600">
                                                            {poubelle.niveau_remplissage}% remplie
                                                        </p>
                                                        <p className="text-xs text-gray-500">Priorité: {
                                                            poubelle.niveau_remplissage > 85 ? 'Haute' :
                                                            poubelle.niveau_remplissage > 70 ? 'Moyenne' : 'Basse'
                                                        }</p>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <p className="text-purple-600 text-center py-4">
                                                Aucune poubelle dans cette tournée
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Actions pour la tournée */}
                                <div className="bg-yellow-50 p-4 rounded-lg">
                                    <h3 className="text-lg font-semibold text-yellow-800 mb-3">Actions</h3>
                                    <div className="flex gap-3">
                                        <button
                                            onClick={() => {
                                                if (window.confirm(`Démarrer la tournée #${tourneeActive.IDT} ?`)) {
                                                    // Fonction pour démarrer la tournée
                                                    demarrerTournee(tourneeActive.IDT);
                                                }
                                            }}
                                            className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors flex items-center gap-2"
                                        >
                                            <CheckCircle size={16} />
                                            Démarrer la Tournée
                                        </button>
                                        <button
                                            onClick={() => {
                                                if (window.confirm(`Terminer la tournée #${tourneeActive.IDT} ?`)) {
                                                    terminerTournee(tourneeActive.IDT);
                                                }
                                            }}
                                            className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2"
                                        >
                                            <CheckCircle size={16} />
                                            Terminer la Tournée
                                        </button>
                                        <button
                                            onClick={() => setActiveItem('tournees')}
                                            className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors flex items-center gap-2"
                                        >
                                            <Truck size={16} />
                                            Gérer les Poubelles
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="text-center py-8">
                        <MapPin className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-500 text-lg mb-2">Aucune tournée active</p>
                        <p className="text-gray-400">
                            Vous n'avez aucune tournée en cours ou planifiée.
                        </p>
                    </div>
                );
            })()}
        </div>
    );

            case 'problemes':
                return (
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">Problèmes Signalés</h2>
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
                                                    Poubelle: {probleme.poubelle?.position || 'N/A'} | 
                                                    Signalé le: {new Date(probleme.date_signalement).toLocaleDateString()}
                                                </p>
                                            </div>
                                            <span className={`px-2 py-1 rounded text-xs font-medium ${probleme.statut === 'en_attente' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>
                                                {probleme.statut}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                );

            case 'tournees':
default:
    return (
        <div>
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800 mb-2">Bienvenue, {userName}</h1>
                <p className="text-gray-600">Gestion de vos tournées de collecte</p>
            </div>

            {/* Tournées Actives (en_cours + planifiee) */}
            {(() => {
                const tourneesActives = tournees.filter(tournee => 
                    tournee.statut === 'en_cours' || tournee.statut === 'planifiee'
                );
                
                return tourneesActives.length > 0 ? (
                    <div className="space-y-6 mb-6">
                        <h2 className="text-xl font-bold text-gray-800">Tournées à Traiter</h2>
                        
                        {tourneesActives.map(tournee => (
                            <div key={tournee.IDT} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-800">
                                            Tournée #{tournee.IDT} - {new Date(tournee.date_tournee).toLocaleDateString()}
                                        </h3>
                                        <p className="text-gray-600">
                                            Camion: {tournee.camion?.immatricule || 'N/A'} - {tournee.camion?.modele || ''}
                                        </p>
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                                        tournee.statut === 'en_cours' ? 'bg-yellow-100 text-yellow-800' : 
                                        tournee.statut === 'planifiee' ? 'bg-blue-100 text-blue-800' : 
                                        'bg-gray-100 text-gray-800'
                                    }`}>
                                        {tournee.statut}
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                                    <div className="bg-blue-50 p-4 rounded-lg">
                                        <p className="text-sm text-blue-600">Date</p>
                                        <p className="font-semibold">{new Date(tournee.date_tournee).toLocaleDateString()}</p>
                                    </div>
                                    <div className="bg-green-50 p-4 rounded-lg">
                                        <p className="text-sm text-green-600">Camion</p>
                                        <p className="font-semibold">{tournee.camion?.immatricule || 'N/A'}</p>
                                    </div>
                                    <div className="bg-yellow-50 p-4 rounded-lg">
                                        <p className="text-sm text-yellow-600">Statut</p>
                                        <p className="font-semibold">{tournee.statut}</p>
                                    </div>
                                </div>

                                {/* Boutons d'action */}
                                <div className="flex gap-3 mb-4">
                                    <button
                                        onClick={() => {
                                            setTourneeActive(tournee);
                                            setActiveItem('itineraire');
                                        }}
                                        className="bg-blue-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-600 transition-colors"
                                    >
                                        <MapPin size={16} />
                                        Voir l'itinéraire
                                    </button>
                                    <button
                                        onClick={() => {
                                            // Marquer comme terminée
                                            if (window.confirm(`Marquer la tournée #${tournee.IDT} comme terminée ?`)) {
                                                terminerTournee(tournee.IDT);
                                            }
                                        }}
                                        className="bg-green-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-green-600 transition-colors"
                                    >
                                        <CheckCircle size={16} />
                                        Terminer la tournée
                                    </button>
                                </div>

                                {/* Liste des poubelles - Afficher seulement si c'est la tournée active */}
                                {tourneeActive && tourneeActive.IDT === tournee.IDT && (
                                    <>
                                        <h3 className="text-lg font-semibold mb-3">Poubelles à Collecter</h3>
                                        {poubelles.length === 0 ? (
                                            <p className="text-gray-500">Aucune poubelle à collecter</p>
                                        ) : (
                                            <div className="space-y-3">
                                                {poubelles.map(poubelle => (
                                                    <div key={poubelle.IDP} className="flex justify-between items-center border border-gray-200 rounded-lg p-4">
                                                        <div>
                                                            <p className="font-semibold">Poubelle #{poubelle.IDP}</p>
                                                            <p className="text-sm text-gray-600">{poubelle.position}</p>
                                                            <p className="text-sm">
                                                                Niveau: <span className={`font-medium ${
                                                                    poubelle.niveau_remplissage > 85 ? 'text-red-600' : 
                                                                    poubelle.niveau_remplissage > 70 ? 'text-yellow-600' : 'text-green-600'
                                                                }`}>
                                                                    {poubelle.niveau_remplissage}%
                                                                </span>
                                                            </p>
                                                        </div>
                                                        <div className="flex gap-2">
                                                            <button
                                                                onClick={() => validerCollecte(poubelle.IDP)}
                                                                className="bg-green-500 text-white px-3 py-2 rounded-lg flex items-center gap-2 hover:bg-green-600 transition-colors"
                                                            >
                                                                <CheckCircle size={16} />
                                                                Valider
                                                            </button>
                                                            <button
                                                                onClick={() => ouvrirModalProbleme(poubelle)}
                                                                className="bg-red-500 text-white px-3 py-2 rounded-lg flex items-center gap-2 hover:bg-red-600 transition-colors"
                                                            >
                                                                <AlertTriangle size={16} />
                                                                Problème
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">Aucune Tournée Active</h2>
                        <p className="text-gray-500">Vous n'avez aucune tournée en cours ou planifiée pour le moment.</p>
                    </div>
                );
            })()}

            {/* Historique des tournées (terminées) */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <h2 className="text-xl font-bold text-gray-800 mb-4">Historique des Tournées Terminées</h2>
                {loading ? (
                    <p>Chargement...</p>
                ) : tournees.filter(t => t.statut === 'terminee').length === 0 ? (
                    <p className="text-gray-500">Aucune tournée terminée</p>
                ) : (
                    <div className="space-y-3">
                        {tournees
                            .filter(tournee => tournee.statut === 'terminee')
                            .map(tournee => (
                                <div key={tournee.IDT} className="border border-gray-200 rounded-lg p-4">
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <p className="font-semibold">Tournée #{tournee.IDT}</p>
                                            <p className="text-sm text-gray-600">
                                                {new Date(tournee.date_tournee).toLocaleDateString()} - 
                                                Camion: {tournee.camion?.immatricule || 'N/A'}
                                            </p>
                                        </div>
                                        <span className="px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                                            Terminée
                                        </span>
                                    </div>
                                </div>
                            ))
                        }
                    </div>
                )}
            </div>
        </div>
    );
        }
    };

    return (
        <div className="flex h-screen bg-gray-50">
            {/* Sidebar */}
            <div className={`${isCollapsed ? 'w-20' : 'w-72'} bg-gradient-to-b from-blue-50 to-indigo-50 backdrop-blur-sm shadow-2xl transition-all duration-300 flex flex-col relative border-r border-white/50`}>
                
                {/* Header */}
                <div className="p-6 border-b border-white/30 backdrop-blur-md">
                    <div className="flex items-center justify-between">
                        {!isCollapsed && (
                            <div className="flex items-center gap-3">
                                <div className="bg-blue-500 p-2.5 rounded-xl shadow-lg">
                                    <Truck className="w-6 h-6 text-white" />
                                </div>
                                <div>
                                    <h1 className="text-lg font-bold text-blue-700">EcoCollect</h1>
                                    <p className="text-xs text-gray-600">Chauffeur Panel</p>
                                </div>
                            </div>
                        )}
                        {isCollapsed && (
                            <div className="bg-blue-500 p-2.5 rounded-xl shadow-lg mx-auto">
                                <Truck className="w-6 h-6 text-white" />
                            </div>
                        )}
                        <button 
                            onClick={() => setIsCollapsed(!isCollapsed)}
                            className="p-1.5 rounded-lg bg-white/50 hover:bg-white/70 transition-colors"
                        >
                            {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
                        </button>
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
                                    onClick={() => setActiveItem(item.id)}
                                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative ${
                                        isActive ? 'bg-gradient-to-r from-blue-500/20 to-indigo-500/20 border-l-4 border-blue-500 shadow-md' : 'hover:bg-blue-100/70 hover:shadow-sm'
                                    }`}
                                >
                                    <Icon className={`w-5 h-5 transition-transform duration-200 ${isActive ? 'text-blue-700' : 'text-gray-600 group-hover:scale-110'}`} />
                                    {!isCollapsed && (
                                        <>
                                            <span className={`flex-1 text-left text-sm font-medium ${isActive ? 'text-blue-700' : 'text-gray-700'}`}>
                                                {item.label}
                                            </span>
                                            {item.badge > 0 && (
                                                <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow-sm">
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

                {/* User Section */}
                <div className="p-4 border-t border-white/30 backdrop-blur-md">
                    <div className="flex items-center gap-3">
                        <div className="bg-blue-500 p-2 rounded-full">
                            <UserCircle className="w-6 h-6 text-white" />
                        </div>
                        {!isCollapsed && (
                            <div className="flex-1">
                                <p className="text-sm font-medium text-gray-800">{userName}</p>
                                <p className="text-xs text-gray-600">Chauffeur</p>
                            </div>
                        )}
                        <button className="p-1.5 rounded-lg bg-white/50 hover:bg-white/70 transition-colors">
                            <LogOut className="w-4 h-4 text-gray-600" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 overflow-auto p-8">
                <div className="max-w-6xl mx-auto">
                    {renderContent()}
                </div>
            </div>

            {/* Modal Signalement Problème */}
            {showProblemModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md">
                        <h3 className="text-lg font-bold mb-4">Signaler un Problème</h3>
                        
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Type de problème
                                </label>
                                <select
                                    value={problemForm.type}
                                    onChange={(e) => setProblemForm({...problemForm, type: e.target.value})}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="poubelle_bloquee">Poubelle Bloquée</option>
                                    <option value="route_fermee">Route Fermée</option>
                                    <option value="autre">Autre Problème</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Description
                                </label>
                                <textarea
                                    value={problemForm.description}
                                    onChange={(e) => setProblemForm({...problemForm, description: e.target.value})}
                                    rows="4"
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="Décrivez le problème rencontré..."
                                />
                            </div>

                            <div className="flex gap-3 justify-end">
                                <button
                                    onClick={() => setShowProblemModal(false)}
                                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                                >
                                    Annuler
                                </button>
                                <button
                                    onClick={signalerProbleme}
                                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                                >
                                    Signaler
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ChauffeurDash;