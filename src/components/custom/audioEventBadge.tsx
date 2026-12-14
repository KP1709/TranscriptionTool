import type { AudioEvent } from "@/types";

const AudioEventBadge = ({ event, timestamp }: { event: AudioEvent; timestamp: string; }) => (
    <div
        role="note"
        aria-label={`${event} audio event at ${timestamp}`}
        className="mb-4 flex w-full items-center justify-between gap-4 rounded-md border border-slate-400/70 bg-muted px-4 py-3"
    >
        <span className="font-semibold">
            {event.charAt(0).toUpperCase() + event.slice(1)}
        </span>
        <span className="shrink-0 text-sm text-muted-foreground">{timestamp}</span>
    </div>
);

export default AudioEventBadge;
