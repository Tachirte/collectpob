<?php
// app/Models/Probleme.php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Probleme extends Model
{
    use HasFactory;

    protected $table = 'problemes';
    protected $primaryKey = 'IDPbm';
    
    protected $fillable = [
        'email_chauffeur',
        'IDP',
        'type',
        'description',
        'statut'
    ];

    /**
     * Relation avec le chauffeur
     */
    public function chauffeur()
    {
        return $this->belongsTo(User::class, 'email_chauffeur', 'email');
    }

    /**
     * Relation avec la poubelle
     */
    public function poubelle()
    {
        return $this->belongsTo(Poubelle::class, 'IDP', 'IDP');
    }

    /**
     * Accesseur pour le statut
     */
    public function getStatutColorAttribute()
    {
        return match($this->statut) {
            'en_attente' => 'bg-yellow-100 text-yellow-800',
            'en_cours' => 'bg-blue-100 text-blue-800',
            'resolu' => 'bg-green-100 text-green-800',
            default => 'bg-gray-100 text-gray-800'
        };
    }

    public function getTypeIconAttribute()
    {
        return match($this->type) {
            'poubelle_bloquee' => '🚫',
            'route_fermee' => '🛣️',
            'autre' => '⚠️',
            default => '❓'
        };
    }
}