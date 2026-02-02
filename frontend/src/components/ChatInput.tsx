import { useState, useRef, FormEvent } from "react";
import { Send, Mic, MicOff, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

interface ChatInputProps {
  onSend: (message: string) => void;
  isLoading: boolean;
  isListening: boolean;
  transcript: string;
  onStartListening: () => void;
  onStopListening: () => void;
  speechSupported: boolean;
  personality: string;
  onPersonalityChange: (personality: string) => void;
}

export function ChatInput({
  onSend,
  isLoading,
  isListening,
  transcript,
  onStartListening,
  onStopListening,
  speechSupported,
  personality,
  onPersonalityChange,
}: ChatInputProps) {
  const [input, setInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const displayValue = isListening ? transcript : input;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const messageToSend = isListening ? transcript : input;
    if (messageToSend.trim() && !isLoading) {
      onSend(messageToSend.trim());
      setInput("");
      if (isListening) {
        onStopListening();
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleMicClick = () => {
    if (isListening) {
      onStopListening();
      if (transcript.trim()) {
        setInput(transcript);
      }
    } else {
      setInput("");
      onStartListening();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative">
      <div className="relative flex items-end gap-2 rounded-2xl border border-border bg-card p-2 shadow-lg transition-all focus-within:border-primary/50 focus-within:shadow-xl focus-within:nexie-border-glow">
        <textarea
          ref={textareaRef}
          value={displayValue}
          onChange={(e) => !isListening && setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={isListening ? "Listening..." : "Message Nexie..."}
          rows={1}
          disabled={isLoading}
          className={cn(
            "max-h-32 min-h-[44px] flex-1 resize-none bg-transparent px-3 py-2.5 text-foreground placeholder:text-muted-foreground focus:outline-none disabled:opacity-50",
            isListening && "text-primary"
          )}
          style={{
            height: "auto",
            minHeight: "44px",
          }}
        />

        <div className="flex items-center gap-1 pb-1">
          {/* Personality Selector */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-secondary text-muted-foreground hover:text-foreground">
                {personality === 'funny' ? '😂' :
                  personality === 'motivational' ? '💪' :
                    personality === 'educational' ? '🎓' : '💼'}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onPersonalityChange('serious')}>
                Generic (Serious) 💼
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onPersonalityChange('funny')}>
                Funny 😂
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onPersonalityChange('motivational')}>
                Motivational 💪
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onPersonalityChange('educational')}>
                Educational 🎓
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Microphone button */}
          {speechSupported && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={handleMicClick}
              className={cn(
                "h-10 w-10 rounded-xl transition-all",
                isListening
                  ? "bg-destructive/10 text-destructive hover:bg-destructive/20"
                  : "hover:bg-secondary text-muted-foreground hover:text-foreground"
              )}
            >
              {isListening ? (
                <div className="relative">
                  <MicOff className="h-5 w-5" />
                  <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-destructive pulse-ring" />
                </div>
              ) : (
                <Mic className="h-5 w-5" />
              )}
            </Button>
          )}

          {/* Send button */}
          <Button
            type="submit"
            size="icon"
            disabled={(!displayValue.trim() && !isListening) || isLoading}
            className="h-10 w-10 rounded-xl nexie-gradient text-primary-foreground transition-all hover:opacity-90 disabled:opacity-50"
          >
            {isLoading ? (
              <Square className="h-4 w-4 fill-current" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>

      {/* Voice input indicator */}
      {isListening && (
        <div className="absolute -top-8 left-1/2 -translate-x-1/2 rounded-full bg-destructive/10 px-3 py-1 text-xs text-destructive">
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-destructive animate-pulse" />
            Recording...
          </span>
        </div>
      )}
    </form>
  );
}
