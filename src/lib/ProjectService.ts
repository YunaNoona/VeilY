import { supabase } from "@/integrations/supabase/client";
import { ChatState } from "@/types/chat";
import { toast } from "sonner";

const LOCAL_STORAGE_KEY = 'veily_projects';

export interface Project {
    id: string;
    name: string;
    state: ChatState;
    updated_at: string;
}

export const ProjectService = {
    async saveProject(name: string, state: ChatState) {
        try {
            const { data: { session } } = await supabase.auth.getSession();

            const projectData = {
                name,
                state: JSON.parse(JSON.stringify(state)), // Deep clone/ensure serializable
                updated_at: new Date().toISOString(),
            };

            if (session?.user) {
                // Save to Supabase if logged in
                const { error } = await (supabase
                    .from('projects' as any) as any)
                    .upsert({
                        user_id: session.user.id,
                        ...projectData
                    });

                if (error) throw error;
                toast.success("Project saved to cloud!");
            } else {
                // Fallback to localStorage
                const projects = this.getLocalProjects();
                const existingIndex = projects.findIndex(p => p.name === name);

                if (existingIndex >= 0) {
                    projects[existingIndex] = { ...projects[existingIndex], ...projectData };
                } else {
                    projects.push({ id: crypto.randomUUID(), ...projectData });
                }

                localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(projects));
                toast.success("Project saved locally!");
            }
        } catch (error) {
            console.error("Save failed:", error);
            toast.error("Failed to save project");
        }
    },

    async getProjects(): Promise<Project[]> {
        try {
            const { data: { session } } = await supabase.auth.getSession();

            if (session?.user) {
                const { data, error } = await (supabase
                    .from('projects' as any) as any)
                    .select('*')
                    .order('updated_at', { ascending: false });

                if (error) throw error;
                return data || [];
            } else {
                return this.getLocalProjects();
            }
        } catch (error) {
            console.error("Fetch failed:", error);
            return this.getLocalProjects();
        }
    },

    getLocalProjects(): Project[] {
        const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
    },

    async deleteProject(id: string) {
        try {
            const { data: { session } } = await supabase.auth.getSession();
            if (session?.user) {
                const { error } = await (supabase
                    .from('projects' as any) as any)
                    .delete()
                    .match({ id });
                if (error) throw error;
            } else {
                const projects = this.getLocalProjects().filter(p => p.id !== id);
                localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(projects));
            }
            toast.success("Project deleted");
        } catch (error) {
            toast.error("Delete failed");
        }
    }
};
