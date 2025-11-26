<?php

namespace App\Http\Controllers;

use App\Models\Intervention;
use App\Models\User;
use App\Models\Poubelle;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class InterventionController extends Controller
{
    /**
     * Récupérer toutes les interventions
     */
    public function index(): JsonResponse
    {
        try {
            $interventions = Intervention::with(['technicien'])->get();
            
            return response()->json([
                'success' => true,
                'data' => $interventions,
                'count' => $interventions->count(),
                'stats' => [
                    'total' => $interventions->count(),
                    'signalees' => $interventions->where('statut', 'signalee')->count(),
                    'en_cours' => $interventions->where('statut', 'en_cours')->count(),
                    'terminees' => $interventions->where('statut', 'terminee')->count()
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des interventions',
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
            // Récupérer les techniciens (users avec email @technician.com)
            $techniciens = User::where('email', 'like', '%@technician.com')
                            ->select('email', 'name')
                            ->get();

            // Récupérer les poubelles en panne
            $poubelles = Poubelle::where('statut', 'en_panne')
                              ->select('IDP', 'position', 'niveau_remplissage')
                              ->get();

            return response()->json([
                'success' => true,
                'techniciens' => $techniciens,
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
     * Créer une nouvelle intervention
     */
    public function store(Request $request): JsonResponse
    {
        try {
            $request->validate([
                'email_technician' => 'required|email|exists:users,email',
                'dateI' => 'required|date|after_or_equal:today',
                'poubelles_a_fixer' => 'required|array|min:1',
                'poubelles_a_fixer.*' => 'integer|exists:poubelles,IDP',
                'description' => 'nullable|string|max:500'
            ]);

            $intervention = Intervention::create([
                'email_technician' => $request->email_technician,
                'dateI' => $request->dateI,
                'poubelles_a_fixer' => $request->poubelles_a_fixer,
                'statut' => 'signalee',
                'description' => $request->description
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Intervention créée avec succès',
                'data' => $intervention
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
                'message' => 'Erreur lors de la création de l\'intervention',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Mettre à jour une intervention
     */
    public function update(Request $request, $id): JsonResponse
    {
        try {
            $intervention = Intervention::find($id);
            
            if (!$intervention) {
                return response()->json([
                    'success' => false,
                    'message' => 'Intervention non trouvée'
                ], 404);
            }

            $request->validate([
                'email_technician' => 'sometimes|email|exists:users,email',
                'dateI' => 'sometimes|date',
                'poubelles_a_fixer' => 'sometimes|array|min:1',
                'poubelles_a_fixer.*' => 'integer|exists:poubelles,IDP',
                'statut' => 'sometimes|in:signalee,en_cours,terminee',
                'description' => 'nullable|string|max:500'
            ]);

            $intervention->update($request->all());

            return response()->json([
                'success' => true,
                'message' => 'Intervention mise à jour avec succès',
                'data' => $intervention
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour de l\'intervention',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Supprimer une intervention
     */
    public function destroy($id): JsonResponse
    {
        try {
            $intervention = Intervention::find($id);
            
            if (!$intervention) {
                return response()->json([
                    'success' => false,
                    'message' => 'Intervention non trouvée'
                ], 404);
            }

            $intervention->delete();

            return response()->json([
                'success' => true,
                'message' => 'Intervention supprimée avec succès'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression de l\'intervention',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Récupérer les interventions par email de technicien
     */
    public function getByTechnician($email): JsonResponse
    {
        try {
            \Log::info("Récupération interventions pour technicien: " . $email);

            $interventions = Intervention::with(['technicien'])
                ->where('email_technician', $email)
                ->orderBy('dateI', 'desc')
                ->get();

            return response()->json([
                'success' => true,
                'data' => $interventions,
                'count' => $interventions->count(),
                'stats' => [
                    'total' => $interventions->count(),
                    'signalees' => $interventions->where('statut', 'signalee')->count(),
                    'en_cours' => $interventions->where('statut', 'en_cours')->count(),
                    'terminees' => $interventions->where('statut', 'terminee')->count()
                ]
            ]);

        } catch (\Exception $e) {
            \Log::error('Erreur dans getByTechnician: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des interventions',
                'error' => env('APP_DEBUG') ? $e->getMessage() : 'Erreur interne'
            ], 500);
        }
    }

    /**
     * Récupérer les interventions de l'utilisateur (version simplifiée sans Auth)
     */
    public function getMyInterventions(Request $request): JsonResponse
    {
        try {
            // Email du technicien (à adapter selon vos besoins)
            // Par défaut on utilise un email de test
            $userEmail = $request->get('email', 'technician@technician.com');
            
            \Log::info("Récupération des interventions pour: " . $userEmail);

            $interventions = Intervention::with(['technicien'])
                ->where('email_technician', $userEmail)
                ->orderBy('dateI', 'desc')
                ->get();
            
            \Log::info("Nombre d'interventions trouvées: " . $interventions->count());

            return response()->json([
                'success' => true,
                'data' => $interventions,
                'count' => $interventions->count(),
                'stats' => [
                    'total' => $interventions->count(),
                    'signalees' => $interventions->where('statut', 'signalee')->count(),
                    'en_cours' => $interventions->where('statut', 'en_cours')->count(),
                    'terminees' => $interventions->where('statut', 'terminee')->count()
                ]
            ]);

        } catch (\Exception $e) {
            \Log::error('ERREUR dans getMyInterventions: ' . $e->getMessage());
            \Log::error('Fichier: ' . $e->getFile());
            \Log::error('Ligne: ' . $e->getLine());

            return response()->json([
                'success' => false,
                'message' => 'Erreur serveur',
                'error' => env('APP_DEBUG') ? $e->getMessage() : 'Problème de configuration'
            ], 500);
        }
    }
     public function updateStatus(Request $request, $id): JsonResponse
    {
        try {
            \Log::info("🔄 Début mise à jour statut intervention #{$id}");
            \Log::info("Données reçues:", $request->all());

            // Validation des données
            $request->validate([
                'statut' => 'required|in:signalee,en_cours,terminee'
            ]);

            // Recherche de l'intervention
            $intervention = Intervention::find($id);
            
            if (!$intervention) {
                \Log::warning("❌ Intervention #{$id} non trouvée");
                return response()->json([
                    'success' => false,
                    'message' => 'Intervention non trouvée'
                ], 404);
            }

            \Log::info("📝 Ancien statut: {$intervention->statut} -> Nouveau statut: {$request->statut}");

            // Mise à jour du statut
            $intervention->statut = $request->statut;
            $intervention->save();

            \Log::info("✅ Statut mis à jour avec succès pour l'intervention #{$id}");

            return response()->json([
                'success' => true,
                'message' => 'Statut mis à jour avec succès',
                'data' => $intervention
            ]);

        } catch (\Illuminate\Validation\ValidationException $e) {
            \Log::error("❌ Erreur validation: " . json_encode($e->errors()));
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            \Log::error("❌ Erreur mise à jour statut: " . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour du statut',
                'error' => env('APP_DEBUG') ? $e->getMessage() : 'Erreur interne'
            ], 500);
        }
    }
}