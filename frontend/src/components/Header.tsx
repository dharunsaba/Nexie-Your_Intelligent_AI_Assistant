import { ThemeToggle } from "./ThemeToggle";
import { Sparkles } from "lucide-react";
import { HistorySidebar } from "./HistorySidebar";


interface HeaderProps {
  onNewChat: () => void;
  onLoadChat: (id: number) => void;
}

export function Header({ onNewChat, onLoadChat }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <HistorySidebar onNewChat={onNewChat} onSelectChat={onLoadChat} />
          {/* Logo */}
          <div className="relative">
            <div className="h-10 w-10 rounded-xl nexie-gradient nexie-glow flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-primary-foreground" />
            </div>
            {/* Binary decoration */}
            <span className="absolute -bottom-1 -right-1 font-mono text-[8px] text-primary opacity-60">
              01
            </span>
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight">
              <span className="nexie-text-gradient">Nexie</span>
            </h1>
            <p className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
              AI Assistant
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Binary pattern decoration */}
          <span className="hidden font-mono text-xs text-muted-foreground/30 sm:block">
            01001110
          </span>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
