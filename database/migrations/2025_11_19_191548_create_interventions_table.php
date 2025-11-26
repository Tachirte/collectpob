<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('interventions', function (Blueprint $table) {
            $table->id('IDI'); // ID primary key
            $table->string('email_technician'); // Email du technicien
            $table->date('dateI'); // Date de l'intervention
            $table->json('poubelles_a_fixer'); // Liste des IDs des poubelles à réparer
            $table->enum('statut', ['signalee', 'en_cours', 'terminee'])->default('signalee');
            $table->text('description')->nullable(); // Description optionnelle
            $table->timestamps();

            // Clé étrangère
            $table->foreign('email_technician')->references('email')->on('users');
        });
    }

    public function down()
    {
        Schema::dropIfExists('interventions');
    }
};