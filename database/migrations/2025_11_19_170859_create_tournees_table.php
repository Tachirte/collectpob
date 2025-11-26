<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('tournees', function (Blueprint $table) {
            $table->id('IDT'); // ID primary key
            $table->string('email_chauffeur'); // Email du chauffeur
            $table->string('immatriculation_camion'); // Immatriculation du camion
            $table->date('date_tournee'); // Date de la tournée
            $table->json('poubelles_a_collecter'); // Liste des IDs des poubelles à collecter
            $table->enum('statut', ['planifiee', 'en_cours', 'terminee', 'annulee'])->default('planifiee');
            $table->timestamps();

            // Clés étrangères (optionnelles mais recommandées)
            $table->foreign('email_chauffeur')->references('email')->on('users');
            $table->foreign('immatriculation_camion')->references('immatricule')->on('camions');
        });
    }

    public function down()
    {
        Schema::dropIfExists('tournees');
    }
};