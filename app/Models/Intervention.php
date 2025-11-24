<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Intervention extends Model
{
    use HasFactory;

    protected $table = 'interventions';
    protected $primaryKey = 'IDI';
    
    protected $fillable = [
        'email_technician',
        'dateI',
        'poubelles_a_fixer',
        'statut',
        'description'
    ];

    protected $casts = [
        'dateI' => 'date',
        'poubelles_a_fixer' => 'array' // Cast JSON vers array
    ];

    /**
     * Accesseur pour le statut avec couleurs
     */
    public function getStatutColorAttribute()
    {
        return match($this->statut) {
            'signalee' => 'bg-yellow-100 text-yellow-800',
            'en_cours' => 'bg-blue-100 text-blue-800',
            'terminee' => 'bg-green-100 text-green-800',
            default => 'bg-gray-100 text-gray-800'
        };
    }

    /**
     * Accesseur pour le statut en texte lisible
     */
    public function getStatutTextAttribute()
    {
        return match($this->statut) {
            'signalee' => 'Signalée',
            'en_cours' => 'En Cours',
            'terminee' => 'Terminée',
            default => 'Inconnu'
        };
    }

    /**
     * Relation avec le technicien (User)
     */
    public function technicien()
    {
        return $this->belongsTo(User::class, 'email_technician', 'email');
    }

    /**
     * Relation avec les poubelles (via le JSON)
     */
    public function poubelles()
    {
        return Poubelle::whereIn('IDP', $this->poubelles_a_fixer)->get();
    }

    /**
     * Scope pour les interventions en cours
     */
    public function scopeEnCours($query)
    {
        return $query->where('statut', 'en_cours');
    }

    /**
     * Scope pour les interventions signalées
     */
    public function scopeSignalees($query)
    {
        return $query->where('statut', 'signalee');
    }

    /**
     * Scope pour les interventions terminées
     */
    public function scopeTerminees($query)
    {
        return $query->where('statut', 'terminee');
    }
}