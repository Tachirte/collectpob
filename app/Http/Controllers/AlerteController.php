<?php

namespace App\Http\Controllers;

use App\Models\Alerte;
use App\Models\Poubelle;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class AlerteController extends Controller
{
    /**
     * Récupérer toutes les alertes avec les données des poubelles
     */
   /**
 * Récupérer toutes les alertes avec les données des poubelles
 */
public function index(): JsonResponse
{
    try {
        $alertes = Alerte::with(['poubelle'])
            ->orderBy('date_creation', 'desc')
            ->orderBy('created_at', 'desc')
            ->get();
        
        // Calcul des statistiques
        $stats = [
            'total' => $alertes->count(),
            'actives' => $alertes->where('statut', 'active')->count(),
            'resolues' => $alertes->where('statut', 'resolue')->count(),
            'pleines' => $alertes->where('type', 'pleine')->count(),
            'en_panne' => $alertes->where('type', 'en_panne')->count(),
            'pleines_actives' => $alertes->where('type', 'pleine')->where('statut', 'active')->count(),
            'en_panne_actives' => $alertes->where('type', 'en_panne')->where('statut', 'active')->count(),
        ];

        return response()->json([
            'success' => true,
            'data' => $alertes,
            'stats' => $stats,
            'count' => $alertes->count()
        ]);
    } catch (\Exception $e) {
        return response()->json([
            'success' => false,
            'message' => 'Erreur lors de la récupération des alertes',
            'error' => $e->getMessage()
        ], 500);
    }
}

    /**
     * Récupérer les données pour le formulaire d'intervention
     * (Poubelles en panne seulement)
     */
    public function getFormData(): JsonResponse
    {
        try {
            // Récupérer les poubelles en panne (pour les interventions)
            $poubelles = Poubelle::where('statut', 'en_panne')
                              ->select('IDP', 'position', 'niveau_remplissage')
                              ->get();

            return response()->json([
                'success' => true,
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
     * Récupérer les poubelles nécessitant une alerte
     * (Poubelles pleines ET en panne)
     */
    public function getPoubellesAvecAlertes(): JsonResponse
    {
        try {
            // Récupérer les poubelles pleines (niveau > 85) ET en panne
            $poubelles = Poubelle::where(function($query) {
                $query->where('niveau_remplissage', '>', 85)
                      ->orWhere('statut', 'en_panne');
            })
            ->select('IDP', 'position', 'niveau_remplissage', 'statut')
            ->get();

            return response()->json([
                'success' => true,
                'data' => $poubelles,
                'count' => $poubelles->count(),
                'stats' => [
                    'pleines' => $poubelles->where('niveau_remplissage', '>', 85)->count(),
                    'en_panne' => $poubelles->where('statut', 'en_panne')->count(),
                    'total' => $poubelles->count()
                ]
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des poubelles avec alertes',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Marquer une alerte comme résolue
     */
    public function resoudreAlerte($id): JsonResponse
    {
        try {
            $alerte = Alerte::find($id);
            
            if (!$alerte) {
                return response()->json([
                    'success' => false,
                    'message' => 'Alerte non trouvée'
                ], 404);
            }

            $alerte->update([
                'statut' => 'resolue',
                'description' => $alerte->description . ' (Résolue le ' . now()->format('d/m/Y') . ')'
            ]);

            // Si c'est une alerte de poubelle pleine, on peut réinitialiser le statut si le niveau est redescendu
            if ($alerte->type === 'pleine') {
                $poubelle = $alerte->poubelle;
                if ($poubelle && $poubelle->niveau_remplissage <= 85) {
                    $poubelle->statut = 'ok';
                    $poubelle->save();
                }
            }

            return response()->json([
                'success' => true,
                'message' => 'Alerte marquée comme résolue',
                'data' => $alerte
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la résolution de l\'alerte',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Supprimer une alerte
     */
    public function destroy($id): JsonResponse
    {
        try {
            $alerte = Alerte::find($id);
            
            if (!$alerte) {
                return response()->json([
                    'success' => false,
                    'message' => 'Alerte non trouvée'
                ], 404);
            }

            $alerte->delete();

            return response()->json([
                'success' => true,
                'message' => 'Alerte supprimée avec succès'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression de l\'alerte',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Générer des alertes automatiques basées sur l'état des poubelles
     */
    public function genererAlertesAutomatiques(): JsonResponse
    {
        try {
            // Poubelles pleines (niveau > 85) qui ne sont pas déjà marquées comme pleines
            $poubellesPleines = Poubelle::where('niveau_remplissage', '>', 85)
                ->where('statut', '!=', 'pleine')
                ->get();

            // Poubelles en panne
            $poubellesEnPanne = Poubelle::where('statut', 'en_panne')->get();

            $alertesCreees = 0;

            // Créer alertes pour poubelles pleines
            foreach ($poubellesPleines as $poubelle) {
                // Vérifier si une alerte active existe déjà
                $alerteExistante = Alerte::where('idP', $poubelle->IDP)
                    ->where('type', 'pleine')
                    ->where('statut', 'active')
                    ->exists();

                if (!$alerteExistante) {
                    Alerte::create([
                        'date_creation' => now(),
                        'idP' => $poubelle->IDP,
                        'type' => 'pleine',
                        'description' => 'Poubelle pleine à ' . $poubelle->niveau_remplissage . '%',
                        'statut' => 'active'
                    ]);
                    $alertesCreees++;

                    // Mettre à jour le statut de la poubelle
                    $poubelle->statut = 'pleine';
                    $poubelle->save();
                }
            }

            // Créer alertes pour poubelles en panne
            foreach ($poubellesEnPanne as $poubelle) {
                // Vérifier si une alerte active existe déjà
                $alerteExistante = Alerte::where('idP', $poubelle->IDP)
                    ->where('type', 'en_panne')
                    ->where('statut', 'active')
                    ->exists();

                if (!$alerteExistante) {
                    Alerte::create([
                        'date_creation' => now(),
                        'idP' => $poubelle->IDP,
                        'type' => 'en_panne',
                        'description' => 'Poubelle signalée en panne',
                        'statut' => 'active'
                    ]);
                    $alertesCreees++;
                }
            }

            return response()->json([
                'success' => true,
                'message' => $alertesCreees . ' alerte(s) générée(s) automatiquement',
                'alertes_creees' => $alertesCreees,
                'details' => [
                    'pleines' => $poubellesPleines->count(),
                    'en_panne' => $poubellesEnPanne->count()
                ]
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la génération des alertes automatiques',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Créer une alerte manuellement
     */
    public function store(Request $request): JsonResponse
    {
        try {
            $request->validate([
                'idP' => 'required|exists:poubelles,IDP',
                'type' => 'required|in:pleine,en_panne',
                'description' => 'nullable|string|max:500'
            ]);

            $poubelle = Poubelle::find($request->idP);

            // Vérifier la cohérence du type d'alerte avec l'état de la poubelle
            if ($request->type === 'pleine' && $poubelle->niveau_remplissage <= 85) {
                return response()->json([
                    'success' => false,
                    'message' => 'Impossible de créer une alerte "pleine" pour une poubelle dont le niveau est inférieur à 85%'
                ], 422);
            }

            if ($request->type === 'en_panne' && $poubelle->statut !== 'en_panne') {
                return response()->json([
                    'success' => false,
                    'message' => 'Impossible de créer une alerte "en panne" pour une poubelle qui n\'est pas en panne'
                ], 422);
            }

            $alerte = Alerte::create([
                'date_creation' => now(),
                'idP' => $request->idP,
                'type' => $request->type,
                'description' => $request->description,
                'statut' => 'active'
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Alerte créée avec succès',
                'data' => $alerte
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
                'message' => 'Erreur lors de la création de l\'alerte',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}