import { Marker, MarkerContent } from "@/components/ui/marker";
import SpeakerBadge from "@/components/custom/speakerBadge";
import ViewportScrollWrapper from "@/components/ui/viewport-scroll-wrapper";
import type { TranscriptSegment, SessionState } from "@/types";

type TranscriptProps = {
    segments: TranscriptSegment[];
    rawTranscript: string;
    isRecording: boolean;
    speakerLabels: Record<string, string>;
    sessionState: SessionState;
};

type TranscriptEmptyStateProps = {
    rawTranscript: string;
    sessionState: SessionState;
};

const formatTimestamp = (timestamp: number) => {
    const totalSeconds = Math.floor(timestamp);
    const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
    const seconds = (totalSeconds % 60).toString().padStart(2, "0");
    return `${minutes}:${seconds}`;
};

const TranscriptEmptyState = ({ rawTranscript, sessionState }: TranscriptEmptyStateProps) => {
    if (rawTranscript) return null;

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

const Transcript = ({ segments, rawTranscript, isRecording, sessionState, speakerLabels }: TranscriptProps) => {
    const hasTranscriptStarted = segments.length > 0 || rawTranscript.trim().length > 0;
    const shouldShowStoppedMessage = !isRecording && sessionState !== 'ready' && hasTranscriptStarted;

    return (
        <div className="relative h-full min-h-0">
            <ViewportScrollWrapper
                className="h-full min-h-0"
                scrollAreaClassName="h-full"
                showScrollToBottomButton
                scrollDependencies={[segments.length, rawTranscript]}
            >
                <div className="mr-3">
                    <TranscriptEmptyState rawTranscript={rawTranscript} sessionState={sessionState} />

                    {rawTranscript && segments.map(({ id, speaker, timestamp, partialText, text }, index) => (
                        <div key={id} className="mb-4">
                            <SpeakerBadge speakerCode={speaker} customLabel={speakerLabels[speaker]} timestamp={formatTimestamp(timestamp)} />
                            <p className="ml-5">
                                <span>{text}</span>
                                {index === segments.length - 1 && partialText && (
                                    <span className="font-extrabold"> {partialText}</span>
                                )}
                            </p>
                        </div>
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
