import { Marker, MarkerContent } from "@/components/ui/marker";
import AudioEventBadge from "@/components/custom/audioEventBadge";
import SpeakerBadge from "@/components/custom/speakerBadge";
import ViewportScrollWrapper from "@/components/ui/viewport-scroll-wrapper";
import type { AudioEventSegment, TranscriptSegment, SessionState } from "@/types";

interface TranscriptProps {
    speechSegments: TranscriptSegment[];
    audioEventSegments: AudioEventSegment[];
    rawTranscript: string;
    isRecording: boolean;
    speakerLabels: Record<string, string>;
    sessionState: SessionState;
}

interface TranscriptEmptyStateProps {
    hasContent: boolean;
    sessionState: SessionState;
}

const formatTimestamp = (timestamp: number) => {
    const totalSeconds = Math.floor(timestamp);
    const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
    const seconds = (totalSeconds % 60).toString().padStart(2, "0");
    return `${minutes}:${seconds}`;
};

const TranscriptEmptyState = ({ hasContent, sessionState }: TranscriptEmptyStateProps) => {
    if (hasContent) return null;

    let content: string;
    if (sessionState === 'ready') {
        content = "View and adjust the settings in the sidebar. Press 'Start Transcribing' to activate session.";
    } else if (sessionState === 'activate') {
        content = "Activating session...";
    } else if (sessionState === 'microphone-error') {
        content = "Microphone error - check logs in the sidebar.";
    } else if (sessionState === 'stop-transcription') {
        content = "Session ended";
    } else {
        content = "Waiting for speech...";
    }

    return (
        <Marker>
            <MarkerContent>
                {content}
            </MarkerContent>
        </Marker>
    );
};

const Transcript = ({ speechSegments, audioEventSegments, rawTranscript, isRecording, sessionState, speakerLabels }: TranscriptProps) => {
    const hasTranscriptStarted = speechSegments.length > 0 || audioEventSegments.length > 0 || rawTranscript.trim().length > 0;
    const shouldShowStoppedMessage = !isRecording && sessionState !== 'ready' && hasTranscriptStarted;
    const timeline = [
        ...speechSegments.map((segment, index) => ({ kind: "transcript" as const, timestamp: segment.timestamp, segment, index })),
        ...audioEventSegments.map((event) => ({ kind: "audio-event" as const, timestamp: event.timestamp, event }))
    ].sort((a, b) => a.timestamp - b.timestamp);
    return (
        <div className="relative h-full min-h-0">
            <ViewportScrollWrapper
                className="h-full min-h-0"
                scrollAreaClassName="h-full"
                showScrollToBottomButton
                scrollDependencies={[speechSegments.length, audioEventSegments.length, rawTranscript]}
            >
                <div className="mr-3">
                    <TranscriptEmptyState hasContent={hasTranscriptStarted} sessionState={sessionState} />

                    {timeline.map((item) => item.kind === "transcript" ? (
                        <div key={item.segment.id} className="mb-4">
                            <SpeakerBadge
                                speakerCode={item.segment.speaker}
                                customLabel={speakerLabels[item.segment.speaker]}
                                timestamp={formatTimestamp(item.segment.timestamp)}
                            />
                            <p className="ml-5">
                                <span>{item.segment.text}</span>
                                {item.index === speechSegments.length - 1 && item.segment.partialText && (
                                    <span className="font-extrabold"> {item.segment.partialText}</span>
                                )}
                            </p>
                        </div>
                    ) : (
                        <AudioEventBadge
                            key={item.event.id}
                            event={item.event.event}
                            timestamp={formatTimestamp(item.event.timestamp)}
                        />
                    ))}

                    {shouldShowStoppedMessage && (
                        <Marker variant="separator" role="status">
                            <MarkerContent>Transcription has stopped</MarkerContent>
                        </Marker>
                    )}
                </div>
            </ViewportScrollWrapper>
        </div>
    );
};

export default Transcript;
