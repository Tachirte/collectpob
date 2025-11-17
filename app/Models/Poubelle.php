<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Poubelle extends Model
{
    use HasFactory;

    protected $table = 'poubelles';
    protected $primaryKey = 'IDP';
    
    protected $fillable = [
        'position',
        'niveau_remplissage',
        'statut'
    ];

    protected $casts = [
        'niveau_remplissage' => 'decimal:2'
    ];

    /**
     * Met à jour le statut automatiquement basé sur le niveau de remplissage
     */
    public function updateStatut()
    {
        if ($this->niveau_remplissage > 85) {
            $this->statut = 'pleine';
        } elseif ($this->statut == 'pleine' && $this->niveau_remplissage <= 85) {
            $this->statut = 'ok';
        }
        // Si en panne, ça reste en panne jusqu'à modification manuelle
    }

    /**
     * Accesseur pour le statut avec icônes/classes
     */
    public function getStatutColorAttribute()
    {
        return match($this->statut) {
            'ok' => 'success',
            'pleine' => 'warning',
            'en_panne' => 'danger',
            default => 'secondary'
        };
    }
}