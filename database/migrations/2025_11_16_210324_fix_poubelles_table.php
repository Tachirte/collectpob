<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        // Supprimer la table si elle existe
        Schema::dropIfExists('poubelles');
        
        // Recréer la table avec les bonnes colonnes
        Schema::create('poubelles', function (Blueprint $table) {
            $table->id('IDP');
            $table->string('position');
            $table->decimal('niveau_remplissage', 5, 2)->default(0);
            $table->enum('statut', ['ok', 'pleine', 'en_panne'])->default('ok');
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('poubelles');
    }
};