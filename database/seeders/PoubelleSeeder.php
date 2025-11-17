<?php

namespace Database\Seeders;

use App\Models\Poubelle;
use Illuminate\Database\Seeder;

class PoubelleSeeder extends Seeder
{
    public function run()
    {
        Poubelle::create([
            'position' => 'Quartier Centre-Ville',
            'niveau_remplissage' => 45,
            'statut' => 'ok'
        ]);

        Poubelle::create([
            'position' => 'Zone Industrielle Nord',
            'niveau_remplissage' => 92,
            'statut' => 'pleine'
        ]);

        Poubelle::create([
            'position' => 'Parc Municipal',
            'niveau_remplissage' => 15,
            'statut' => 'ok'
        ]);

        Poubelle::create([
            'position' => 'Rue Principale',
            'niveau_remplissage' => 0,
            'statut' => 'en_panne'
        ]);
    }
}