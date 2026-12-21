import { useCallback, useEffect, useRef, useState } from "react";
import { useRealtimeTranscription, useRealtimeEventListener, } from "@speechmatics/real-time-client-react";
import { usePCMAudioRecorderContext, usePCMAudioListener, } from "@speechmatics/browser-audio-input-react";
import { logger } from "@/lib/logger";
import useTabAudioCapture from "@/hooks/useTabAudioCapture";
import type { AudioEvent, AudioEventSegment, AudioSource, TranscriptSegment, TranscriptSettingsType } from "@/types";
import {
    CheckCircleIcon,
    InfoIcon,
    PauseCircleIcon,
    PlayCircleIcon,
    PlugsConnectedIcon,
    PlugsIcon,
    StopCircleIcon,
    UserSoundIcon,
    WarningIcon,
    XCircleIcon
} from "@phosphor-icons/react";
import audioEventsIcon from "@/lib/audioEvents";

const SAMPLE_RATE = 16000;

const useLiveTranscript = (liveTranscriptSettings: TranscriptSettingsType) => {
    const [speechSegments, setSegments] = useState<TranscriptSegment[]>([]);
    const [audioEventSegments, setAudioEventSegments] = useState<AudioEventSegment[]>([]);
    const currentSpeakerRef = useRef("Unknown");
    const forceNewTranscriptSegmentRef = useRef(false);
    const [currentSpeaker, setCurrentSpeaker] = useState("Unknown");
    const {
        hideCurseWords,
        audioEvents,
    } = liveTranscriptSettings;

    const {
        startTranscription,
        stopTranscription,
        sendAudio,
        socketState,
        sessionId
    } = useRealtimeTranscription();

    const {
        startRecording,
        stopRecording,
        isRecording: isMicrophoneRecording
    } = usePCMAudioRecorderContext();

    const {
        isRecording: isTabRecording,
        prepare: prepareTabCapture,
        start: startTabCapture,
        pause: pauseTabCapture,
        stop: stopTabCapture
    } = useTabAudioCapture(sendAudio, SAMPLE_RATE);

    const activeSourceRef = useRef<AudioSource | null>(null);
    const isRecording = isMicrophoneRecording || isTabRecording;

    useEffect(() => {
        if (!socketState) return;
        const icon = socketState === 'open' ? <PlugsConnectedIcon /> : <PlugsIcon />;
        logger.log('[SPEECHMATICS][SocketState]', `Status:${socketState}`, icon);
    }, [socketState]);

    useEffect(() => {
        if (!sessionId) return;
        logger.log('[SPEECHMATICS][SessionId]', `Session id:${sessionId}`, <PlugsConnectedIcon />);
    }, [sessionId]);

    useRealtimeEventListener("receiveMessage", (event) => {
        const message = event.data;
        if (!message) return;

        switch (message.message) {
            case "RecognitionStarted":
                logger.log("[SPEECHMATICS][RecognitionStarted]", '', <PlugsConnectedIcon />);
                break;
            case "AudioAdded":
                // logger.log("[SPEECHMATICS][AudioAdded]");
                break;
            case "Error":
                logger.log("[SPEECHMATICS][Error]", `${message.reason}`, <XCircleIcon />);
                break;
            case "Warning":
                logger.log("[SPEECHMATICS][Warning]", `${message.reason}`, <WarningIcon />);
                break;
            case "Info":
                logger.log("[SPEECHMATICS][Info]", `${message.reason}`, <InfoIcon />);
                break;
            case "EndOfTranscript":
                logger.log("[SPEECHMATICS][EndOfTranscript]", '', <InfoIcon />);
                break;

            case "AddTranscript": {
                const detectedSpeaker =
                    message.results?.[0]?.alternatives?.[0]?.speaker;

                const speaker = detectedSpeaker ?? currentSpeakerRef.current;

                if (detectedSpeaker) {
                    currentSpeakerRef.current = detectedSpeaker;
                    setCurrentSpeaker(detectedSpeaker);
                }

                const isProfanity = message.results?.[0]?.alternatives?.[0].tags?.includes('profanity');
                const text = isProfanity && hideCurseWords ? '*****' : message.metadata.transcript.trim();

                const startsNewSegment = forceNewTranscriptSegmentRef.current;
                if (startsNewSegment) forceNewTranscriptSegmentRef.current = false;

                setSegments(prev => {
                    if (!text) return prev;

                    const completedSegments = prev.map(segment => ({ ...segment, partialText: null }));
                    const lastSegment = completedSegments[completedSegments.length - 1];

                    // Extend current turn if same speaker
                    if (lastSegment?.speaker === speaker && !startsNewSegment) {
                        return [...completedSegments.slice(0, -1),
                        { ...lastSegment, text: `${lastSegment.text} ${text}`.trim(), isFinal: false, partialText: null }
                        ];
                    }

                    // Speaker changed -> start a new turn.
                    logger.log("[SPEECHMATICS][AddTranscript]", `Detected speaker change: ${speaker}`, <UserSoundIcon />);
                    return [...completedSegments, {
                        speaker,
                        text,
                        timestamp: message.metadata.start_time,
                        id: crypto.randomUUID(),
                        isFinal: true,
                        partialText: null
                    }];
                });
                break;
            }

            case "AddPartialTranscript": {
                setSegments(prev => {
                    if (prev.length === 0) return prev;
                    const lastSegment = prev.length - 1;

                    const last = prev[lastSegment];
                    if (!last) return prev;

                    return prev.map((segment, index) => ({
                        ...segment,
                        partialText: index === lastSegment ? message.metadata.transcript : null
                    }));
                });
                break;
            }

            case "AudioEventStarted": {
                if (!audioEvents.length) break;
                const eventType = message.event.type as AudioEvent;
                logger.log("[SPEECHMATICS][AudioEventStarted]", `Detected ${eventType}`,
                    audioEventsIcon(eventType).icon);
                if (audioEvents.includes(eventType)) {
                    forceNewTranscriptSegmentRef.current = true;

                    // To group together consecutive audio events of the same type
                    const id = `${eventType}-${message.event.start_time}`;
                    setAudioEventSegments((prev) => prev.some((segment) => segment.id === id)
                        ? prev
                        : [...prev, { id, event: eventType, timestamp: message.event.start_time }]);
                }
                break;
            }

            case "AudioEventEnded": {
                if (!audioEvents.length) break;
                logger.log("[SPEECHMATICS][AudioEventEnded]", `${message.event.type} ended`,
                    audioEventsIcon(message.event.type as AudioEvent).icon);
                break;
            }
        }
    });

    // Send microphone audio to Speechmatics
    // Make sure audio is sent as Float32Array
    usePCMAudioListener((audio) => {
        const audioFloat32ArrayCopy = new Float32Array(audio);
        sendAudio(audioFloat32ArrayCopy);
    });

    const start = useCallback(async (source: AudioSource) => {
        const {
            audioEvents,
            domain,
            isFilterWordsRemoved,
            isPartialTranscriptShown,
            maxDelay,
            model,
            noSpeakers,
            outputLocale,
            speakerSensitivity
        } = liveTranscriptSettings;

        try {
            if (isRecording) {
                logger.log('[AUDIO] - Recording already active', '', <InfoIcon />);
                return true;
            }

            source === "tab" ? await prepareTabCapture() : await stopTabCapture();

            if (!sessionId) {
                logger.log('[SERVER][Token]', 'Generating token', <InfoIcon />);
                const response = await fetch(
                    import.meta.env.VITE_JWT_TOKEN_URL
                    // 'http://localhost:3001/api/speechmatics-token' <-- Local server
                );

                if (!response.ok) {
                    logger.log('[SERVER][Token]', 'Token request failed', <XCircleIcon />);
                    throw new Error(`Token request failed with status ${response.status}`);
                }

                const { jwt } = await response.json();

                if (!jwt) {
                    logger.log('[SERVER][Token]', 'Token not valid or generated', <XCircleIcon />);
                    throw new Error("Token was not returned by the server.");
                }
                logger.log('[SERVER][Token]', 'Token generated successfully', <CheckCircleIcon />);

                await startTranscription(jwt, {
                    audio_events_config: { types: audioEvents },
                    transcription_config: {
                        model,
                        max_delay: maxDelay,
                        language: "en",
                        output_locale: outputLocale,
                        enable_partials: isPartialTranscriptShown,
                        diarization: "speaker",
                        domain: domain === 'general' ? undefined : domain,
                        transcript_filtering_config: {
                            "remove_disfluencies": isFilterWordsRemoved,
                        },
                        speaker_diarization_config: {
                            speaker_sensitivity: speakerSensitivity,
                            max_speakers: noSpeakers
                        },
                    },
                    audio_format: {
                        type: "raw",
                        encoding: "pcm_f32le",
                        sample_rate: SAMPLE_RATE,
                    },
                });

                logger.log('[SPEECHMATICS] - Session started', '', <PlugsConnectedIcon />);
            }

            if (source === "microphone") {
                await startRecording({
                    recordingOptions: { sampleRate: SAMPLE_RATE }
                });
                activeSourceRef.current = "microphone";
            } else {
                await startTabCapture();
                activeSourceRef.current = "tab";
            }

            logger.log("[AUDIO] - Recording started", '', <PlayCircleIcon />);
            return true;
        } catch (err) {
            if (source === "tab") {
                await stopTabCapture().catch((cleanupError) => {
                    const message = cleanupError instanceof Error ? cleanupError.message : String(cleanupError);
                    logger.log('[AUDIO][TAB] - Unable to clean up failed tab capture', message, <XCircleIcon />);
                });
            }
            const errorMessage = err instanceof Error ? err.message : String(err);
            logger.log('[SPEECHMATICS][START] - Failed to start transcription', errorMessage, <XCircleIcon />);
            return false;
        }
    }, [
        sessionId,
        isRecording,
        startTranscription,
        startRecording,
        prepareTabCapture,
        startTabCapture,
        stopTabCapture,
        liveTranscriptSettings
    ]);

    const stop = useCallback(async () => {
        if (!isRecording) {
            logger.log('[AUDIO] - Recording already stopped', '', <InfoIcon />);
            return;
        }

        if (activeSourceRef.current === "microphone") {
            stopRecording();
        } else if (activeSourceRef.current === "tab") {
            await pauseTabCapture();
        }
        activeSourceRef.current = null;
        logger.log("[AUDIO] - Recording paused", '', <PauseCircleIcon />);
    }, [isRecording, pauseTabCapture, stopRecording]);

    const stopSession = useCallback(async () => {
        if (activeSourceRef.current === "microphone" || isMicrophoneRecording) {
            stopRecording();
        }
        activeSourceRef.current = null;
        await stopTabCapture().catch((error) => {
            const message = error instanceof Error ? error.message : String(error);
            logger.log('[AUDIO][TAB] - Unable to stop tab capture', message, <XCircleIcon />);
        });
        logger.log("[AUDIO] - Recording stopped", '', <StopCircleIcon />);

        await stopTranscription()
            .then(() => logger.log('[SPEECHMATICS] - Session stopped', '', <CheckCircleIcon />))
            .catch(() => logger.log('[SPEECHMATICS] - Session not stopped successfully', '', <XCircleIcon />));
    }, [isMicrophoneRecording, stopRecording, stopTabCapture, stopTranscription]);

    return {
        socketState,
        stop,
        stopSession,
        start,
        isRecording,
        speechSegments,
        audioEventSegments,
        currentSpeaker,
        sessionId
    };
};

export default useLiveTranscript;