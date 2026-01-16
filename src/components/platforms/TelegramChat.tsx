import React from 'react';
import { cn } from "@/lib/utils";
import { ArrowLeft, Users, Search, MoreVertical, Smile, Plus, Mic } from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { EditableText } from "@/components/ui/EditableText";
import {
    getSenderName,
    formatTime,
    messageAnimation
} from "./ChatUtils";
import { PlatformChatProps, getWallpaperStyle } from "./SharedComponents";

export function TelegramChat({
    messages,
    people,
    activePerson,
    chatType,
    appearance,
    onUpdateMessage,
    onUpdatePerson
}: PlatformChatProps) {
    const displayPerson = activePerson || people.find(p => p.id !== 'user');
    const today = new Date();

    return (
        <div className="flex flex-col h-full bg-[#0e1621]">
            <div className="bg-[#17212b] px-3 py-2 flex items-center">
                <button className="p-2"><ArrowLeft className="w-5 h-5 text-[#6ab2f2]" /></button>
                {displayPerson?.avatar ? (
                    <img src={displayPerson.avatar} alt="" className="w-10 h-10 rounded-full ml-1 object-cover" />
                ) : (
                    <div className="w-10 h-10 rounded-full bg-[#5288c1] flex items-center justify-center text-white font-medium ml-1">
                        {chatType === 'group' ? <Users className="w-5 h-5" /> : displayPerson?.name?.charAt(0)}
                    </div>
                )}
                <div className="ml-3 flex-1">
                    <h3 className="font-medium text-white">{chatType === 'group' ? 'Group Chat' : (
                        <EditableText
                            value={displayPerson?.name || 'Contact'}
                            onSave={(newName) => displayPerson && onUpdatePerson?.({ ...displayPerson, name: newName })}
                        />
                    )}</h3>
                    {appearance.showStatus && <p className="text-xs text-[#6ab2f2]">{chatType === 'group' ? `${people.length} members` : displayPerson?.isOnline ? 'online' : 'last seen recently'}</p>}
                </div>
                <div className="flex items-center gap-2">
                    <Search className="w-5 h-5 text-[#6ab2f2]" />
                    <MoreVertical className="w-5 h-5 text-[#6ab2f2]" />
                </div>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-1" style={{
                ...getWallpaperStyle(appearance),
                background: appearance.wallpaperUrl ? undefined : 'linear-gradient(180deg, #0f1a24 0%, #0e1621 100%)'
            }}>
                {appearance.showTimestamps && (
                    <div className="flex justify-center mb-2">
                        <span className="bg-[#182533] text-[#6ab2f2] text-xs px-3 py-1 rounded-full">{format(today, 'MMMM d')}</span>
                    </div>
                )}
                {messages.map((message) => (
                    <motion.div
                        key={message.id}
                        className={cn("flex flex-col", message.isOwn ? "items-end" : "items-start")}
                        {...messageAnimation}
                    >
                        <div className={cn("max-w-[85%] px-3 py-1.5 rounded-xl", message.isOwn ? "bg-[#2b5278] rounded-tr-[4px]" : "bg-[#182533] rounded-tl-[4px]")} style={{ wordBreak: 'break-word' }}>
                            {chatType === 'group' && !message.isOwn && <p className="text-[13px] font-medium text-[#6ab2f2] mb-0.5">{getSenderName(message.senderId, people)}</p>}
                            {message.image && <img src={message.image} alt="" className="max-w-full rounded-lg mb-1" />}
                            <div className="flex items-end gap-2">
                                <p className="text-[15px] text-white leading-[20px]">
                                    <EditableText
                                        value={message.text}
                                        onSave={(newText) => onUpdateMessage?.(message.id, newText)}
                                        multiline
                                    />
                                </p>
                                {appearance.showTimestamps && <span className="text-[11px] text-[#6ab2f2] whitespace-nowrap">{formatTime(message.timestamp, appearance.use24HourFormat ?? false)}</span>}
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
            <div className="bg-[#17212b] p-2 flex items-center gap-2">
                <button className="p-2 text-[#6ab2f2]"><Smile className="w-6 h-6" /></button>
                <div className="flex-1 bg-[#242f3d] rounded-xl px-4 py-2">
                    <input type="text" placeholder="Message" className="w-full bg-transparent text-white outline-none placeholder:text-[#6b7c85]" readOnly />
                </div>
                <button className="p-2 text-[#6ab2f2]"><Plus className="w-6 h-6" /></button>
                <button className="p-2 text-[#6ab2f2]"><Mic className="w-6 h-6" /></button>
            </div>
        </div>
    );
}
