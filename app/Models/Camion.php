<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Camion extends Model
{
    use HasFactory;

    protected $table = 'camions';
    protected $primaryKey = 'IDC';
    
    protected $fillable = [
        'immatricule',
        'modele',
        'capacite',
        'statut'
    ];

    protected $casts = [
        'capacite' => 'decimal:2'
    ];

    /**
     * Accesseur pour le statut avec couleurs
     */
    public function getStatutColorAttribute()
    {
        return match($this->statut) {
            'en_service' => 'success',
            'hors_service' => 'danger',
            default => 'secondary'
        };
    }

    /**
     * Accesseur pour le statut en texte lisible
     */
    public function getStatutTextAttribute()
    {
        return match($this->statut) {
            'en_service' => 'En Service',
            'hors_service' => 'Hors Service',
            default => 'Inconnu'
        };
    }
}