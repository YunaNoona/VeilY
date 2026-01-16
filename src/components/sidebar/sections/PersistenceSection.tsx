import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Save, FolderOpen, Trash2, Clock } from "lucide-react";
import { ProjectService, Project } from "@/lib/ProjectService";
import { ChatState } from "@/types/chat";
import { toast } from "sonner";

interface PersistenceSectionProps {
    chatState: ChatState;
    onLoadProject: (state: ChatState) => void;
}

export const PersistenceSection = ({ chatState, onLoadProject }: PersistenceSectionProps) => {
    const [projectName, setProjectName] = useState("");
    const [projects, setProjects] = useState<Project[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        loadProjects();
    }, []);

    const loadProjects = async () => {
        const data = await ProjectService.getProjects();
        setProjects(data);
    };

    const handleSave = async () => {
        if (!projectName.trim()) {
            toast.error("Please enter a project name");
            return;
        }
        setIsLoading(true);
        await ProjectService.saveProject(projectName, chatState);
        await loadProjects();
        setIsLoading(false);
    };

    const handleDelete = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        await ProjectService.deleteProject(id);
        await loadProjects();
    };

    return (
        <div className="space-y-6">
            <div className="space-y-4">
                <label className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Save Current Project</label>
                <div className="flex gap-2">
                    <Input
                        placeholder="Project name..."
                        value={projectName}
                        onChange={(e) => setProjectName(e.target.value)}
                        className="flex-1"
                    />
                    <Button onClick={handleSave} disabled={isLoading} size="sm">
                        <Save className="w-4 h-4 mr-2" />
                        Save
                    </Button>
                </div>
            </div>

            <div className="space-y-4 pt-4 border-t">
                <label className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Your Projects</label>
                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2 scrollbar-thin">
                    {projects.length === 0 ? (
                        <p className="text-sm text-muted-foreground italic text-center py-4">No saved projects yet</p>
                    ) : (
                        projects.map((project) => (
                            <div
                                key={project.id}
                                onClick={() => {
                                    onLoadProject(project.state);
                                    toast.success(`Loaded project: ${project.name}`);
                                }}
                                className="group flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-accent hover:text-accent-foreground cursor-pointer transition-all border-transparent hover:border-border"
                            >
                                <div className="flex flex-col gap-0.5 min-w-0">
                                    <span className="font-medium truncate text-sm">{project.name}</span>
                                    <div className="flex items-center text-[10px] text-muted-foreground gap-1">
                                        <Clock className="w-3 h-3" />
                                        {new Date(project.updated_at).toLocaleDateString()} {new Date(project.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </div>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 opacity-0 group-hover:opacity-100 text-destructive hover:text-destructive hover:bg-destructive/10"
                                    onClick={(e) => handleDelete(project.id, e)}
                                >
                                    <Trash2 className="w-4 h-4" />
                                </Button>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};
