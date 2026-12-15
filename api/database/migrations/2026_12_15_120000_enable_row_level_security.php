<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $this->toggleRowLevelSecurity(true);
    }

    public function down(): void
    {
        $this->toggleRowLevelSecurity(false);
    }

    private function toggleRowLevelSecurity(bool $enabled): void
    {
        if (DB::connection()->getDriverName() !== 'pgsql') {
            return;
        }

        $action = $enabled ? 'enable' : 'disable';

        $tables = DB::select(
            "select tablename from pg_tables where schemaname = 'public'",
        );

        foreach ($tables as $table) {
            $name = str_replace('"', '""', $table->tablename);

            DB::statement(sprintf('alter table "public"."%s" %s row level security', $name, $action));
        }
    }
};
