import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Plus, ArrowLeft, Trash2, Save, FileText, X } from "lucide-react";
import { toast } from "sonner";

interface Page {
  id: number;
  title: string;
  content?: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

function PageEditor({ page, onBack }: { page: Page; onBack: () => void }) {
  const utils = trpc.useUtils();
  const { data: fullPage, isLoading } = trpc.page.get.useQuery({ pageId: page.id });
  const updateMutation = trpc.page.update.useMutation({
    onSuccess: () => { utils.page.list.invalidate(); toast.success("Page saved"); },
    onError: () => toast.error("Failed to save page"),
  });
  const deleteMutation = trpc.page.delete.useMutation({
    onSuccess: () => { utils.page.list.invalidate(); toast.success("Page deleted"); onBack(); },
    onError: () => toast.error("Failed to delete page"),
  });

  const [title, setTitle] = useState(page.title);
  const [content, setContent] = useState(page.content || "");
  const [isDirty, setIsDirty] = useState(false);
  const [synced, setSynced] = useState(false);

  if (fullPage && !synced) {
    setContent(fullPage.content || "");
    setSynced(true);
  }

  const handleSave = async () => {
    await updateMutation.mutateAsync({ pageId: page.id, title, content });
    setIsDirty(false);
  };

  const handleDelete = () => {
    if (confirm("Delete this page permanently?")) deleteMutation.mutate({ pageId: page.id });
  };

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center justify-between mb-6 flex-shrink-0">
        <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft size={15} /> Back to pages
        </button>
        <div className="flex items-center gap-2">
          {isDirty && <span className="text-xs text-muted-foreground">Unsaved changes</span>}
          <button onClick={handleSave} disabled={updateMutation.isPending} className="btn-primary text-sm flex items-center gap-1.5">
            <Save size={14} /> Save
          </button>
          <button onClick={handleDelete} className="btn-outline text-sm px-2.5 text-destructive hover:bg-destructive/10 hover:border-destructive" title="Delete page">
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Page title input */}
      <input
        type="text"
        value={title}
        onChange={(e) => { setTitle(e.target.value); setIsDirty(true); }}
        className="text-2xl font-semibold tracking-tight bg-transparent border-none outline-none w-full mb-4 placeholder:text-muted-foreground"
        placeholder="Untitled"
      />

      <div className="h-px bg-border mb-4" />

      {/* Content editor */}
      {isLoading ? (
        <div className="space-y-2">
          <div className="h-3 bg-muted rounded w-3/4 animate-pulse" />
          <div className="h-3 bg-muted rounded w-1/2 animate-pulse" />
          <div className="h-3 bg-muted rounded w-5/6 animate-pulse" />
        </div>
      ) : (
        <textarea
          value={content}
          onChange={(e) => { setContent(e.target.value); setIsDirty(true); }}
          className="flex-1 bg-transparent border-none outline-none resize-none text-sm leading-relaxed font-mono text-foreground placeholder:text-muted-foreground"
          placeholder={"Start writing your page content here…\n\nYou can use plain text to write notes, plans, or documentation.\nPress Ctrl+S to save."}
          onKeyDown={(e) => {
            if (e.key === "s" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); handleSave(); }
          }}
        />
      )}

      <div className="mt-4 text-xs text-muted-foreground flex-shrink-0">
        Last updated {new Date(page.updatedAt).toLocaleString()} · Ctrl+S to save
      </div>
    </div>
  );
}

export default function Planner() {
  const [selectedTeamId, setSelectedTeamId] = useState<number | null>(null);
  const [selectedPage, setSelectedPage] = useState<Page | null>(null);
  const [showNewPage, setShowNewPage] = useState(false);
  const [newPageTitle, setNewPageTitle] = useState("");
  const { data: teams = [] } = trpc.team.list.useQuery();
  const { data: pages = [] } = trpc.page.list.useQuery(
    { teamId: selectedTeamId! },
    { enabled: !!selectedTeamId }
  );
  const createPageMutation = trpc.page.create.useMutation({
    onSuccess: () => { setNewPageTitle(""); setShowNewPage(false); toast.success("Page created"); },
  });

  if (!selectedTeamId && teams.length > 0) setSelectedTeamId(teams[0].id);

  const handleCreatePage = async () => {
    if (!newPageTitle.trim() || !selectedTeamId) { toast.error("Page title is required"); return; }
    try {
      await createPageMutation.mutateAsync({ teamId: selectedTeamId, title: newPageTitle, content: "" });
    } catch { toast.error("Failed to create page"); }
  };

  if (selectedPage) {
    return (
      <div className="p-8 max-w-3xl mx-auto flex flex-col" style={{ minHeight: "calc(100vh - 3.5rem)" }}>
        <PageEditor page={selectedPage} onBack={() => setSelectedPage(null)} />
      </div>
    );
  }

  return (
    <div className="p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Planner</h1>
          <p className="text-sm text-muted-foreground mt-1">Notes and planning documents for your team</p>
        </div>
        {teams.length > 0 && !showNewPage && (
          <button onClick={() => setShowNewPage(true)} className="btn-primary text-sm flex items-center gap-2">
            <Plus size={15} /> New Page
          </button>
        )}
      </div>

      {teams.length === 0 ? (
        <div className="bg-card border border-border rounded-lg p-12 text-center shadow-sm">
          <FileText className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-sm font-medium">No teams yet</p>
          <p className="text-xs text-muted-foreground mt-1">Create a team to start using the planner</p>
        </div>
      ) : (
        <>
          {/* Team tabs */}
          <div className="flex gap-2 mb-6">
            {teams.map((team) => (
              <button
                key={team.id}
                onClick={() => { setSelectedTeamId(team.id); setSelectedPage(null); }}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  selectedTeamId === team.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
              >
                {team.name}
              </button>
            ))}
          </div>

          {/* New Page Form */}
          {showNewPage && (
            <div className="bg-card border border-border rounded-lg p-4 mb-6 shadow-sm max-w-md">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-semibold">New Page</p>
                <button onClick={() => setShowNewPage(false)} className="text-muted-foreground hover:text-foreground">
                  <X size={14} />
                </button>
              </div>
              <div className="space-y-2">
                <input
                  type="text"
                  placeholder="Page title…"
                  value={newPageTitle}
                  onChange={(e) => setNewPageTitle(e.target.value)}
                  className="input-modern"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleCreatePage();
                    if (e.key === "Escape") setShowNewPage(false);
                  }}
                />
                <div className="flex gap-2">
                  <button onClick={handleCreatePage} className="btn-primary text-sm" disabled={createPageMutation.isPending}>
                    Create
                  </button>
                  <button onClick={() => setShowNewPage(false)} className="btn-outline text-sm">Cancel</button>
                </div>
              </div>
            </div>
          )}

          {/* Pages grid */}
          {pages.length === 0 && !showNewPage ? (
            <div className="bg-card border border-border rounded-lg p-12 text-center shadow-sm">
              <FileText className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm font-medium">No pages yet</p>
              <p className="text-xs text-muted-foreground mt-1 mb-4">Create a page to start planning</p>
              <button onClick={() => setShowNewPage(true)} className="btn-primary text-sm mx-auto">
                <Plus size={15} /> New Page
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              {pages.map((page) => (
                <div
                  key={page.id}
                  onClick={() => setSelectedPage(page)}
                  className="bg-card border border-border rounded-lg p-4 cursor-pointer hover:border-primary/40 hover:shadow-sm transition-all group"
                >
                  <div className="flex items-start gap-2.5 mb-2">
                    <FileText className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                    <h3 className="text-sm font-medium group-hover:text-primary transition-colors truncate">{page.title}</h3>
                  </div>
                  {page.content && (
                    <p className="text-xs text-muted-foreground line-clamp-2 mb-3 pl-6">{page.content}</p>
                  )}
                  <p className="text-xs text-muted-foreground pl-6">
                    {new Date(page.updatedAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
