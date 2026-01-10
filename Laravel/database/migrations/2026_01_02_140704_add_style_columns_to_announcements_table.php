<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('announcements', function (Blueprint $table) {
            $table->string('button_text')->nullable()->after('message');
            $table->string('button_url')->nullable()->after('button_text');
            $table->string('text_color')->default('#ffffff')->after('button_url');
            $table->string('bg_color')->default('#0f172a')->after('text_color');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('announcements', function (Blueprint $table) {
            $table->dropColumn(['button_text', 'button_url', 'text_color', 'bg_color']);
        });
    }
};
