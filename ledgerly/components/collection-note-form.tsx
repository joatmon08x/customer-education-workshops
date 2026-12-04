"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function CollectionNoteForm({
  invoiceId,
  contactName,
  defaultValue,
}: {
  invoiceId: string;
  contactName: string;
  defaultValue: string;
}) {
  const [note, setNote] = useState(defaultValue);
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const response = await fetch(`/api/invoices/${invoiceId}/note`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ collectionNote: note }),
    });
    setMessage(response.ok ? "Note saved." : "Could not save the note.");
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <Label htmlFor="collection-note">Note to {contactName}</Label>
      <Textarea
        id="collection-note"
        rows={4}
        value={note}
        onChange={(event) => setNote(event.target.value)}
      />
      <Button type="submit">Save note</Button>
      {message ? <p className="text-sm text-muted-foreground">{message}</p> : null}
    </form>
  );
}
