<?php

namespace App\Http\Controllers;

use App\Models\Probleme;
use App\Models\Poubelle;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class AdminController extends Controller
{
    /**
     * Récupérer tous les problèmes signalés
     */
    public function getProblemes(Request $request): JsonResponse
    {
        try {
            $problemes = Probleme::with('poubelle')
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

    /**
     * Marquer un problème comme résolu
     */
    public function resoudreProbleme(Request $request, $id): JsonResponse
    {
        try {
            $probleme = Probleme::find($id);
            
            if (!$probleme) {
                return response()->json([
                    'success' => false,
                    'message' => 'Problème non trouvé'
                ], 404);
            }

            $probleme->statut = 'resolu';
            $probleme->save();

            return response()->json([
                'success' => true,
                'message' => 'Problème marqué comme résolu',
                'probleme' => $probleme
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la résolution du problème',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}