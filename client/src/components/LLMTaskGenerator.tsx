import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Sparkles, Loader } from "lucide-react";
import { toast } from "sonner";

interface LLMTaskGeneratorProps {
  teamId: number;
  onTaskCreated?: () => void;
}

export default function LLMTaskGenerator({ teamId, onTaskCreated }: LLMTaskGeneratorProps) {
  const [briefInput, setBriefInput] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const generateTaskMutation = trpc.llm.generateTask.useMutation();
  const generateBreakdownMutation = trpc.llm.generateBreakdown.useMutation();

  const handleGenerateTask = async () => {
    if (!briefInput.trim()) {
      toast.error("Please enter a brief task description");
      return;
    }

    setIsGenerating(true);
    try {
      const result = await generateTaskMutation.mutateAsync({
        teamId,
        briefDescription: briefInput,
      });
      toast.success("Task generated successfully");
      setBriefInput("");
      onTaskCreated?.();
    } catch (error) {
      toast.error("Failed to generate task");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateBreakdown = async () => {
    if (!briefInput.trim()) {
      toast.error("Please enter a task description");
      return;
    }

    setIsGenerating(true);
    try {
      const result = await generateBreakdownMutation.mutateAsync({
        teamId,
        taskDescription: briefInput,
      });
      toast.success("Subtasks generated successfully");
      setBriefInput("");
      onTaskCreated?.();
    } catch (error) {
      toast.error("Failed to generate breakdown");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="border-4 border-foreground p-6 space-y-4 bg-muted">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles size={20} />
        <h3 className="text-lg font-black">AI TASK GENERATION</h3>
      </div>

      <textarea
        value={briefInput}
        onChange={(e) => setBriefInput(e.target.value)}
        placeholder="Describe what you need to do..."
        className="input-brutalist resize-none h-24"
        disabled={isGenerating}
      />

      <div className="flex gap-3">
        <button
          onClick={handleGenerateTask}
          disabled={isGenerating}
          className="flex-1 btn-brutalist flex items-center justify-center gap-2 text-sm"
        >
          {isGenerating ? <Loader className="animate-spin" size={16} /> : <Sparkles size={16} />}
          GENERATE TASK
        </button>
        <button
          onClick={handleGenerateBreakdown}
          disabled={isGenerating}
          className="flex-1 btn-brutalist-outline flex items-center justify-center gap-2 text-sm"
        >
          {isGenerating ? <Loader className="animate-spin" size={16} /> : <Sparkles size={16} />}
          BREAK DOWN
        </button>
      </div>

      <p className="text-xs text-muted-foreground font-bold">
        AI will generate task descriptions and suggest subtasks for complex projects.
      </p>
    </div>
  );
}
