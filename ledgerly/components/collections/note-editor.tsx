"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function NoteEditor({ noteId, body }: { noteId: string; body: string }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(body);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setPending(true);
    setError(null);
    const response = await fetch(`/api/notes/${noteId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: draft }),
    });
    setPending(false);
    if (!response.ok) {
      const payload = (await response.json().catch(() => ({}))) as { error?: string };
      setError(payload.error ?? "Note could not be saved.");
      return;
    }
    setEditing(false);
    router.refresh();
  }

  if (!editing) {
    return (
      <div className="space-y-2">
        <p className="text-sm whitespace-pre-wrap">{body}</p>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label="Edit note"
          onClick={() => {
            setDraft(body);
            setError(null);
            setEditing(true);
          }}
        >
          Edit
        </Button>
        {error ? <p className="text-xs text-danger">{error}</p> : null}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={`edit-${noteId}`}>Edit note</Label>
      <Textarea id={`edit-${noteId}`} value={draft} onChange={(event) => setDraft(event.target.value)} rows={3} />
      <div className="flex gap-2">
        <Button type="button" size="sm" onClick={save} disabled={pending || !draft.trim()}>
          {pending ? "Saving…" : "Save changes"}
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => setEditing(false)} disabled={pending}>
          Cancel
        </Button>
      </div>
      {error ? <p className="text-xs text-danger">{error}</p> : null}
    </div>
  );
}
