<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\PoubelleController; // N'oubliez pas d'importer le controller

Route::middleware(['auth:sanctum'])->group(function () {
    // Route pour récupérer l'utilisateur connecté
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    // Routes pour la gestion des poubelles
    Route::get('/poubelles', [PoubelleController::class, 'index']);
    Route::post('/poubelles', [PoubelleController::class, 'store']);
    Route::put('/poubelles/{id}', [PoubelleController::class, 'update']);
    Route::delete('/poubelles/{id}', [PoubelleController::class, 'destroy']);
    Route::get('/poubelles/stats', [PoubelleController::class, 'getStats']);
});