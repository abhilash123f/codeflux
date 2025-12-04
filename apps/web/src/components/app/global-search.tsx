"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search, File, FolderKanban, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { cn } from "@/lib/utils";

interface SearchResult {
  id: string;
  type: "project" | "file";
  title: string;
  subtitle: string;
  url: string;
  projectId?: string;
  filePath?: string;
}

export function GlobalSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Debounced search
  const performSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`);
      if (response.ok) {
        const data = await response.json();
        setResults(data.results || []);
      }
    } catch (error) {
      console.error("Search error:", error);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Debounce effect
  useEffect(() => {
    const timer = setTimeout(() => {
      performSearch(query);
    }, 300);

    return () => clearTimeout(timer);
  }, [query, performSearch]);

  // Handle result selection
  const handleSelect = (result: SearchResult) => {
    setIsOpen(false);
    setQuery("");
    setResults([]);
    router.push(result.url);
  };

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen || results.length === 0) return;

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % results.length);
        break;
      case "ArrowUp":
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + results.length) % results.length);
        break;
      case "Enter":
        e.preventDefault();
        if (results[selectedIndex]) {
          handleSelect(results[selectedIndex]);
        }
        break;
      case "Escape":
        e.preventDefault();
        setIsOpen(false);
        inputRef.current?.blur();
        break;
    }
  };

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        !inputRef.current?.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative flex-1">
      <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
      <Input
        ref={inputRef}
        className="h-11 rounded-2xl border-border bg-muted/60 pl-10 pr-10 text-sm"
        placeholder="Search files, projects..."
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setIsOpen(true);
          setSelectedIndex(0);
        }}
        onFocus={() => {
          if (query.trim()) setIsOpen(true);
        }}
        onKeyDown={handleKeyDown}
      />
      {isLoading && (
        <Loader2 className="absolute right-3 top-2.5 h-4 w-4 animate-spin text-muted-foreground" />
      )}

      {isOpen && (query.trim() || results.length > 0) && (
        <div
          ref={dropdownRef}
          className="absolute top-full left-0 right-0 mt-2 z-50 rounded-xl border bg-popover shadow-lg"
        >
          <Command className="rounded-xl">
            <CommandList>
              {results.length === 0 && !isLoading && query.trim() && (
                <CommandEmpty>
                  <div className="py-6 text-center text-sm text-muted-foreground">
                    No results found for "{query}"
                  </div>
                </CommandEmpty>
              )}

              {results.length > 0 && (
                <>
                  {results.filter((r) => r.type === "project").length > 0 && (
                    <CommandGroup heading="Projects">
                      {results
                        .filter((r) => r.type === "project")
                        .map((result, index) => {
                          const globalIndex = results.indexOf(result);
                          return (
                            <CommandItem
                              key={result.id}
                              onSelect={() => handleSelect(result)}
                              className={cn(
                                "flex items-center gap-3 px-3 py-2 cursor-pointer",
                                selectedIndex === globalIndex && "bg-accent"
                              )}
                            >
                              <FolderKanban className="h-4 w-4 text-muted-foreground shrink-0" />
                              <div className="flex flex-col flex-1 min-w-0">
                                <span className="text-sm font-medium truncate">
                                  {result.title}
                                </span>
                                <span className="text-xs text-muted-foreground truncate">
                                  {result.subtitle}
                                </span>
                              </div>
                            </CommandItem>
                          );
                        })}
                    </CommandGroup>
                  )}

                  {results.filter((r) => r.type === "file").length > 0 && (
                    <CommandGroup heading="Files">
                      {results
                        .filter((r) => r.type === "file")
                        .map((result) => {
                          const globalIndex = results.indexOf(result);
                          return (
                            <CommandItem
                              key={result.id}
                              onSelect={() => handleSelect(result)}
                              className={cn(
                                "flex items-center gap-3 px-3 py-2 cursor-pointer",
                                selectedIndex === globalIndex && "bg-accent"
                              )}
                            >
                              <File className="h-4 w-4 text-muted-foreground shrink-0" />
                              <div className="flex flex-col flex-1 min-w-0">
                                <span className="text-sm font-medium truncate">
                                  {result.title}
                                </span>
                                <span className="text-xs text-muted-foreground truncate">
                                  {result.subtitle}
                                </span>
                              </div>
                            </CommandItem>
                          );
                        })}
                    </CommandGroup>
                  )}
                </>
              )}
            </CommandList>
          </Command>
        </div>
      )}
    </div>
  );
}
