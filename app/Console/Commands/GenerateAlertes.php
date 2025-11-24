<?php

namespace App\Console\Commands;

use App\Models\Poubelle;
use App\Models\Alerte;
use Illuminate\Console\Command;

class GenerateAlertes extends Command
{
    protected $signature = 'alertes:generate';
    protected $description = 'Générer automatiquement les alertes pour les poubelles pleines et en panne';

    public function handle()
    {
        $this->info('Génération des alertes automatiques...');

        // Poubelles pleines
        $poubellesPleines = Poubelle::where('niveau_remplissage', '>', 85)->get();
        $alertesPleines = 0;

        foreach ($poubellesPleines as $poubelle) {
            $alerteExistante = Alerte::where('idP', $poubelle->IDP)
                ->where('type', 'pleine')
                ->where('statut', 'active')
                ->exists();

            if (!$alerteExistante) {
                Alerte::create([
                    'date_creation' => now(),
                    'idP' => $poubelle->IDP,
                    'type' => 'pleine',
                    'statut' => 'active',
                    'description' => 'Poubelle pleine à ' . $poubelle->niveau_remplissage . '%'
                ]);
                $alertesPleines++;

                // Mettre à jour le statut de la poubelle
                $poubelle->statut = 'pleine';
                $poubelle->save();
            }
        }

        // Poubelles en panne
        $poubellesEnPanne = Poubelle::where('statut', 'en_panne')->get();
        $alertesEnPanne = 0;

        foreach ($poubellesEnPanne as $poubelle) {
            $alerteExistante = Alerte::where('idP', $poubelle->IDP)
                ->where('type', 'en_panne')
                ->where('statut', 'active')
                ->exists();

            if (!$alerteExistante) {
                Alerte::create([
                    'date_creation' => now(),
                    'idP' => $poubelle->IDP,
                    'type' => 'en_panne',
                    'statut' => 'active',
                    'description' => 'Poubelle signalée en panne'
                ]);
                $alertesEnPanne++;
            }
        }

        $this->info("✅ {$alertesPleines} alerte(s) pour poubelles pleines créée(s)");
        $this->info("✅ {$alertesEnPanne} alerte(s) pour poubelles en panne créée(s)");
        $this->info('🎉 Génération des alertes terminée !');

        return Command::SUCCESS;
    }
}