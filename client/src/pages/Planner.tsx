import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Plus, ArrowLeft, Trash2, Save } from "lucide-react";
import { toast } from "sonner";

interface Page {
  id: number;
  title: string;
  content?: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

function PageEditor({
  page,
  onBack,
}: {
  page: Page;
  onBack: () => void;
}) {
  const utils = trpc.useUtils();
  const { data: fullPage, isLoading } = trpc.page.get.useQuery({ pageId: page.id });
  const updateMutation = trpc.page.update.useMutation({
    onSuccess: () => {
      utils.page.list.invalidate();
      toast.success("Page saved");
    },
    onError: () => toast.error("Failed to save page"),
  });
  const deleteMutation = trpc.page.delete.useMutation({
    onSuccess: () => {
      utils.page.list.invalidate();
      toast.success("Page deleted");
      onBack();
    },
    onError: () => toast.error("Failed to delete page"),
  });

  const [title, setTitle] = useState(page.title);
  const [content, setContent] = useState(page.content || "");
  const [isDirty, setIsDirty] = useState(false);

  // Sync content from server once loaded
  const [synced, setSynced] = useState(false);
  if (fullPage && !synced) {
    setContent(fullPage.content || "");
    setSynced(true);
  }

  const handleSave = async () => {
    await updateMutation.mutateAsync({
      pageId: page.id,
      title,
      content,
    });
    setIsDirty(false);
  };

  const handleDelete = () => {
    if (confirm("Delete this page permanently?")) {
      deleteMutation.mutate({ pageId: page.id });
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Top bar */}
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={onBack}
          className="flex items-center gap-2 font-bold text-sm hover:underline"
        >
          <ArrowLeft size={18} /> BACK TO PAGES
        </button>
        <div className="flex items-center gap-3">
          {isDirty && (
            <span className="text-xs font-bold text-muted-foreground">UNSAVED CHANGES</span>
          )}
          <button
            onClick={handleSave}
            disabled={updateMutation.isPending}
            className="btn-brutalist flex items-center gap-2 text-sm"
          >
            <Save size={16} /> SAVE
          </button>
          <button
            onClick={handleDelete}
            className="px-4 py-2 border-4 border-foreground font-bold text-sm hover:bg-destructive hover:text-destructive-foreground transition-colors flex items-center gap-2"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {/* Page Title */}
      <input
        type="text"
        value={title}
        onChange={(e) => {
          setTitle(e.target.value);
          setIsDirty(true);
        }}
        className="text-5xl font-black tracking-tighter bg-transparent border-none outline-none w-full mb-8 placeholder:text-muted-foreground"
        placeholder="Untitled"
      />

      <div className="border-t-4 border-foreground mb-6" />

      {/* Content Editor */}
      {isLoading ? (
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-muted w-3/4" />
          <div className="h-4 bg-muted w-1/2" />
          <div className="h-4 bg-muted w-5/6" />
        </div>
      ) : (
        <textarea
          value={content}
          onChange={(e) => {
            setContent(e.target.value);
            setIsDirty(true);
          }}
          className="flex-1 bg-transparent border-none outline-none resize-none text-base leading-relaxed font-mono placeholder:text-muted-foreground"
          placeholder="Start writing your page content here...

You can use plain text to write notes, plans, or documentation.
Press Ctrl+S to save."
          onKeyDown={(e) => {
            if (e.key === "s" && (e.ctrlKey || e.metaKey)) {
              e.preventDefault();
              handleSave();
            }
          }}
        />
      )}

      <div className="mt-4 text-xs text-muted-foreground font-bold">
        Last updated: {new Date(page.updatedAt).toLocaleString()} · Ctrl+S to save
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
    onSuccess: (data) => {
      setNewPageTitle("");
      setShowNewPage(false);
      toast.success("Page created");
    },
  });

  if (!selectedTeamId && teams.length > 0) {
    setSelectedTeamId(teams[0].id);
  }

  const handleCreatePage = async () => {
    if (!newPageTitle.trim() || !selectedTeamId) {
      toast.error("Page title is required");
      return;
    }

    try {
      await createPageMutation.mutateAsync({
        teamId: selectedTeamId,
        title: newPageTitle,
        content: "",
      });
    } catch {
      toast.error("Failed to create page");
    }
  };

  if (selectedPage) {
    return (
      <div className="p-12 max-w-4xl mx-auto flex flex-col min-h-screen">
        <PageEditor page={selectedPage} onBack={() => setSelectedPage(null)} />
      </div>
    );
  }

  return (
    <div className="p-12 max-w-7xl mx-auto">
      <h1 className="text-7xl font-black tracking-tighter mb-12">PLANNER</h1>

      {teams.length === 0 ? (
        <div className="border-4 border-foreground p-8">
          <p className="text-lg font-bold">No teams yet. Create a team to get started.</p>
        </div>
      ) : (
        <>
          {/* Team Selector */}
          <div className="mb-8 flex gap-3">
            {teams.map((team) => (
              <button
                key={team.id}
                onClick={() => {
                  setSelectedTeamId(team.id);
                  setSelectedPage(null);
                }}
                className={`px-6 py-3 font-bold border-4 border-foreground transition-colors ${
                  selectedTeamId === team.id ? "bg-foreground text-background" : "hover:bg-muted"
                }`}
              >
                {team.name}
              </button>
            ))}
          </div>

          {/* New Page Button */}
          <div className="mb-8">
            {!showNewPage ? (
              <button
                onClick={() => setShowNewPage(true)}
                className="px-6 py-3 border-4 border-foreground font-bold hover:bg-muted transition-colors flex items-center gap-2"
              >
                <Plus size={20} /> NEW PAGE
              </button>
            ) : (
              <div className="border-4 border-foreground p-6 space-y-3 max-w-lg">
                <input
                  type="text"
                  placeholder="Page title..."
                  value={newPageTitle}
                  onChange={(e) => setNewPageTitle(e.target.value)}
                  className="input-brutalist"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleCreatePage();
                    if (e.key === "Escape") setShowNewPage(false);
                  }}
                />
                <div className="flex gap-3">
                  <button
                    onClick={handleCreatePage}
                    className="btn-brutalist text-sm"
                    disabled={createPageMutation.isPending}
                  >
                    CREATE
                  </button>
                  <button onClick={() => setShowNewPage(false)} className="btn-brutalist-outline text-sm">
                    CANCEL
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Pages Grid */}
          <div className="grid grid-cols-2 gap-6">
            {pages.map((page) => (
              <div
                key={page.id}
                onClick={() => setSelectedPage(page)}
                className="border-4 border-foreground p-6 cursor-pointer hover:bg-muted transition-colors group"
              >
                <h3 className="text-2xl font-black mb-2 group-hover:underline">{page.title}</h3>
                {page.content && (
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{page.content}</p>
                )}
                <p className="text-xs font-bold text-muted-foreground">
                  {new Date(page.updatedAt).toLocaleDateString()} · Click to open
                </p>
              </div>
            ))}
          </div>

          {pages.length === 0 && !showNewPage && (
            <div className="border-4 border-foreground p-12 text-center">
              <p className="text-lg font-bold text-muted-foreground">
                No pages yet. Create one to start planning.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
