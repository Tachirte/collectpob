<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('camions', function (Blueprint $table) {
            $table->id('IDC'); // ID primary key
            $table->string('immatricule')->unique(); // Immatriculation unique
            $table->string('modele'); // Modèle du camion
            $table->decimal('capacite', 8, 2); // Capacité en kg ou litres
            $table->enum('statut', ['en_service', 'hors_service'])->default('en_service');
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('camions');
    }
};