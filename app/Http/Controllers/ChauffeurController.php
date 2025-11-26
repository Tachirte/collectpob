<?php

namespace App\Http\Controllers;

use App\Models\Tournee;
use App\Models\Probleme;
use App\Models\Poubelle;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class ChauffeurController extends Controller
{
    /**
     * Récupérer TOUTES les tournées depuis la base de données
     */
    public function getTournees(Request $request): JsonResponse
    {
        try {
            // Récupérer TOUTES les tournées sans filtre
            $tournees = Tournee::with(['camion']) // Charge la relation camion
                ->orderBy('date_tournee', 'desc')
                ->get();

            // Trouver la tournée active (première tournée avec statut 'en_cours')
            $tourneeActive = $tournees->where('statut', 'en_cours')->first();

            // Récupérer les poubelles de la tournée active
            $poubelles = [];
            if ($tourneeActive && !empty($tourneeActive->poubelles_a_collecter)) {
                $poubelles = Poubelle::whereIn('IDP', $tourneeActive->poubelles_a_collecter)->get();
            }

            return response()->json([
                'success' => true,
                'tournees' => $tournees,
                'tournee_active' => $tourneeActive,
                'poubelles' => $poubelles,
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
     * Récupérer TOUS les problèmes depuis la base de données
     */
    public function getProblemes(Request $request): JsonResponse
    {
        try {
            $problemes = Probleme::with('poubelle') // Charge la relation poubelle
                ->orderBy('created_at', 'desc')
                ->get();

            return response()->json([
                'success' => true,
                'problemes' => $problemes,
                'count' => $problemes->count()
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des problèmes',
                'error' => $e->getMessage()
            ], 500);
        }
    }
    public function terminerTournee($id): JsonResponse
    {
        try {
            $tournee = Tournee::find($id);
            
            if (!$tournee) {
                return response()->json([
                    'success' => false,
                    'message' => 'Tournée non trouvée'
                ], 404);
            }

            $tournee->update([
                'statut' => 'terminee',
                'date_fin' => now()
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Tournée terminée avec succès',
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
     public function demarrerTournee($id): JsonResponse
    {
        try {
            $tournee = Tournee::find($id);
            
            if (!$tournee) {
                return response()->json([
                    'success' => false,
                    'message' => 'Tournée non trouvée'
                ], 404);
            }

            $tournee->update([
                'statut' => 'en_cours',
                'date_debut' => now()
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Tournée démarrée avec succès',
                'data' => $tournee
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors du démarrage de la tournée',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Valider la collecte d'une poubelle
     */
    public function validerCollecte(Request $request): JsonResponse
    {
        try {
            $request->validate([
                'poubelle_id' => 'required|exists:poubelles,IDP'
            ]);

            $poubelle = Poubelle::find($request->poubelle_id);
            $poubelle->niveau_remplissage = 0;
            $poubelle->statut = 'ok';
            $poubelle->save();

            return response()->json([
                'success' => true,
                'message' => 'Poubelle collectée avec succès',
                'poubelle' => $poubelle
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la validation de la collecte',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Signaler un problème
     */
    public function signalerProbleme(Request $request): JsonResponse
{
    try {
        \Log::info('Signalement problème reçu:', $request->all());
        
        $request->validate([
            'poubelle_id' => 'required|exists:poubelles,IDP',
            'type' => 'required|in:poubelle_bloquee,route_fermee,autre',
            'description' => 'required|string|max:500'
        ]);

        \Log::info('Validation passée');

        $probleme = Probleme::create([
            'email_chauffeur' => 'hassan@chauffeur.com', // Email fixe pour test
            'IDP' => $request->poubelle_id,
            'type' => $request->type,
            'description' => $request->description,
            'statut' => 'en_attente',
            'date_signalement' => now()
        ]);

        \Log::info('Problème créé:', ['id' => $probleme->IDPbm]);

        return response()->json([
            'success' => true,
            'message' => 'Problème signalé avec succès',
            'probleme' => $probleme
        ]);

    } catch (\Illuminate\Validation\ValidationException $e) {
        \Log::error('Erreur validation:', $e->errors());
        return response()->json([
            'success' => false,
            'message' => 'Erreur de validation',
            'errors' => $e->errors()
        ], 422);
    } catch (\Exception $e) {
        \Log::error('Erreur signalerProbleme:', [
            'message' => $e->getMessage(),
            'file' => $e->getFile(),
            'line' => $e->getLine()
        ]);
        return response()->json([
            'success' => false,
            'message' => 'Erreur lors du signalement du problème: ' . $e->getMessage(),
            'error' => $e->getMessage()
        ], 500);
    }
}
}