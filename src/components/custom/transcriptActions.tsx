import { Button } from "@/components/ui/button";
import { SpinnerIcon, TimerIcon } from "@phosphor-icons/react";

import CountdownTimer from "@/components/custom/countdownTimer";
import { type Dispatch, type SetStateAction } from "react";
import type { SessionState } from "@/types";

interface TranscriptActionsProps {
    isRecording: boolean;
    minutes: number;
    seconds: number;
    onStartRecording: () => void;
    onStopRecording: () => void;
    stopTranscribing: () => void;
    stopSession: () => Promise<void>;
    sessionId: string | undefined;
    sessionState: SessionState;
    setSessionState: Dispatch<SetStateAction<SessionState>>;
    isStartDisabled: boolean;
}

const TranscriptActions = ({
    isRecording,
    minutes,
    seconds,
    onStartRecording,
    onStopRecording,
    stopTranscribing,
    stopSession,
    sessionId,
    sessionState,
    setSessionState,
    isStartDisabled,
}: TranscriptActionsProps) => {

    return (
        <div className='flex flex-row justify-items-center gap-4'>
            <span>
                <Button
                    className='cursor-pointer'
                    variant='default'
                    disabled={sessionState === 'stop-transcription' || isStartDisabled}
                    onClick={isRecording ? onStopRecording : onStartRecording}>
                    {sessionState === 'activate' ? <SpinnerIcon /> : isRecording ? "Pause Transcribing" : "Start Transcribing"}
                </Button>
            </span>

            <span>
                <Button
                    className='cursor-pointer'
                    variant='default'
                    disabled={!sessionId}
                    onClick={() => {
                        onStopRecording();
                        stopSession().then(() => setSessionState('stop-transcription'));
                    }}>
                    End Session
                </Button>
            </span>

            <span className='flex items-center justify-center gap-1'>
                <TimerIcon />
                <CountdownTimer minutes={minutes} seconds={seconds} stopTranscribing={stopTranscribing} />
            </span>
        </div >
    );
};

export default TranscriptActions;
