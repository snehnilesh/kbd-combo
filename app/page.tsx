"use client";

import { useEffect, useRef, useState } from "react";
import { toPng } from "html-to-image";
import { Download, RotateCcw, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { cn } from "@/lib/utils";

function slugify(value: string) {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "") || "kbd-combo"
  );
}

function WindowsLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 88 88"
      aria-hidden="true"
      className={className}
      fill="currentColor"
    >
      <path d="M0 12.4 36.4 7.4v35.2H0V12.4Z" />
      <path d="M40.6 6.8 88 0v42.6H40.6V6.8Z" />
      <path d="M0 46.4h36.4v35.2L0 76.6V46.4Z" />
      <path d="M40.6 46.4H88V88l-47.4-6.8V46.4Z" />
    </svg>
  );
}

function getMetaKeyLabel() {
  if (typeof navigator === "undefined") return "Meta";

  const nav = navigator as Navigator & {
    userAgentData?: {
      platform?: string;
    };
  };

  const platform = nav.userAgentData?.platform || nav.platform || "";

  if (/mac|iphone|ipad|ipod/i.test(platform)) return "⌘";
  if (/win/i.test(platform)) return "Windows";

  return "Meta";
}

function getKeyName(code: string, key: string): string | null {
  const metaKey = getMetaKeyLabel();

  const codeMap: Record<string, string> = {
    MetaLeft: metaKey,
    MetaRight: metaKey,
    OSLeft: "Windows",
    OSRight: "Windows",
    ControlLeft: "Ctrl",
    ControlRight: "Ctrl",
    AltLeft: "Alt",
    AltRight: "Alt",
    ShiftLeft: "Shift",
    ShiftRight: "Shift",
    ArrowUp: "↑",
    ArrowDown: "↓",
    ArrowLeft: "←",
    ArrowRight: "→",
    Enter: "Enter",
    Space: "Space",
    Tab: "Tab",
    Escape: "Esc",
    Backspace: "Backspace",
    Delete: "Delete",
  };

  if (codeMap[code]) return codeMap[code];
  if (key === " ") return "Space";
  if (key.length === 1) return key.toUpperCase();

  return null;
}

function sortKeys(keySet: Set<string>) {
  return Array.from(keySet).sort((a, b) => {
    const order = ["Ctrl", "Meta", "⌘", "Windows", "Alt", "Shift"];
    const aIndex = order.indexOf(a);
    const bIndex = order.indexOf(b);

    if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex;
    if (aIndex !== -1) return -1;
    if (bIndex !== -1) return 1;

    return a.localeCompare(b);
  });
}

function KeyContent({ value }: { value: string }) {
  if (value === "Windows") {
    return <WindowsLogo className="size-6" />;
  }

  return value;
}

function KbdPreview({
  keys,
  removingIndex,
  onRemoveKey,
}: {
  keys: string[];
  removingIndex: number | null;
  onRemoveKey: (index: number) => void;
}) {
  return (
    <div className="flex min-h-45 w-full items-center justify-center rounded-3xl px-6 py-10">
      {keys.length ? (
        <KbdGroup className="not-italic flex flex-wrap items-center justify-center gap-3">
          {keys.map((key, index) => {
            const isRemoving = removingIndex === index;

            return (
              <span
                key={`${key}-${index}`}
                className={cn(
                  "grid grid-cols-[1fr_auto] items-center gap-3 overflow-hidden transition-all duration-200 ease-out",
                  isRemoving && "grid-cols-[0fr_0fr] gap-0 opacity-0",
                )}
              >
                <button
                  type="button"
                  onClick={() => onRemoveKey(index)}
                  disabled={isRemoving}
                  aria-label={`Remove ${key}`}
                  className="group/kbd min-w-0 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <Kbd className="relative h-14 min-w-14 overflow-hidden rounded-xl border px-4 text-2xl font-semibold tracking-tight transition-colors duration-200 group-hover/kbd:border-destructive/50">
                    <span className="flex items-center justify-center transition-all duration-200 group-hover/kbd:scale-95 group-hover/kbd:opacity-0 group-hover/kbd:blur-sm">
                      <KeyContent value={key} />
                    </span>

                    <span className="absolute inset-0 flex scale-95 items-center justify-center opacity-0 transition-all duration-200 group-hover/kbd:scale-100 group-hover/kbd:opacity-100">
                      <Trash2 className="size-5 text-destructive" />
                    </span>
                  </Kbd>
                </button>

                {index < keys.length - 1 ? (
                  <span
                    className={cn(
                      "text-3xl font-semibold transition-opacity duration-150",
                      isRemoving && "opacity-0",
                    )}
                  >
                    +
                  </span>
                ) : null}
              </span>
            );
          })}
        </KbdGroup>
      ) : (
        <div className="text-center">
          <p className="text-lg font-semibold text-foreground">
            Create a keyboard combo
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Press your shortcut keys.
          </p>
        </div>
      )}
    </div>
  );
}

export default function Home() {
  const [keys, setKeys] = useState<string[]>([]);
  const [exporting, setExporting] = useState(false);
  const [removingIndex, setRemovingIndex] = useState<number | null>(null);

  const exportRef = useRef<HTMLDivElement>(null);
  const pressedKeysRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const keyName = getKeyName(e.code, e.key);
      if (!keyName) return;

      e.preventDefault();
      e.stopPropagation();

      pressedKeysRef.current.add(keyName);
      setKeys(sortKeys(pressedKeysRef.current));
    };

    const handleBlur = () => {
      pressedKeysRef.current.clear();
    };

    window.addEventListener("keydown", handleKeyDown, { capture: true });
    window.addEventListener("blur", handleBlur);

    return () => {
      window.removeEventListener("keydown", handleKeyDown, { capture: true });
      window.removeEventListener("blur", handleBlur);
    };
  }, []);

  function removeKey(index: number) {
    if (removingIndex !== null) return;

    setRemovingIndex(index);

    window.setTimeout(() => {
      setKeys((current) => {
        const next = current.filter((_, i) => i !== index);
        pressedKeysRef.current = new Set(next);
        return next;
      });

      setRemovingIndex(null);
    }, 200);
  }

  function reset() {
    setKeys([]);
    setExporting(false);
    setRemovingIndex(null);
    pressedKeysRef.current.clear();
  }

  async function downloadPng() {
    const node = exportRef.current;
    if (!node) return;

    try {
      setExporting(true);

      const dataUrl = await toPng(node, {
        cacheBust: true,
        pixelRatio: 3,
        backgroundColor: "transparent",
      });

      const link = document.createElement("a");
      link.download = `${slugify(keys.join(" + "))}.png`;
      link.href = dataUrl;
      link.click();
    } finally {
      setExporting(false);
    }
  }

  return (
    <main className="relative flex h-dvh overflow-hidden">
      <section className="flex h-full w-full flex-col items-center justify-center border">
        <div
          ref={exportRef}
          className="flex items-center justify-center rounded-4xl px-8 py-8"
        >
          <KbdPreview
            keys={keys}
            removingIndex={removingIndex}
            onRemoveKey={removeKey}
          />
        </div>

        <div className="fixed bottom-8 flex items-center justify-center gap-2">
          <Button
            onClick={downloadPng}
            disabled={exporting || keys.length === 0}
          >
            <Download className="size-4" />
            {exporting ? "Exporting..." : "Download"}
          </Button>

          <Button onClick={reset} variant="outline" size="icon">
            <RotateCcw className="size-4" />
          </Button>
        </div>
      </section>
    </main>
  );
}
