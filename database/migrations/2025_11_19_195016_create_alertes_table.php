<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('alertes', function (Blueprint $table) {
            $table->id('IDA'); // ID primary key
            $table->date('date_creation'); // Date de création de l'alerte
            $table->foreignId('idP')->constrained('poubelles', 'IDP'); // Clé étrangère vers poubelles
            $table->enum('type', ['pleine', 'en_panne']); // Type d'alerte
            $table->enum('statut', ['active', 'resolue'])->default('active'); // Statut de l'alerte
            $table->text('description')->nullable(); // Description optionnelle
            $table->timestamps();

            // Index pour optimiser les recherches
            $table->index(['type', 'statut']);
            $table->index('date_creation');
        });
    }

    public function down()
    {
        Schema::dropIfExists('alertes');
    }
};