<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('poubelles', function (Blueprint $table) {
            $table->id('IDP');
            $table->string('position'); // Quartier/position
            $table->decimal('niveau_remplissage', 5, 2)->default(0); // Pourcentage
            $table->enum('statut', ['ok', 'pleine', 'en_panne'])->default('ok');
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('poubelles');
    }
};