import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Plus, X, Trash2, Edit3 } from "lucide-react";
import { toast } from "sonner";

interface Task {
  id: number;
  title: string;
  description?: string | null;
  status: "todo" | "in_progress" | "done";
  priority: "low" | "medium" | "high" | "urgent";
  assigneeId?: number | null;
  dueDate?: Date | string | null;
  createdById: number;
}

interface TaskBoardProps {
  teamId: number;
}

const COLUMNS = [
  { id: "todo",        label: "To Do",       color: "text-muted-foreground" },
  { id: "in_progress", label: "In Progress",  color: "text-amber-500" },
  { id: "done",        label: "Done",         color: "text-emerald-500" },
];

const PRIORITY_BADGE: Record<string, string> = {
  low:    "badge-muted",
  medium: "badge-primary",
  high:   "badge-warning",
  urgent: "badge-danger",
};

const PRIORITY_DOT: Record<string, string> = {
  low:    "bg-muted-foreground",
  medium: "bg-primary",
  high:   "bg-amber-500",
  urgent: "bg-destructive",
};

function TaskDetailModal({
  task,
  teamId,
  onClose,
}: {
  task: Task;
  teamId: number;
  onClose: () => void;
}) {
  const utils = trpc.useUtils();
  const { data: members = [] } = trpc.team.members.useQuery({ teamId });
  const updateMutation = trpc.task.update.useMutation({
    onSuccess: () => { utils.task.list.invalidate({ teamId }); toast.success("Task updated"); },
    onError: () => toast.error("Failed to update task"),
  });
  const deleteMutation = trpc.task.delete.useMutation({
    onSuccess: () => { utils.task.list.invalidate({ teamId }); toast.success("Task deleted"); onClose(); },
    onError: () => toast.error("Failed to delete task"),
  });

  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || "");
  const [priority, setPriority] = useState(task.priority);
  const [status, setStatus] = useState(task.status);
  const [assigneeId, setAssigneeId] = useState<number | null>(task.assigneeId ?? null);
  const [dueDate, setDueDate] = useState(
    task.dueDate ? new Date(task.dueDate).toISOString().split("T")[0] : ""
  );

  const handleSave = async () => {
    await updateMutation.mutateAsync({ taskId: task.id, title, description, priority, status, assigneeId: assigneeId ?? undefined, dueDate: dueDate || null });
    setEditing(false);
  };

  const handleDelete = () => {
    if (confirm("Delete this task?")) deleteMutation.mutate({ taskId: task.id });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/20 backdrop-blur-sm p-4">
      <div className="bg-card border border-border rounded-xl shadow-xl w-full max-w-xl max-h-[88vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="text-base font-semibold">Task Detail</h2>
          <div className="flex items-center gap-1.5">
            <button onClick={() => setEditing(!editing)} className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors" title="Edit">
              <Edit3 size={15} />
            </button>
            <button onClick={handleDelete} className="p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors" title="Delete">
              <Trash2 size={15} />
            </button>
            <button onClick={onClose} className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
              <X size={15} />
            </button>
          </div>
        </div>

        <div className="px-6 py-5 space-y-5">
          {/* Title */}
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Title</label>
            {editing ? (
              <input value={title} onChange={(e) => setTitle(e.target.value)} className="input-modern text-sm font-medium" />
            ) : (
              <p className="text-sm font-medium">{task.title}</p>
            )}
          </div>

          {/* Status & Priority */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">Status</label>
              {editing ? (
                <select value={status} onChange={(e) => setStatus(e.target.value as Task["status"])} className="input-modern text-sm">
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
              ) : (
                <span className="badge badge-primary capitalize">{task.status.replace("_", " ")}</span>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">Priority</label>
              {editing ? (
                <select value={priority} onChange={(e) => setPriority(e.target.value as Task["priority"])} className="input-modern text-sm">
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              ) : (
                <span className={`badge ${PRIORITY_BADGE[task.priority]} capitalize`}>{task.priority}</span>
              )}
            </div>
          </div>

          {/* Assignee & Due Date */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">Assignee</label>
              {editing ? (
                <select value={assigneeId ?? ""} onChange={(e) => setAssigneeId(e.target.value ? Number(e.target.value) : null)} className="input-modern text-sm">
                  <option value="">Unassigned</option>
                  {members.map((m: any) => (
                    <option key={m.id} value={m.id}>{m.name || m.email}</option>
                  ))}
                </select>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {task.assigneeId ? members.find((m: any) => m.id === task.assigneeId)?.name || `User ${task.assigneeId}` : "Unassigned"}
                </p>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">Due Date</label>
              {editing ? (
                <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="input-modern text-sm" />
              ) : (
                <p className="text-sm text-muted-foreground">
                  {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No due date"}
                </p>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Description</label>
            {editing ? (
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="input-modern resize-none h-28 text-sm" placeholder="Task description…" />
            ) : (
              <p className="text-sm leading-relaxed whitespace-pre-wrap text-muted-foreground">
                {task.description || "No description"}
              </p>
            )}
          </div>
        </div>

        {editing && (
          <div className="px-6 py-4 border-t border-border flex gap-2">
            <button onClick={handleSave} disabled={updateMutation.isPending} className="btn-primary text-sm">
              Save changes
            </button>
            <button onClick={() => setEditing(false)} className="btn-outline text-sm">
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function NewTaskForm({ teamId, onClose }: { teamId: number; onClose: () => void }) {
  const utils = trpc.useUtils();
  const { data: members = [] } = trpc.team.members.useQuery({ teamId });
  const createMutation = trpc.task.create.useMutation({
    onSuccess: () => { utils.task.list.invalidate({ teamId }); toast.success("Task created"); onClose(); },
    onError: () => toast.error("Failed to create task"),
  });

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Task["priority"]>("medium");
  const [assigneeId, setAssigneeId] = useState<string>("");
  const [dueDate, setDueDate] = useState("");

  const handleCreate = async () => {
    if (!title.trim()) { toast.error("Task title is required"); return; }
    await createMutation.mutateAsync({ teamId, title, description: description || undefined, priority, assigneeId: assigneeId ? Number(assigneeId) : undefined, dueDate: dueDate || undefined });
  };

  return (
    <div className="bg-card border border-border rounded-lg p-5 space-y-4 shadow-sm">
      <h3 className="text-sm font-semibold">New Task</h3>

      <input type="text" placeholder="Task title *" value={title} onChange={(e) => setTitle(e.target.value)} className="input-modern" autoFocus
        onKeyDown={(e) => { if (e.key === "Escape") onClose(); }} />

      <textarea placeholder="Description (optional)" value={description} onChange={(e) => setDescription(e.target.value)} className="input-modern resize-none h-20" />

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">Priority</label>
          <select value={priority} onChange={(e) => setPriority(e.target.value as Task["priority"])} className="input-modern text-sm">
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">Due Date</label>
          <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="input-modern text-sm" />
        </div>
      </div>

      {members.length > 0 && (
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">Assign to</label>
          <select value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)} className="input-modern text-sm">
            <option value="">Unassigned</option>
            {members.map((m: any) => (
              <option key={m.id} value={m.id}>{m.name || m.email}</option>
            ))}
          </select>
        </div>
      )}

      <div className="flex gap-2 pt-1">
        <button onClick={handleCreate} className="btn-primary text-sm" disabled={createMutation.isPending}>
          Create task
        </button>
        <button onClick={onClose} className="btn-outline text-sm">Cancel</button>
      </div>
    </div>
  );
}

export default function TaskBoard({ teamId }: TaskBoardProps) {
  const { data: tasks = [], refetch } = trpc.task.list.useQuery({ teamId });
  const updateTaskMutation = trpc.task.update.useMutation({ onSuccess: () => refetch() });
  const [draggedTask, setDraggedTask] = useState<Task | null>(null);
  const [showNewTaskForm, setShowNewTaskForm] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const handleDragStart = (task: Task) => setDraggedTask(task);
  const handleDragOver = (e: React.DragEvent) => e.preventDefault();

  const handleDrop = async (status: "todo" | "in_progress" | "done") => {
    if (!draggedTask || draggedTask.status === status) return;
    try { await updateTaskMutation.mutateAsync({ taskId: draggedTask.id, status }); }
    catch { toast.error("Failed to update task"); }
    setDraggedTask(null);
  };

  const getTasksByStatus = (status: string) => tasks.filter((t) => t.status === status);

  return (
    <div className="space-y-6">
      {/* New Task Button / Form */}
      <div>
        {!showNewTaskForm ? (
          <button onClick={() => setShowNewTaskForm(true)} className="btn-outline text-sm flex items-center gap-2">
            <Plus size={15} /> New Task
          </button>
        ) : (
          <NewTaskForm teamId={teamId} onClose={() => setShowNewTaskForm(false)} />
        )}
      </div>

      {/* Board */}
      <div className="grid grid-cols-3 gap-5">
        {COLUMNS.map((column) => {
          const colTasks = getTasksByStatus(column.id);
          return (
            <div
              key={column.id}
              className={`bg-muted/40 border border-border rounded-lg min-h-80 transition-colors ${
                draggedTask && draggedTask.status !== column.id ? "border-primary/40 bg-accent/30" : ""
              }`}
              onDragOver={handleDragOver}
              onDrop={() => handleDrop(column.id as "todo" | "in_progress" | "done")}
            >
              {/* Column header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${
                    column.id === "todo" ? "bg-muted-foreground" :
                    column.id === "in_progress" ? "bg-amber-500" : "bg-emerald-500"
                  }`} />
                  <h3 className="text-sm font-medium">{column.label}</h3>
                </div>
                <span className="text-xs font-medium text-muted-foreground bg-background rounded-full px-2 py-0.5 border border-border">
                  {colTasks.length}
                </span>
              </div>

              {/* Tasks */}
              <div className="p-3 space-y-2.5">
                {colTasks.map((task) => (
                  <div
                    key={task.id}
                    draggable
                    onDragStart={() => handleDragStart(task)}
                    onClick={() => setSelectedTask(task)}
                    className="bg-card border border-border rounded-md p-3.5 cursor-pointer hover:border-primary/40 hover:shadow-sm transition-all"
                  >
                    <div className="flex items-start gap-2 mb-2">
                      <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${PRIORITY_DOT[task.priority]}`} />
                      <h4 className="text-sm font-medium leading-snug break-words">{task.title}</h4>
                    </div>

                    {task.description && (
                      <p className="text-xs text-muted-foreground ml-4 mb-2 line-clamp-2">{task.description}</p>
                    )}

                    <div className="flex items-center gap-1.5 ml-4 flex-wrap">
                      <span className={`badge text-xs ${PRIORITY_BADGE[task.priority]} capitalize`}>
                        {task.priority}
                      </span>
                      {task.dueDate && (
                        <span className={`badge text-xs ${
                          new Date(task.dueDate) < new Date() ? "badge-danger" : "badge-muted"
                        }`}>
                          {new Date(task.dueDate).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                ))}

                {colTasks.length === 0 && (
                  <p className="text-xs text-muted-foreground text-center py-8">No tasks</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {selectedTask && (
        <TaskDetailModal task={selectedTask} teamId={teamId} onClose={() => setSelectedTask(null)} />
      )}
    </div>
  );
}
