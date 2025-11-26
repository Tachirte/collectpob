<?php

namespace App\Http\Controllers;

use App\Models\Tournee;
use App\Models\User;
use App\Models\Camion;
use App\Models\Poubelle;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class TourneeController extends Controller
{
    /**
     * Récupérer toutes les tournées
     */
    public function index(): JsonResponse
    {
        try {
            $tournees = Tournee::with(['chauffeur', 'camion'])->get();
            
            return response()->json([
                'success' => true,
                'data' => $tournees,
                'count' => $tournees->count()
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des tournées',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Récupérer les données pour le formulaire
     */
    public function getFormData(): JsonResponse
    {
        try {
            // Récupérer les chauffeurs (users avec email @chauffeur.com)
            $chauffeurs = User::where('email', 'like', '%@chauffeur.com')
                            ->select('email', 'name')
                            ->get();

            // Récupérer les camions en service
            $camions = Camion::where('statut', 'en_service')
                          ->select('immatricule', 'modele')
                          ->get();

            // Récupérer les poubelles
            $poubelles = Poubelle::select('IDP', 'position', 'niveau_remplissage')
                              ->get();

            return response()->json([
                'success' => true,
                'chauffeurs' => $chauffeurs,
                'camions' => $camions,
                'poubelles' => $poubelles
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des données du formulaire',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Créer une nouvelle tournée
     */
    /**
 * Créer une nouvelle tournée
 */
public function store(Request $request): JsonResponse
{
    try {
        $request->validate([
            'email_chauffeur' => 'required|email|exists:users,email',
            'immatriculation_camion' => 'required|string|exists:camions,immatricule',
            'date_tournee' => 'required|date|after_or_equal:today',
            'poubelles_a_collecter' => 'required|array|min:1',
            'poubelles_a_collecter.*' => 'integer|exists:poubelles,IDP',
            'statut' => 'sometimes|in:planifiee,en_cours,terminee,annulee' // ← AJOUTER cette validation
        ]);

        $tournee = Tournee::create([
            'email_chauffeur' => $request->email_chauffeur,
            'immatriculation_camion' => $request->immatriculation_camion,
            'date_tournee' => $request->date_tournee,
            'poubelles_a_collecter' => $request->poubelles_a_collecter,
            'statut' => $request->statut ?? 'en_cours' // ← MODIFIER cette ligne
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Tournée créée avec succès',
            'data' => $tournee
        ], 201);

    } catch (\Illuminate\Validation\ValidationException $e) {
        return response()->json([
            'success' => false,
            'message' => 'Erreur de validation',
            'errors' => $e->errors()
        ], 422);
    } catch (\Exception $e) {
        return response()->json([
            'success' => false,
            'message' => 'Erreur lors de la création de la tournée',
            'error' => $e->getMessage()
        ], 500);
    }
}
    /**
     * Mettre à jour une tournée
     */
    public function update(Request $request, $id): JsonResponse
    {
        try {
            $tournee = Tournee::find($id);
            
            if (!$tournee) {
                return response()->json([
                    'success' => false,
                    'message' => 'Tournée non trouvée'
                ], 404);
            }

            $request->validate([
                'email_chauffeur' => 'sometimes|email|exists:users,email',
                'immatriculation_camion' => 'sometimes|string|exists:camions,immatricule',
                'date_tournee' => 'sometimes|date',
                'poubelles_a_collecter' => 'sometimes|array|min:1',
                'poubelles_a_collecter.*' => 'integer|exists:poubelles,IDP',
                'statut' => 'sometimes|in:planifiee,en_cours,terminee,annulee'
            ]);

            $tournee->update($request->all());

            return response()->json([
                'success' => true,
                'message' => 'Tournée mise à jour avec succès',
                'data' => $tournee
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour de la tournée',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Supprimer une tournée
     */
    public function destroy($id): JsonResponse
    {
        try {
            $tournee = Tournee::find($id);
            
            if (!$tournee) {
                return response()->json([
                    'success' => false,
                    'message' => 'Tournée non trouvée'
                ], 404);
            }

            $tournee->delete();

            return response()->json([
                'success' => true,
                'message' => 'Tournée supprimée avec succès'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression de la tournée',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}