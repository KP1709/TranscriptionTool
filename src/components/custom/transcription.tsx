import { useEffect, useMemo, useState } from "react";

import {
    CheckCircleIcon,
    ClipboardTextIcon,
    ClockCountdownIcon,
    DownloadSimpleIcon,
    FloppyDiskIcon,
    MicrophoneSlashIcon,
    WarningCircleIcon
} from "@phosphor-icons/react";

import { SidebarTrigger } from "@/components/ui/sidebar";
import AppSidebar from "@/components/custom/sidebar/app-sidebar";
import Transcript from "@/components/custom/transcript";
import TranscriptActions from "@/components/custom/transcriptActions";
import Layout from "@/components/custom/sidebar/layout";
import SaveTranscriptActions from "@/components/custom/SaveTranscriptActions";

import { logger } from "@/lib/logger";
import type { AudioSource, TranscriptSettingsType, SessionState } from "@/types";

import useMicrophonePermissions from "@/hooks/useMicrophonePermissions";
import useLiveTranscript from "@/hooks/useLiveTranscript";
import useCountdownTimer from "@/hooks/useCountdownTimer";
import useClipboard from "@/hooks/useClipboard";
import useFileDownload from "@/hooks/useFileDownload";
import { useIsMobile } from "@/hooks/use-mobile";


const defaultTranscriptSettings: TranscriptSettingsType = {
    model: 'standard',
    outputLocale: 'en-GB',
    maxDelay: 1.5,
    domain: 'general',
    isFilterWordsRemoved: false,
    noSpeakers: 2,
    speakerSensitivity: 0.5,
    isPartialTranscriptShown: true,
    hideCurseWords: true,
    audioEvents: []
};

const formatRawTimestamp = (timestamp: number) => {
    const totalSeconds = Math.floor(timestamp);
    const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
    const seconds = (totalSeconds % 60).toString().padStart(2, "0");
    return `${minutes}:${seconds}`;
};

const Transcription = () => {
    const [speakerLabels, setSpeakerLabels] = useState<Record<string, string>>({});
    const [sessionState, setSessionState] = useState<SessionState>('ready');
    const [liveTrancriptSettings, setLiveTranscriptSettings] = useState(defaultTranscriptSettings);
    const [audioSource, setAudioSource] = useState<AudioSource>('microphone');

    const {
        isRecording,
        start: startTranscribing,
        stop: stopTranscribing,
        speechSegments,
        audioEventSegments,
        stopSession,
        sessionId
    } = useLiveTranscript(liveTrancriptSettings);

    const { reset, start: startTimer, stop: stopTimer, minutes, seconds } = useCountdownTimer(120);
    const { copy, error: copyError } = useClipboard();
    const { error, requestPermission } = useMicrophonePermissions();
    const { saveAsMarkdown, saveAsTxt, saveAsJson, isDownloading, isError, error: downloadError } = useFileDownload();
    const isMobile = useIsMobile();
    const hasInvalidModelDomain = liveTrancriptSettings.model === 'standard'
        && liveTrancriptSettings.domain === 'medical';

    const rawTranscript = useMemo(() => {
        const timeline = [
            ...speechSegments.map((segment, index) => ({
                kind: "speech",
                timestamp: segment.timestamp,
                index,
                text: `[${formatRawTimestamp(segment.timestamp)}] 
                        [${speakerLabels[segment.speaker] ?? segment.speaker}]: 
                        ${segment.text}`
            })),
            ...audioEventSegments.map((segment, index) => ({
                kind: "audio-event",
                timestamp: segment.timestamp,
                index,
                text: `[${formatRawTimestamp(segment.timestamp)}] 
                    [${segment.event.charAt(0).toUpperCase() + segment.event.slice(1)}]`
            }))
        ].sort((a, b) => {
            const timestampDiff = a.timestamp - b.timestamp;
            const kindDiff = a.kind === b.kind ? 0 : a.kind === "speech" ? -1 : 1;
            return timestampDiff !== 0 ? timestampDiff : kindDiff;
        }
        );

        return timeline.map(item => item.text).join("\n\n");
    }, [speechSegments, audioEventSegments, speakerLabels]);

    useEffect(() => {
        reset();
    }, [reset]);

    const handleStartRecording = async () => {
        if (minutes === 0 && seconds === 0) {
            logger.log('[ACTION] - Timer has expired', 'Unable to start recording', <ClockCountdownIcon />);
            return;
        };
        setSessionState('activate');

        if (audioSource === 'microphone') {
            const nextPermissionState = await requestPermission();

            if (nextPermissionState !== 'granted') {
                setSessionState('microphone-error');
                logger.log('[AUDIO] - Microphone permission not granted', '', <MicrophoneSlashIcon />);
                return;
            }

            if (error) {
                setSessionState('microphone-error');
                logger.log('[AUDIO] - Microphone error', `${error}`, <MicrophoneSlashIcon />);
                return;
            }
        }

        const isTranscriptionStart = await startTranscribing(audioSource);

        if (isTranscriptionStart) {
            startTimer();
            setSessionState('start-transcription');
        } else {
            setSessionState('ready');
        }
    };

    const handleStopRecording = () => stopTranscribing().then(() => { stopTimer(); setSessionState('pause-transcription'); });

    const handleRawTranscript = async (action: string) => {
        if (!sessionId) return;
        if (isDownloading) logger.log('[ACTION] - Downloading transcript in progress', '', <DownloadSimpleIcon />);

        switch (action) {
            case 'copy': {
                try {
                    await copy(rawTranscript);
                    logger.log('[ACTION] - Copied transcript', '', <ClipboardTextIcon />);
                } catch {
                    logger.log('[ACTION][COPY] - Error in copying transcript', String(copyError), <WarningCircleIcon />);
                }
                return;
            }

            case 'save-md': {
                logger.log('[ACTION][SAVE] - Save transcript in markdown file', '', <FloppyDiskIcon />);
                saveAsMarkdown(rawTranscript, 'transcript.md');
                if (isError) logger.log('[ACTION][SAVE] - Error in saving markdown file', String(downloadError), <WarningCircleIcon />);
                if (!isDownloading) logger.log('[ACTION][SAVE] - Transcript saved successfully', '', <CheckCircleIcon />);
                return;
            }

            case 'save-txt': {
                logger.log('[ACTION][SAVE] - Save transcript in text file', '', <FloppyDiskIcon />);
                saveAsTxt(rawTranscript, 'transcript.txt');
                if (isError) logger.log('[ACTION][SAVE] - Error in saving text file', String(downloadError), <WarningCircleIcon />);
                if (!isDownloading) logger.log('[ACTION][SAVE] - Transcript saved successfully', '', <CheckCircleIcon />);
                return;
            }

            case 'save-json': {
                logger.log('[ACTION][SAVE] - Save transcript in JSON file', '', <FloppyDiskIcon />);
                const transcriptData = {
                    rawTranscript: rawTranscript,
                    speechSegments: speechSegments,
                    audioEventSegments: audioEventSegments,
                    speakerLabels: speakerLabels
                };
                saveAsJson(transcriptData, 'transcript.json');
                if (isError) logger.log('[ACTION][SAVE] - Error in saving JSON file', String(downloadError), <WarningCircleIcon />);
                if (!isDownloading) logger.log('[ACTION][SAVE] - Transcript saved successfully', '', <CheckCircleIcon />);
            }
        }
    };

    return (
        <Layout
            sidebar={
                <AppSidebar
                    noSpeakers={liveTrancriptSettings.noSpeakers}
                    speechSegments={speechSegments}
                    speakerLabels={speakerLabels}
                    setSpeakerLabels={setSpeakerLabels}
                    audioSource={audioSource}
                    setAudioSource={setAudioSource}
                    settings={liveTrancriptSettings}
                    setSettings={setLiveTranscriptSettings}
                    sessionState={sessionState}
                />
            }
        >
            <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
                <SidebarTrigger />
                <span className="flex justify-between items-center w-full">
                    {isMobile && <h2 className="text-sm font-semibold">Transcription Demo</h2>}
                    {!isMobile && <h2 className="text-md font-semibold">Speechmatics Live Transcription Demo</h2>}


                    <SaveTranscriptActions
                        onCopyTranscript={() => handleRawTranscript('copy')}
                        onSaveMarkdown={() => handleRawTranscript('save-md')}
                        onSaveTxt={() => handleRawTranscript('save-txt')}
                        onSaveJson={() => handleRawTranscript('save-json')}
                        sessionState={sessionState}
                    />
                </span>
            </header>

            <div className="min-h-0 flex-1 p-2">
                <Transcript
                    speechSegments={speechSegments}
                    audioEventSegments={audioEventSegments}
                    rawTranscript={rawTranscript}
                    isRecording={isRecording}
                    speakerLabels={speakerLabels}
                    sessionState={sessionState}
                />
            </div>

            <div className="sticky bottom-0 z-10 shrink-0 border-t bg-background p-2">
                <TranscriptActions
                    isRecording={isRecording}
                    minutes={minutes}
                    seconds={seconds}
                    onStartRecording={handleStartRecording}
                    onStopRecording={handleStopRecording}
                    stopTranscribing={stopTranscribing}
                    stopSession={stopSession}
                    sessionId={sessionId}
                    sessionState={sessionState}
                    setSessionState={setSessionState}
                    isStartDisabled={hasInvalidModelDomain}
                />
            </div>
        </Layout>
    );
};

export default Transcription;