<?php

namespace App\Http\Controllers;

use App\Models\Camion;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class CamionController extends Controller
{
    /**
     * Récupérer tous les camions
     */
    public function index(): JsonResponse
    {
        $camions = Camion::all();
        
        return response()->json([
            'success' => true,
            'data' => $camions,
            'count' => $camions->count(),
            'stats' => [
                'total' => $camions->count(),
                'en_service' => $camions->where('statut', 'en_service')->count(),
                'hors_service' => $camions->where('statut', 'hors_service')->count()
            ]
        ]);
    }

    /**
     * Créer un nouveau camion
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'immatricule' => 'required|string|unique:camions|max:20',
            'modele' => 'required|string|max:100',
            'capacite' => 'required|numeric|min:0',
            'statut' => 'required|in:en_service,hors_service'
        ]);

        $camion = Camion::create($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Camion créé avec succès',
            'data' => $camion
        ], 201);
    }

    /**
     * Mettre à jour un camion
     */
    public function update(Request $request, $id): JsonResponse
    {
        $camion = Camion::findOrFail($id);

        $request->validate([
            'immatricule' => 'sometimes|string|max:20|unique:camions,immatricule,' . $camion->IDC . ',IDC',
            'modele' => 'sometimes|string|max:100',
            'capacite' => 'sometimes|numeric|min:0',
            'statut' => 'sometimes|in:en_service,hors_service'
        ]);

        $camion->update($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Camion mis à jour avec succès',
            'data' => $camion
        ]);
    }

    /**
     * Supprimer un camion
     */
    public function destroy($id): JsonResponse
    {
        $camion = Camion::findOrFail($id);
        $camion->delete();

        return response()->json([
            'success' => true,
            'message' => 'Camion supprimé avec succès'
        ]);
    }

    /**
     * Récupérer les statistiques pour le dashboard
     */
    public function getStats(): JsonResponse
    {
        $total = Camion::count();
        $enService = Camion::where('statut', 'en_service')->count();
        $horsService = Camion::where('statut', 'hors_service')->count();

        return response()->json([
            'success' => true,
            'data' => [
                'total' => $total,
                'en_service' => $enService,
                'hors_service' => $horsService,
                'pourcentage_service' => $total > 0 ? round(($enService / $total) * 100, 2) : 0
            ]
        ]);
    }
}