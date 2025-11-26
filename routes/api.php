<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\PoubelleController;
use App\Http\Controllers\CamionController;
use App\Http\Controllers\TourneeController; 
use App\Http\Controllers\InterventionController; 
use App\Http\Controllers\AlerteController; 
use App\Http\Controllers\ChauffeurController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\AdminController;

Route::post('/login', [AuthenticatedSessionController::class, 'store']);
Route::post('/logout', [AuthenticatedSessionController::class, 'destroy']);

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

     Route::get('/camions', [CamionController::class, 'index']);
    Route::post('/camions', [CamionController::class, 'store']);
    Route::put('/camions/{id}', [CamionController::class, 'update']);
    Route::delete('/camions/{id}', [CamionController::class, 'destroy']);
    Route::get('/camions/stats', [CamionController::class, 'getStats']);
    Route::get('/tournees', [TourneeController::class, 'index']);

Route::get('/tournees/form-data', [TourneeController::class, 'getFormData']);
Route::post('/tournees', [TourneeController::class, 'store']);
Route::put('/tournees/{id}', [TourneeController::class, 'update']);
Route::delete('/tournees/{id}', [TourneeController::class, 'destroy']);

// Routes pour la gestion des interventions
Route::get('/interventions', [InterventionController::class, 'index']);
Route::get('/interventions/form-data', [InterventionController::class, 'getFormData']);
Route::post('/interventions', [InterventionController::class, 'store']);
Route::put('/interventions/{id}', [InterventionController::class, 'update']);
Route::delete('/interventions/{id}', [InterventionController::class, 'destroy']);

Route::get('/alertes', [AlerteController::class, 'index']);
Route::get('/alertes/poubelles-avec-alertes', [AlerteController::class, 'getPoubellesAvecAlertes']);
Route::get('/alertes/form-data', [AlerteController::class, 'getFormData']);
Route::post('/alertes', [AlerteController::class, 'store']);
Route::put('/alertes/{id}/resoudre', [AlerteController::class, 'resoudreAlerte']);
Route::delete('/alertes/{id}', [AlerteController::class, 'destroy']);
Route::post('/alertes/generer-automatiques', [AlerteController::class, 'genererAlertesAutomatiques']);


});

Route::prefix('chauffeur')->group(function () {
    // Tournées - récupère TOUTES les tournées
    Route::get('/tournees', [ChauffeurController::class, 'getTournees']);
    
    // Problèmes - récupère TOUS les problèmes
    Route::get('/problemes', [ChauffeurController::class, 'getProblemes']);
    
    // Valider collecte
    Route::post('/valider-collecte', [ChauffeurController::class, 'validerCollecte']);
    
    // Signaler problème
    Route::post('/signaler-probleme', [ChauffeurController::class, 'signalerProbleme']);
    Route::put('/terminer-tournee/{id}', [ChauffeurController::class, 'terminerTournee']);
    Route::put('/demarrer-tournee/{id}', [ChauffeurController::class, 'demarrerTournee']);
});
Route::prefix('admin')->group(function () {
    Route::get('/problemes', [AdminController::class, 'getProblemes']);
    Route::put('/problemes/{id}/resoudre', [AdminController::class, 'resoudreProbleme']);
});