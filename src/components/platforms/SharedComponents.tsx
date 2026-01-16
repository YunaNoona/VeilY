import React from 'react';
import { Person, AppearanceSettings } from "@/types/chat";
import { cn } from "@/lib/utils";

export interface PlatformChatProps {
    messages: any[];
    people: Person[];
    activePerson: Person | null;
    chatType: any;
    appearance: AppearanceSettings;
    isTyping?: boolean;
    onUpdateMessage?: (id: string, text: string) => void;
    onUpdatePerson?: (person: Person) => void;
}

export const Avatar = ({ person, size = 'md', className = '' }: {
    person?: Person | null;
    size?: 'sm' | 'md' | 'lg';
    className?: string
}) => {
    const sizeClasses = {
        sm: 'w-6 h-6',
        md: 'w-8 h-8',
        lg: 'w-10 h-10'
    };

    if (!person?.avatar) {
        return (
            <div className={cn(sizeClasses[size], "rounded-full bg-muted flex items-center justify-center text-[10px] font-medium text-muted-foreground shrink-0", className)}>
                {person?.name?.charAt(0) || '?'}
            </div>
        );
    }

    return (
        <img
            src={person.avatar}
            alt={person.name}
            className={cn(sizeClasses[size], "rounded-full object-cover shrink-0", className)}
        />
    );
};

export const getWallpaperStyle = (appearance: AppearanceSettings) => {
    if (appearance.wallpaperUrl) {
        return {
            backgroundImage: `url(${appearance.wallpaperUrl})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
        };
    }
    return {
        backgroundColor: appearance.backgroundColor || '#ffffff',
    };
};
