import { Sparkles, MessageSquare, Code, Volume2, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";

interface WelcomeScreenProps {
  onSuggestionClick?: (text: string) => void;
}

export function WelcomeScreen({ onSuggestionClick }: WelcomeScreenProps) {
  const [suggestions, setSuggestions] = useState<string[]>([
    "Show me a React component",
    "Write a Python function",
    "Hello Nexie!"
  ]);

  useEffect(() => {
    fetch('/api/suggestions')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setSuggestions(data);
        }
      })
      .catch(err => console.error("Failed to load suggestions", err));
  }, []);

  const features = [
    {
      icon: MessageSquare,
      title: "Natural Conversations",
      description: "Chat naturally with intelligent responses",
    },
    {
      icon: Code,
      title: "Code Assistance",
      description: "Get formatted code with syntax highlighting",
    },
    {
      icon: Volume2,
      title: "Voice Interaction",
      description: "Speak to send messages and listen to replies",
    },
  ];

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-12">
      {/* Logo */}
      <div className="relative mb-8">
        <div className="h-20 w-20 rounded-2xl nexie-gradient nexie-glow flex items-center justify-center">
          <Sparkles className="h-10 w-10 text-primary-foreground" />
        </div>
        {/* Floating binary */}
        <span className="absolute -right-4 -top-2 font-mono text-sm text-primary/40 animate-pulse">
          01
        </span>
        <span className="absolute -bottom-2 -left-4 font-mono text-sm text-primary/40 animate-pulse">
          10
        </span>
      </div>

      <h2 className="mb-2 text-3xl font-bold tracking-tight">
        Hello, I'm <span className="nexie-text-gradient">Nexie</span>
      </h2>
      <p className="mb-10 max-w-md text-center text-muted-foreground">
        Your intelligent AI companion. Ask me anything, request code examples, or use voice to interact.
      </p>

      {/* Features */}
      <div className="grid max-w-2xl gap-4 sm:grid-cols-3">
        {features.map((feature) => (
          <div
            key={feature.title}
            className="group rounded-xl border border-border bg-card p-5 transition-all hover:border-primary/30 hover:shadow-lg hover:nexie-border-glow"
          >
            <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-primary transition-colors group-hover:nexie-gradient group-hover:text-primary-foreground">
              <feature.icon className="h-5 w-5" />
            </div>
            <h3 className="mb-1 font-semibold">{feature.title}</h3>
            <p className="text-sm text-muted-foreground">{feature.description}</p>
          </div>
        ))}
      </div>

      {/* Suggestions */}
      <div className="mt-10">
        <div className="mb-3 flex items-center justify-center gap-2">
          <span className="text-sm text-muted-foreground">Try asking:</span>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              onClick={() => onSuggestionClick?.(suggestion)}
              className="rounded-full border border-border bg-secondary/50 px-4 py-2 text-sm transition-all hover:border-primary/30 hover:bg-secondary hover:text-primary hover:scale-105 active:scale-95"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
