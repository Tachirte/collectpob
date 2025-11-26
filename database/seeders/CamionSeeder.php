<?php

namespace Database\Seeders;

use App\Models\Camion;
use Illuminate\Database\Seeder;

class CamionSeeder extends Seeder
{
    public function run()
    {
        Camion::create([
            'immatricule' => 'AB-123-CD',
            'modele' => 'Renault D Wide',
            'capacite' => 15000,
            'statut' => 'en_service'
        ]);

        Camion::create([
            'immatricule' => 'EF-456-GH',
            'modele' => 'Mercedes Arocs',
            'capacite' => 20000,
            'statut' => 'en_service'
        ]);

        Camion::create([
            'immatricule' => 'IJ-789-KL',
            'modele' => 'Volvo FE',
            'capacite' => 12000,
            'statut' => 'hors_service'
        ]);
    }
}