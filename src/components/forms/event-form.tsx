"use client";

import { useActionState } from "react";
import { EventStatus } from "@prisma/client";
import {
  createEvent,
  updateEvent,
  type ActionState,
} from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const initialState: ActionState = { ok: false };

type EventFormProps = {
  organizationId: string;
  mode: "create" | "edit";
  event?: {
    id: string;
    title: string;
    description: string | null;
    location: string;
    distance: string;
    startsAt: string;
    capacity: number;
    status: EventStatus;
  };
};

export function EventForm({ organizationId, mode, event }: EventFormProps) {
  const action = mode === "create" ? createEvent : updateEvent;
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-4">
      {mode === "edit" && event ? (
        <input type="hidden" name="eventId" value={event.id} />
      ) : null}
      <input type="hidden" name="organizationId" value={organizationId} />

      <div className="space-y-2">
        <Label htmlFor="title">Event title</Label>
        <Input
          id="title"
          name="title"
          required
          defaultValue={event?.title}
          placeholder="KL Night Run 10K"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          name="description"
          defaultValue={event?.description ?? ""}
          placeholder="Route notes, start time details, what to bring"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="location">Location</Label>
          <Input
            id="location"
            name="location"
            required
            defaultValue={event?.location}
            placeholder="Taman Tasik Titiwangsa"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="distance">Distance / category</Label>
          <Input
            id="distance"
            name="distance"
            required
            defaultValue={event?.distance}
            placeholder="10K"
          />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="startsAt">Starts at</Label>
          <Input
            id="startsAt"
            name="startsAt"
            type="datetime-local"
            required
            defaultValue={event?.startsAt}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="capacity">Capacity</Label>
          <Input
            id="capacity"
            name="capacity"
            type="number"
            min={1}
            required
            defaultValue={event?.capacity ?? 100}
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="status">Status</Label>
        <select
          id="status"
          name="status"
          defaultValue={event?.status ?? EventStatus.DRAFT}
          className="flex h-10 w-full rounded-lg border border-outline-variant/50 bg-surface-lowest px-3 py-2 text-sm text-on-surface"
        >
          <option value={EventStatus.DRAFT}>Draft</option>
          <option value={EventStatus.PUBLISHED}>Published</option>
          <option value={EventStatus.CANCELLED}>Cancelled</option>
        </select>
      </div>
      {state.message ? (
        <p className={state.ok ? "text-sm text-success" : "text-sm text-error"}>
          {state.message}
        </p>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending
          ? "Saving..."
          : mode === "create"
            ? "Create event"
            : "Save changes"}
      </Button>
    </form>
  );
}
