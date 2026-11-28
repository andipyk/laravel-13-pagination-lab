<?php

namespace App\Http\Resources;

use App\Models\Post;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Post
 */
class PostResource extends JsonResource
{
    /**
     * Only the fields the table renders: every extra column is multiplied by the page size.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'category' => $this->category->label(),
            'reading_minutes' => $this->reading_minutes,
            'published_at' => $this->published_at->toDateString(),
            'author' => $this->whenLoaded('author', fn (): string => $this->author->name),
        ];
    }
}
