<?php

namespace App\Http\Controllers;

use App\Models\Poubelle;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
 
class PoubelleController extends Controller
{
    /**
     * Récupérer toutes les poubelles pour le dashboard admin
     */
    public function index(): JsonResponse
    {
        $poubelles = Poubelle::all();
        
        return response()->json([
            'success' => true,
            'data' => $poubelles,
            'count' => $poubelles->count(),
            'stats' => [
                'total' => $poubelles->count(),
                'pleines' => $poubelles->where('statut', 'pleine')->count(),
                'en_panne' => $poubelles->where('statut', 'en_panne')->count(),
                'ok' => $poubelles->where('statut', 'ok')->count()
            ]
        ]);
    }

    /**
     * Créer une nouvelle poubelle
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'position' => 'required|string|max:255',
            'niveau_remplissage' => 'nullable|numeric|min:0|max:100',
            'statut' => 'nullable|in:ok,pleine,en_panne'
        ]);

        $poubelle = Poubelle::create([
            'position' => $request->position,
            'niveau_remplissage' => $request->niveau_remplissage ?? 0,
            'statut' => $request->statut ?? 'ok'
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Poubelle créée avec succès',
            'data' => $poubelle
        ], 201);
    }

    /**
     * Mettre à jour une poubelle
     */
    public function update(Request $request, $id): JsonResponse
    {
        $poubelle = Poubelle::findOrFail($id);

        $request->validate([
            'position' => 'sometimes|string|max:255',
            'niveau_remplissage' => 'sometimes|numeric|min:0|max:100',
            'statut' => 'sometimes|in:ok,pleine,en_panne'
        ]);

        $poubelle->update($request->all());

        // Mettre à jour le statut automatiquement si le niveau change
        if ($request->has('niveau_remplissage')) {
            $poubelle->updateStatut();
            $poubelle->save();
        }

        return response()->json([
            'success' => true,
            'message' => 'Poubelle mise à jour avec succès',
            'data' => $poubelle
        ]);
    }

    /**
     * Supprimer une poubelle
     */
    public function destroy($id): JsonResponse
    {
        $poubelle = Poubelle::findOrFail($id);
        $poubelle->delete();

        return response()->json([
            'success' => true,
            'message' => 'Poubelle supprimée avec succès'
        ]);
    }

    /**
     * Récupérer les statistiques pour le dashboard
     */
    public function getStats(): JsonResponse
    {
        $total = Poubelle::count();
        $pleines = Poubelle::where('statut', 'pleine')->count();
        $enPanne = Poubelle::where('statut', 'en_panne')->count();
        $ok = Poubelle::where('statut', 'ok')->count();

        return response()->json([
            'success' => true,
            'data' => [
                'total' => $total,
                'pleines' => $pleines,
                'en_panne' => $enPanne,
                'ok' => $ok,
                'pourcentage_pleines' => $total > 0 ? round(($pleines / $total) * 100, 2) : 0
            ]
        ]);
    }
}