<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Alerte extends Model
{
    use HasFactory;

    protected $table = 'alertes';
    protected $primaryKey = 'IDA';
    
    protected $fillable = [
        'date_creation',
        'idP',
        'type',
        'statut',
        'description'
    ];

    protected $casts = [
        'date_creation' => 'date'
    ];

    /**
     * Relation avec la poubelle
     */
    public function poubelle()
    {
        return $this->belongsTo(Poubelle::class, 'idP', 'IDP');
    }

    /**
     * Accesseur pour le type avec couleurs
     */
    public function getTypeColorAttribute()
    {
        return match($this->type) {
            'pleine' => 'bg-yellow-100 text-yellow-800',
            'en_panne' => 'bg-red-100 text-red-800',
            default => 'bg-gray-100 text-gray-800'
        };
    }

    /**
     * Accesseur pour le type en texte lisible
     */
    public function getTypeTextAttribute()
    {
        return match($this->type) {
            'pleine' => 'Poubelle Pleine',
            'en_panne' => 'Poubelle en Panne',
            default => 'Inconnu'
        };
    }

    /**
     * Accesseur pour le statut avec couleurs
     */
    public function getStatutColorAttribute()
    {
        return match($this->statut) {
            'active' => 'bg-red-100 text-red-800',
            'resolue' => 'bg-green-100 text-green-800',
            default => 'bg-gray-100 text-gray-800'
        };
    }

    /**
     * Accesseur pour le statut en texte lisible
     */
    public function getStatutTextAttribute()
    {
        return match($this->statut) {
            'active' => 'Active',
            'resolue' => 'Résolue',
            default => 'Inconnu'
        };
    }

    /**
     * Scope pour les alertes actives
     */
    public function scopeActives($query)
    {
        return $query->where('statut', 'active');
    }

    /**
     * Scope pour les alertes résolues
     */
    public function scopeResolues($query)
    {
        return $query->where('statut', 'resolue');
    }

    /**
     * Scope pour les alertes par type
     */
    public function scopeType($query, $type)
    {
        return $query->where('type', $type);
    }
}