<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AdminActivity extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'admin_id',
        'action',
        'model',
        'model_id',
        'description',
        'changes',
        'ip_address',
        'user_agent',
    ];

    protected $casts = [
        'changes' => 'array',
    ];

    /**
     * Get the admin that performed the activity
     */
    public function admin()
    {
        return $this->belongsTo(Admin::class);
    }

    /**
     * Get formatted action name
     */
    public function getFormattedActionAttribute()
    {
        return ucfirst(str_replace('_', ' ', $this->action));
    }

    /**
     * Get formatted model name
     */
    public function getFormattedModelAttribute()
    {
        return class_basename($this->model);
    }

    /**
     * Log an activity
     */
    public static function log($action, $model, $modelId = null, $description = null, $changes = null)
    {
        if (!auth('admin')->check()) {
            return;
        }

        return self::create([
            'admin_id' => auth('admin')->id(),
            'action' => $action,
            'model' => is_object($model) ? get_class($model) : $model,
            'model_id' => $modelId ?? ($model->id ?? null),
            'description' => $description,
            'changes' => $changes,
            'ip_address' => request()->ip(),
            'user_agent' => request()->userAgent(),
        ]);
    }
}
