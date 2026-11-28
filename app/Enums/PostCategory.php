<?php

namespace App\Enums;

enum PostCategory: string
{
    case Laravel = 'laravel';
    case React = 'react';
    case Database = 'database';
    case DevOps = 'devops';
    case Career = 'career';

    public function label(): string
    {
        return match ($this) {
            self::Laravel => 'Laravel',
            self::React => 'React',
            self::Database => 'Database',
            self::DevOps => 'DevOps',
            self::Career => 'Career',
        };
    }
}
