<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('family_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('family_name', 120);
            $table->unsignedSmallInteger('member_count');
            $table->text('special_needs')->nullable();
            $table->string('gathering_place', 255)->nullable();
            $table->string('trusted_contact_name', 120)->nullable();
            $table->string('trusted_contact_phone', 30)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('family_profiles');
    }
};
