import { Button } from "@/components/ui/button";
import { SpinnerIcon, TimerIcon } from "@phosphor-icons/react";

import CountdownTimer from "./countdownTimer";

type TranscriptActionsProps = {
    isRecording: boolean;
    isSettingUp?: boolean | null;
    minutes: number;
    seconds: number;
    onStartRecording: () => void;
    onStopRecording: () => void;
    stopTranscribing: () => void;
};

const TranscriptActions = ({
    isRecording,
    isSettingUp = false,
    minutes,
    seconds,
    onStartRecording,
    onStopRecording,
    stopTranscribing,
}: TranscriptActionsProps) => {

    return (
        <div className='flex flex-row justify-items-center gap-4'>
            <span className="flex flex-row justify-center">
                <Button
                    className='cursor-pointer'
                    variant='default'
                    onClick={isRecording ? onStopRecording : onStartRecording}>
                    {isSettingUp ? <SpinnerIcon /> : isRecording ? "Stop Transcribing" : "Start Transcribing"}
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
