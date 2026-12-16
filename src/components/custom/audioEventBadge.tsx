import audioEventsIcon from "@/lib/audioEvents";
import type { AudioEvent } from "@/types";

const AudioEventBadge = ({ event, timestamp }: { event: AudioEvent; timestamp: string; }) => {
    const { backgroundClass, borderClass } = audioEventsIcon(event);

    return (
        <div
            role="note"
            aria-label={`${event} audio event at ${timestamp}`}
            className={`mb-4 flex w-full items-center justify-between gap-4 rounded-md border ${borderClass} ${backgroundClass} px-4 py-3`}
        >
            <span className="font-semibold">
                {event.charAt(0).toUpperCase() + event.slice(1)}
            </span>
            <span className="shrink-0 text-sm text-muted-foreground">{timestamp}</span>
        </div>
    );
};

export default AudioEventBadge;
