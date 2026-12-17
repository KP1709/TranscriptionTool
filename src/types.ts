export interface TranscriptSettingsType {
    model: 'standard' | 'enhanced';
    outputLocale: 'en-GB' | 'en-US';
    maxDelay: number;
    domain: 'general' | 'medical' | 'finance';
    isFilterWordsRemoved: boolean;
    noSpeakers: number;
    speakerSensitivity: number;
    isPartialTranscriptShown: boolean;
    hideCurseWords: boolean;
    audioEvents: AudioEvent[];
}

export type AudioEvent = 'applause' | 'music' | 'laughter';

export type AudioSource = 'microphone' | 'tab';

export interface TranscriptSegment {
    id: string;
    speaker: string;
    text: string;
    timestamp: number;
    partialText?: string | null;
}

export interface AudioEventSegment {
    id: string;
    event: AudioEvent;
    timestamp: number;
}

export type SessionState =
    | 'ready'
    | 'activate'
    | 'microphone-error'
    | 'start-transcription'
    | 'pause-transcription'
    | 'stop-transcription';
