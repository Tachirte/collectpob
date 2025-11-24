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

    /**
     * Relation avec les alertes
     */
    public function alertes()
    {
        return $this->hasMany(Alerte::class, 'idP', 'IDP');
    }

    /**
     * Vérifier si la poubelle a des alertes actives
     */
    public function getHasAlertesActivesAttribute()
    {
        return $this->alertes()->where('statut', 'active')->exists();
    }

    /**
     * Créer une alerte automatiquement basée sur le statut
     */
    public function creerAlerteAutomatique()
    {
        if ($this->niveau_remplissage > 85 && $this->statut !== 'pleine') {
            // Créer alerte poubelle pleine
            Alerte::create([
                'date_creation' => now(),
                'idP' => $this->IDP,
                'type' => 'pleine',
                'description' => 'Poubelle pleine à ' . $this->niveau_remplissage . '%',
                'statut' => 'active'
            ]);
            $this->statut = 'pleine';
            $this->save();
        }
        
        if ($this->statut === 'en_panne' && !$this->hasAlertesActives) {
            // Créer alerte poubelle en panne
            Alerte::create([
                'date_creation' => now(),
                'idP' => $this->IDP,
                'type' => 'en_panne',
                'description' => 'Poubelle signalée en panne',
                'statut' => 'active'
            ]);
        }
    }

    /**
     * Résoudre toutes les alertes actives de cette poubelle
     */
    public function resoudreAlertes()
    {
        $this->alertes()
            ->where('statut', 'active')
            ->update([
                'statut' => 'resolue',
                'description' => \DB::raw("CONCAT(description, ' (Résolue le " . now()->format('d/m/Y') . ")')")
            ]);
    }

    /**
     * Scope pour les poubelles avec alertes actives
     */
    public function scopeAvecAlertesActives($query)
    {
        return $query->whereHas('alertes', function($q) {
            $q->where('statut', 'active');
        });
    }

    /**
     * Scope pour les poubelles pleines
     */
    public function scopePleines($query)
    {
        return $query->where('niveau_remplissage', '>', 85)
                    ->orWhere('statut', 'pleine');
    }

    /**
     * Scope pour les poubelles en panne
     */
    public function scopeEnPanne($query)
    {
        return $query->where('statut', 'en_panne');
    }

    /**
     * Scope pour les poubelles nécessitant une intervention
     */
    public function scopeNecessitantIntervention($query)
    {
        return $query->where(function($q) {
            $q->where('niveau_remplissage', '>', 85)
              ->orWhere('statut', 'en_panne');
        });
    }

    /**
     * Vérifier si la poubelle nécessite une intervention
     */
    public function getNecessiteInterventionAttribute()
    {
        return $this->niveau_remplissage > 85 || $this->statut === 'en_panne';
    }

    /**
     * Obtenir le type d'alerte nécessaire
     */
    public function getTypeAlerteAttribute()
    {
        if ($this->niveau_remplissage > 85) {
            return 'pleine';
        }
        if ($this->statut === 'en_panne') {
            return 'en_panne';
        }
        return null;
    }
}