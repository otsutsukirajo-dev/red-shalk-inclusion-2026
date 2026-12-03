<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('safety_confirmations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('safety_link_id')->constrained()->cascadeOnDelete();
            $table->string('member_name', 120);
            $table->string('message', 500)->nullable();
            $table->timestamp('confirmed_at');
            $table->timestamps();
            $table->unique(['safety_link_id', 'member_name']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('safety_confirmations');
    }
};
