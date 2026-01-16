import { Person } from "@/types/chat";

export const messageAnimation = {
    initial: { opacity: 0, y: 10, scale: 0.95 },
    animate: { opacity: 1, y: 0, scale: 1 },
    transition: { type: "spring", damping: 20, stiffness: 300 } as const
};

export const getSenderName = (senderId: string, people: Person[]) => {
    const person = people.find((p) => p.id === senderId);
    return person ? person.name : "Unknown";
};

export const getSenderAvatar = (senderId: string, people: Person[]) => {
    const person = people.find((p) => p.id === senderId);
    return person ? person.avatar : null;
};

export const formatTime = (date: Date | string | number, use24Hour: boolean) => {
    const d = new Date(date);
    return d.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        hour12: !use24Hour
    });
};

export const isSameDay = (d1: Date, d2: Date) => {
    return d1.getFullYear() === d2.getFullYear() &&
        d1.getMonth() === d2.getMonth() &&
        d1.getDate() === d2.getDate();
};

export const formatDateSeparator = (date: Date) => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (isSameDay(date, today)) return "Today";
    if (isSameDay(date, yesterday)) return "Yesterday";
    return date.toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' });
};
