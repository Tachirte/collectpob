<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Tournee extends Model
{
    use HasFactory;

    protected $table = 'tournees';
    protected $primaryKey = 'IDT';
    
    protected $fillable = [
        'email_chauffeur',
        'immatriculation_camion',
        'date_tournee',
        'poubelles_a_collecter',
        'statut'
    ];

    protected $casts = [
        'date_tournee' => 'date',
        'poubelles_a_collecter' => 'array' // Cast JSON vers array
    ];

    /**
     * Accesseur pour le statut avec couleurs
     */
    public function getStatutColorAttribute()
    {
        return match($this->statut) {
            'planifiee' => 'bg-blue-100 text-blue-800',
            'en_cours' => 'bg-yellow-100 text-yellow-800',
            'terminee' => 'bg-green-100 text-green-800',
            'annulee' => 'bg-red-100 text-red-800',
            default => 'bg-gray-100 text-gray-800'
        };
    }

    /**
     * Accesseur pour le statut en texte lisible
     */
    public function getStatutTextAttribute()
    {
        return match($this->statut) {
            'planifiee' => 'Planifiée',
            'en_cours' => 'En Cours',
            'terminee' => 'Terminée',
            'annulee' => 'Annulée',
            default => 'Inconnu'
        };
    }

    /**
     * Relation avec le chauffeur (User)
     */
    public function chauffeur()
    {
        return $this->belongsTo(User::class, 'email_chauffeur', 'email');
    }

    /**
     * Relation avec le camion
     */
    public function camion()
    {
        return $this->belongsTo(Camion::class, 'immatriculation_camion', 'immatricule');
    }

    /**
     * Relation avec les poubelles (via le JSON)
     */
    public function poubelles()
    {
        return Poubelle::whereIn('IDP', $this->poubelles_a_collecter)->get();
    }
}