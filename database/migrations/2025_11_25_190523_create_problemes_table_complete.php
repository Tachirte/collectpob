<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Créer la table problemes
        Schema::create('problemes', function (Blueprint $table) {
            $table->id('IDPbm');
            $table->string('email_chauffeur', 191);
            $table->unsignedBigInteger('IDP');
            $table->enum('type', ['poubelle_bloquee', 'route_fermee', 'autre']);
            $table->text('description');
            $table->enum('statut', ['en_attente', 'en_cours', 'resolu'])->default('en_attente');
            $table->timestamp('date_signalement')->useCurrent();
            $table->timestamps();
            
            // Index
            $table->index('email_chauffeur');
            $table->index('IDP');
            $table->index('statut');
            
            // Clés étrangères
            $table->foreign('email_chauffeur')
                  ->references('email')
                  ->on('users')
                  ->onDelete('cascade');
                  
            $table->foreign('IDP')
                  ->references('IDP')
                  ->on('poubelles')
                  ->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('problemes');
    }
};