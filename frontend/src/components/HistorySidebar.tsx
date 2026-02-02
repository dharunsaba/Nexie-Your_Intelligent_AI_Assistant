
import { useEffect, useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Menu, Calendar } from "lucide-react";
import { format } from "date-fns";
import { Sparkles } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

import { PlusCircle } from "lucide-react"; // Import PlusCircle

interface HistoryItem {
    id: number;
    title: string;
    created_at: string;
}

interface HistorySidebarProps {
    onNewChat: () => void;
    onSelectChat: (id: number) => void;
}

export function HistorySidebar({ onNewChat, onSelectChat }: HistorySidebarProps) {
    const [history, setHistory] = useState<HistoryItem[]>([]);
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        if (isOpen) {
            fetch('/api/history')
                .then(res => res.json())
                .then(data => setHistory(data))
                .catch(err => console.error(err));
        }
    }, [isOpen]);

    const handleNewChat = () => {
        onNewChat();
        setIsOpen(false); // Close sidebar after starting new chat
    };

    const handleSelectChat = (id: number) => {
        onSelectChat(id);
        setIsOpen(false); // Close sidebar after selection
    };

    return (
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="shrink-0 mr-2">
                    <Menu className="h-5 w-5" />
                    <span className="sr-only">Menu</span>
                </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[300px] sm:w-[350px] overflow-y-auto">
                <SheetHeader className="mb-6 flex flex-row items-center justify-between text-left space-y-0">
                    <SheetTitle className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-lg nexie-gradient flex items-center justify-center">
                            <Sparkles className="h-4 w-4 text-primary-foreground" />
                        </div>
                        <span className="nexie-text-gradient font-bold text-xl">Nexie</span>
                    </SheetTitle>
                    <ThemeToggle />
                </SheetHeader>

                <div className="mb-4">
                    <Button onClick={handleNewChat} className="w-full justify-start gap-2 bg-primary/10 hover:bg-primary/20 text-primary border-0" variant="outline">
                        <PlusCircle className="h-4 w-4" />
                        New Chat
                    </Button>
                </div>

                <div className="text-sm font-medium text-muted-foreground mb-4 uppercase tracking-wider text-xs">
                    Recent Chats
                </div>

                <div className="flex flex-col gap-3">
                    {history.length === 0 ? (
                        <div className="text-center text-muted-foreground text-sm py-8">
                            No chats yet. Start a new one!
                        </div>
                    ) : (
                        history.map((item) => (
                            <div
                                key={item.id}
                                onClick={() => handleSelectChat(item.id)}
                                className="group flex flex-col gap-2 rounded-lg border border-border/50 bg-card/50 p-3 hover:bg-accent/50 hover:border-accent transition-all cursor-pointer"
                            >
                                <div className="flex items-center justify-between text-xs text-muted-foreground/70">
                                    <div className="flex items-center gap-1">
                                        <Calendar className="h-3 w-3" />
                                        {format(new Date(item.created_at), "MMM d, h:mm a")}
                                    </div>
                                </div>
                                <div className="font-medium text-sm text-foreground line-clamp-2 leading-relaxed group-hover:text-primary transition-colors">
                                    {item.title}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </SheetContent>
        </Sheet>
    );
}
