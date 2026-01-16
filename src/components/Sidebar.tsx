import * as React from "react";
import { ChatState, ChatType, Person, AppearanceSettings } from "@/types/chat";
import { Accordion } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { MessageCircle } from "lucide-react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppSection } from "./sidebar/sections/AppSection";
import { TypeSection } from "./sidebar/sections/TypeSection";
import { PeopleSection } from "./sidebar/sections/PeopleSection";
import { MessagesSection } from "./sidebar/sections/MessagesSection";
import { AppearanceSection } from "./sidebar/sections/AppearanceSection";
import { AIModelSection } from "./sidebar/sections/AIModelSection";
import { PersistenceSection } from "./sidebar/sections/PersistenceSection";
import { Logo } from "./Logo";
import { useAuth } from "@/hooks/useAuth";
import { AuthDialog } from "./auth/AuthDialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import {
  Avatar,
  AvatarFallback,
  AvatarImage
} from "@/components/ui/avatar";
import { LogOut, User as UserIcon } from "lucide-react";

interface SidebarProps {
  chatState: ChatState;
  mode?: 'default' | 'ai'; // Add mode prop
  onPlatformChange: (platform: ChatState['platform']) => void;
  onChatTypeChange: (type: ChatType) => void;
  onAddMessage: (text: string, isOwn: boolean, image?: string) => void;
  onRemoveMessage: (id: string) => void;
  onUpdatePerson: (person: Person) => void;
  onUpdateMessage: (id: string, newText: string, newTimestamp?: Date, newImage?: string, isOwn?: boolean) => void;
  onAddPerson: () => void;
  onRemovePerson: (id: string) => void;
  onAppearanceChange: (appearance: AppearanceSettings) => void;
  onAiModelChange?: (model: string) => void;
  onReorderMessages?: (newMessages: ChatState['messages']) => void;
  onLoadProject?: (state: ChatState) => void;
}

export function Sidebar({
  chatState,
  mode = 'default', // Default to normal sidebar
  onPlatformChange,
  onChatTypeChange,
  onAddMessage,
  onRemoveMessage,
  onUpdatePerson,
  onUpdateMessage,
  onAddPerson,
  onRemovePerson,
  onAppearanceChange,
  onAiModelChange,
  onReorderMessages,
  onLoadProject,
}: SidebarProps) {
  const { user, signOut } = useAuth();
  const [isAuthDialogOpen, setIsAuthDialogOpen] = React.useState(false);

  return (
    <TooltipProvider>
      <aside className="w-full lg:w-[450px] bg-sidebar-bg border-r border-sidebar-border h-full flex flex-col">
        <AuthDialog
          isOpen={isAuthDialogOpen}
          onOpenChange={setIsAuthDialogOpen}
        />
        {/* Header */}
        <div className="flex items-center justify-between px-3 pt-5 pb-2 border-b border-sidebar-border shrink-0">
          <Logo />
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user.user_metadata.avatar_url} alt={user.email || ""} />
                    <AvatarFallback>{(user.email || user.phone || "?")[0].toUpperCase()}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <div className="flex items-center justify-start gap-2 p-2">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user.email || user.phone}</p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {user.email ? 'Signed in with Email' : 'Signed in with Phone'}
                    </p>
                  </div>
                </div>
                <DropdownMenuItem onClick={() => signOut()}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              variant="outline"
              size="sm"
              className="text-xs font-medium h-8 px-4"
              onClick={() => setIsAuthDialogOpen(true)}
            >
              Login / Sign In
            </Button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-2.5 space-y-2 scrollbar-thin">
          <Accordion type="multiple" defaultValue={mode === 'ai' ? ["app-model", "messages", "appearance"] : ["app", "type", "people", "messages", "appearance"]} className="space-y-2">

            {mode === 'default' && (
              <>
                <AppSection
                  platform={chatState.platform}
                  onPlatformChange={onPlatformChange}
                />

                <TypeSection
                  chatType={chatState.chatType}
                  onChatTypeChange={onChatTypeChange}
                />

                <PeopleSection
                  people={chatState.people}
                  chatType={chatState.chatType}
                  onUpdatePerson={onUpdatePerson}
                  onAddPerson={onAddPerson}
                  onRemovePerson={onRemovePerson}
                />
              </>
            )}

            {mode === 'ai' && (
              <AIModelSection
                platform={chatState.platform}
                onPlatformChange={onPlatformChange}
                model={chatState.aiModel || 'gpt-4o'}
                onModelChange={onAiModelChange || (() => { })}
              />
            )}

            <MessagesSection
              messages={chatState.messages}
              people={chatState.people}
              mode={mode}
              onAddMessage={onAddMessage}
              onRemoveMessage={onRemoveMessage}
              onUpdateMessage={onUpdateMessage}
              onReorderMessages={onReorderMessages}
            />

            <AppearanceSection
              appearance={chatState.appearance}
              onAppearanceChange={onAppearanceChange}
            />

            <PersistenceSection
              chatState={chatState}
              onLoadProject={onLoadProject || (() => { })}
            />
          </Accordion>
        </div>
      </aside>
    </TooltipProvider >
  );
}
