<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AdminActivity;
use Illuminate\Http\Request;

class ActivityLogController extends Controller
{
    public function index(Request $request)
    {
        $query = AdminActivity::with('admin')
            ->orderBy('created_at', 'desc');

        // Filter by admin
        if ($request->has('admin_id') && $request->admin_id) {
            $query->where('admin_id', $request->admin_id);
        }

        // Filter by action
        if ($request->has('action') && $request->action) {
            $query->where('action', $request->action);
        }

        // Filter by model
        if ($request->has('model') && $request->model) {
            $query->where('model', $request->model);
        }

        // Filter by date range
        if ($request->has('from_date') && $request->from_date) {
            $query->whereDate('created_at', '>=', $request->from_date);
        }

        if ($request->has('to_date') && $request->to_date) {
            $query->whereDate('created_at', '<=', $request->to_date);
        }

        $activities = $query->paginate(50);

        return view('admin.activity-log.index', compact('activities'));
    }

    public function show($id)
    {
        $activity = AdminActivity::with('admin')->findOrFail($id);
        return view('admin.activity-log.show', compact('activity'));
    }

    public function destroy($id)
    {
        $activity = AdminActivity::findOrFail($id);
        $activity->delete();

        return redirect()->route('admin.activity-log.index')
            ->with('success', 'Activity log deleted successfully');
    }

    public function clear(Request $request)
    {
        $request->validate([
            'days' => 'nullable|integer|min:1'
        ]);

        $days = $request->days ?? 30;

        AdminActivity::where('created_at', '<', now()->subDays($days))->delete();

        return redirect()->route('admin.activity-log.index')
            ->with('success', "Activity logs older than {$days} days have been cleared");
    }
}
