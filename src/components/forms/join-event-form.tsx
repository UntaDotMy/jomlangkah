"use client";

import { useActionState } from "react";
import { joinEvent, type ActionState } from "@/lib/actions";
import { Button } from "@/components/ui/button";

const initialState: ActionState = { ok: false };

export function JoinEventForm({
  eventId,
  disabled,
  disabledReason,
}: {
  eventId: string;
  disabled?: boolean;
  disabledReason?: string;
}) {
  const [state, formAction, pending] = useActionState(joinEvent, initialState);

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="eventId" value={eventId} />
      <Button type="submit" disabled={disabled || pending}>
        {pending ? "Joining..." : "Join event"}
      </Button>
      {disabled && disabledReason ? (
        <p className="text-sm text-zinc-500">{disabledReason}</p>
      ) : null}
      {state.message ? (
        <p className={state.ok ? "text-sm text-emerald-700" : "text-sm text-red-600"}>
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
