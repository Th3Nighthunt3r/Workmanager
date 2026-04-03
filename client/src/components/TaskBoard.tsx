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
  { id: "todo", label: "TO DO" },
  { id: "in_progress", label: "IN PROGRESS" },
  { id: "done", label: "DONE" },
];

const PRIORITY_COLORS: Record<string, string> = {
  low: "text-muted-foreground border-muted-foreground",
  medium: "text-foreground border-foreground",
  high: "text-foreground border-foreground font-black",
  urgent: "bg-destructive text-destructive-foreground border-destructive",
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
    onSuccess: () => {
      utils.task.list.invalidate({ teamId });
      toast.success("Task updated");
    },
    onError: () => toast.error("Failed to update task"),
  });
  const deleteMutation = trpc.task.delete.useMutation({
    onSuccess: () => {
      utils.task.list.invalidate({ teamId });
      toast.success("Task deleted");
      onClose();
    },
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
    await updateMutation.mutateAsync({
      taskId: task.id,
      title,
      description,
      priority,
      status,
      assigneeId: assigneeId ?? undefined,
      dueDate: dueDate || null,
    });
    setEditing(false);
  };

  const handleDelete = () => {
    if (confirm("Delete this task?")) {
      deleteMutation.mutate({ taskId: task.id });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50">
      <div className="bg-background border-4 border-foreground w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b-4 border-foreground p-6">
          <h2 className="text-2xl font-black tracking-tight">TASK DETAIL</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setEditing(!editing)}
              className="p-2 hover:bg-muted border-2 border-foreground"
              title="Edit"
            >
              <Edit3 size={18} />
            </button>
            <button
              onClick={handleDelete}
              className="p-2 hover:bg-destructive hover:text-destructive-foreground border-2 border-foreground"
              title="Delete"
            >
              <Trash2 size={18} />
            </button>
            <button onClick={onClose} className="p-2 hover:bg-muted border-2 border-foreground">
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Title */}
          <div>
            <label className="text-xs font-black tracking-wider text-muted-foreground mb-2 block">TITLE</label>
            {editing ? (
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="input-brutalist text-lg font-bold"
              />
            ) : (
              <p className="text-xl font-bold">{task.title}</p>
            )}
          </div>

          {/* Status & Priority Row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-black tracking-wider text-muted-foreground mb-2 block">STATUS</label>
              {editing ? (
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as Task["status"])}
                  className="input-brutalist font-bold"
                >
                  <option value="todo">TO DO</option>
                  <option value="in_progress">IN PROGRESS</option>
                  <option value="done">DONE</option>
                </select>
              ) : (
                <span className="px-3 py-1 border-2 border-foreground font-bold text-sm">
                  {task.status.replace("_", " ").toUpperCase()}
                </span>
              )}
            </div>

            <div>
              <label className="text-xs font-black tracking-wider text-muted-foreground mb-2 block">PRIORITY</label>
              {editing ? (
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as Task["priority"])}
                  className="input-brutalist font-bold"
                >
                  <option value="low">LOW</option>
                  <option value="medium">MEDIUM</option>
                  <option value="high">HIGH</option>
                  <option value="urgent">URGENT</option>
                </select>
              ) : (
                <span
                  className={`px-3 py-1 border-2 font-bold text-sm ${PRIORITY_COLORS[task.priority]}`}
                >
                  {task.priority.toUpperCase()}
                </span>
              )}
            </div>
          </div>

          {/* Assignee & Due Date Row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-black tracking-wider text-muted-foreground mb-2 block">ASSIGNEE</label>
              {editing ? (
                <select
                  value={assigneeId ?? ""}
                  onChange={(e) => setAssigneeId(e.target.value ? Number(e.target.value) : null)}
                  className="input-brutalist"
                >
                  <option value="">Unassigned</option>
                  {members.map((m: any) => (
                    <option key={m.id} value={m.id}>
                      {m.name || m.email}
                    </option>
                  ))}
                </select>
              ) : (
                <p className="font-bold text-sm">
                  {task.assigneeId
                    ? members.find((m: any) => m.id === task.assigneeId)?.name || `User ${task.assigneeId}`
                    : "Unassigned"}
                </p>
              )}
            </div>

            <div>
              <label className="text-xs font-black tracking-wider text-muted-foreground mb-2 block">DUE DATE</label>
              {editing ? (
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="input-brutalist"
                />
              ) : (
                <p className="font-bold text-sm">
                  {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No due date"}
                </p>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="text-xs font-black tracking-wider text-muted-foreground mb-2 block">DESCRIPTION</label>
            {editing ? (
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="input-brutalist resize-none h-32"
                placeholder="Task description..."
              />
            ) : (
              <p className="text-sm leading-relaxed whitespace-pre-wrap">
                {task.description || <span className="text-muted-foreground">No description</span>}
              </p>
            )}
          </div>
        </div>

        {/* Footer */}
        {editing && (
          <div className="border-t-4 border-foreground p-6 flex gap-3">
            <button
              onClick={handleSave}
              disabled={updateMutation.isPending}
              className="btn-brutalist"
            >
              SAVE CHANGES
            </button>
            <button onClick={() => setEditing(false)} className="btn-brutalist-outline">
              CANCEL
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function NewTaskForm({
  teamId,
  onClose,
}: {
  teamId: number;
  onClose: () => void;
}) {
  const utils = trpc.useUtils();
  const { data: members = [] } = trpc.team.members.useQuery({ teamId });
  const createMutation = trpc.task.create.useMutation({
    onSuccess: () => {
      utils.task.list.invalidate({ teamId });
      toast.success("Task created");
      onClose();
    },
    onError: () => toast.error("Failed to create task"),
  });

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Task["priority"]>("medium");
  const [assigneeId, setAssigneeId] = useState<string>("");
  const [dueDate, setDueDate] = useState("");

  const handleCreate = async () => {
    if (!title.trim()) {
      toast.error("Task title is required");
      return;
    }
    await createMutation.mutateAsync({
      teamId,
      title,
      description: description || undefined,
      priority,
      assigneeId: assigneeId ? Number(assigneeId) : undefined,
      dueDate: dueDate || undefined,
    });
  };

  return (
    <div className="border-4 border-foreground p-6 space-y-4 bg-background">
      <h3 className="text-lg font-black">NEW TASK</h3>

      <input
        type="text"
        placeholder="Task title *"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="input-brutalist"
        autoFocus
        onKeyDown={(e) => {
          if (e.key === "Escape") onClose();
        }}
      />

      <textarea
        placeholder="Description (optional)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        className="input-brutalist resize-none h-20"
      />

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-black tracking-wider text-muted-foreground mb-1 block">PRIORITY</label>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as Task["priority"])}
            className="input-brutalist"
          >
            <option value="low">LOW</option>
            <option value="medium">MEDIUM</option>
            <option value="high">HIGH</option>
            <option value="urgent">URGENT</option>
          </select>
        </div>

        <div>
          <label className="text-xs font-black tracking-wider text-muted-foreground mb-1 block">DUE DATE</label>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="input-brutalist"
          />
        </div>
      </div>

      {members.length > 0 && (
        <div>
          <label className="text-xs font-black tracking-wider text-muted-foreground mb-1 block">ASSIGN TO</label>
          <select
            value={assigneeId}
            onChange={(e) => setAssigneeId(e.target.value)}
            className="input-brutalist"
          >
            <option value="">Unassigned</option>
            {members.map((m: any) => (
              <option key={m.id} value={m.id}>
                {m.name || m.email}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="flex gap-3">
        <button
          onClick={handleCreate}
          className="btn-brutalist text-sm"
          disabled={createMutation.isPending}
        >
          CREATE TASK
        </button>
        <button onClick={onClose} className="btn-brutalist-outline text-sm">
          CANCEL
        </button>
      </div>
    </div>
  );
}

export default function TaskBoard({ teamId }: TaskBoardProps) {
  const { data: tasks = [], refetch } = trpc.task.list.useQuery({ teamId });
  const updateTaskMutation = trpc.task.update.useMutation({
    onSuccess: () => refetch(),
  });
  const [draggedTask, setDraggedTask] = useState<Task | null>(null);
  const [showNewTaskForm, setShowNewTaskForm] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const handleDragStart = (task: Task) => {
    setDraggedTask(task);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = async (status: "todo" | "in_progress" | "done") => {
    if (!draggedTask || draggedTask.status === status) return;

    try {
      await updateTaskMutation.mutateAsync({ taskId: draggedTask.id, status });
    } catch {
      toast.error("Failed to update task");
    }

    setDraggedTask(null);
  };

  const getTasksByStatus = (status: string) =>
    tasks.filter((task) => task.status === status);

  return (
    <div className="space-y-8">
      {/* New Task Button */}
      <div>
        {!showNewTaskForm ? (
          <button
            onClick={() => setShowNewTaskForm(true)}
            className="px-6 py-3 border-4 border-foreground font-bold hover:bg-muted transition-colors flex items-center gap-2"
          >
            <Plus size={20} /> NEW TASK
          </button>
        ) : (
          <NewTaskForm teamId={teamId} onClose={() => setShowNewTaskForm(false)} />
        )}
      </div>

      {/* Task Board */}
      <div className="grid grid-cols-3 gap-8">
        {COLUMNS.map((column) => (
          <div
            key={column.id}
            className={`border-4 border-foreground p-6 min-h-96 transition-colors ${
              draggedTask && draggedTask.status !== column.id ? "bg-muted/40" : ""
            }`}
            onDragOver={handleDragOver}
            onDrop={() => handleDrop(column.id as "todo" | "in_progress" | "done")}
          >
            <div className="flex items-center justify-between mb-6 pb-4 border-b-4 border-foreground">
              <h3 className="text-2xl font-black">{column.label}</h3>
              <span className="text-sm font-black text-muted-foreground">
                {getTasksByStatus(column.id).length}
              </span>
            </div>

            <div className="space-y-3">
              {getTasksByStatus(column.id).map((task) => (
                <div
                  key={task.id}
                  draggable
                  onDragStart={() => handleDragStart(task)}
                  onClick={() => setSelectedTask(task)}
                  className="border-4 border-foreground p-4 bg-card cursor-pointer hover:bg-muted transition-colors"
                >
                  <h4 className="font-bold text-sm leading-tight break-words">{task.title}</h4>

                  {task.description && (
                    <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{task.description}</p>
                  )}

                  <div className="mt-3 flex items-center gap-2 flex-wrap">
                    <span
                      className={`text-xs font-black px-2 py-0.5 border-2 ${PRIORITY_COLORS[task.priority]}`}
                    >
                      {task.priority.toUpperCase()}
                    </span>

                    {task.dueDate && (
                      <span className="text-xs text-muted-foreground font-bold">
                        {new Date(task.dueDate).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              ))}

              {getTasksByStatus(column.id).length === 0 && (
                <p className="text-xs text-muted-foreground font-bold py-8 text-center">NO TASKS</p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Task Detail Modal */}
      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          teamId={teamId}
          onClose={() => setSelectedTask(null)}
        />
      )}
    </div>
  );
}
