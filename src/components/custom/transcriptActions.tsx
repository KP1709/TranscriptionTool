import { Button } from "@/components/ui/button";
import { SpinnerIcon, TimerIcon } from "@phosphor-icons/react";

import CountdownTimer from "./countdownTimer";
import { useState } from "react";

type TranscriptActionsProps = {
    isRecording: boolean;
    isSettingUp?: boolean | null;
    minutes: number;
    seconds: number;
    onStartRecording: () => void;
    onStopRecording: () => void;
    stopTranscribing: () => void;
    stopSession: () => Promise<void>;
    sessionId: string | undefined;
};

const TranscriptActions = ({
    isRecording,
    isSettingUp = false,
    minutes,
    seconds,
    onStartRecording,
    onStopRecording,
    stopTranscribing,
    stopSession,
    sessionId
}: TranscriptActionsProps) => {
    const [hasSessionEnded, setHasSessionEnded] = useState(false);

    return (
        <div className='flex flex-row justify-items-center gap-4'>
            <span>
                <Button
                    className='cursor-pointer'
                    variant='default'
                    disabled={hasSessionEnded}
                    onClick={isRecording ? onStopRecording : onStartRecording}>
                    {isSettingUp ? <SpinnerIcon /> : isRecording ? "Pause Transcribing" : "Start Transcribing"}
                </Button>
            </span>

            <span>
                <Button
                    className='cursor-pointer'
                    variant='default'
                    disabled={!sessionId}
                    onClick={() => {
                        onStopRecording();
                        stopSession().then(() => setHasSessionEnded(true));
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
