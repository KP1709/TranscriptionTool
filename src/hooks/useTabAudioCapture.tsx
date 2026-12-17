import { useCallback, useEffect, useRef, useState } from "react";
import { logger } from "@/lib/logger";
import { XCircleIcon } from "@phosphor-icons/react";

interface TabAudioCapture {
    stream: MediaStream;
    context: AudioContext;
    source: MediaStreamAudioSourceNode;
    processor: AudioWorkletNode;
    mute: GainNode;
    onShareEnded: () => void;
}

const useTabAudioCapture = (
    sendAudio: (audio: Float32Array<ArrayBuffer>) => void,
    sampleRate: number
) => {
    const [isRecording, setIsRecording] = useState(false);
    const captureRef = useRef<TabAudioCapture | null>(null);
    const pendingStreamRef = useRef<MediaStream | null>(null);

    const stop = useCallback(async () => {
        const capture = captureRef.current;
        const pendingStream = pendingStreamRef.current;
        captureRef.current = null;
        pendingStreamRef.current = null;

        if (capture) {
            capture.stream.getVideoTracks().forEach((track) => {
                track.removeEventListener("ended", capture.onShareEnded);
            });
            capture.processor.port.onmessage = null;
            capture.source.disconnect();
            capture.processor.disconnect();
            capture.mute.disconnect();
        }

        (capture?.stream ?? pendingStream)?.getTracks().forEach((track) => track.stop());

        if (capture && capture.context.state !== "closed") {
            await capture.context.close();
        }

        setIsRecording(false);
    }, []);

    const prepare = useCallback(async () => {
        const capture = captureRef.current;
        const pendingStream = pendingStreamRef.current;
        const hasLiveCapture = capture?.stream.getAudioTracks()
            .some((track) => track.readyState === "live") ?? false;
        const hasLivePendingStream = pendingStream?.getAudioTracks()
            .some((track) => track.readyState === "live") ?? false;

        if (hasLiveCapture || hasLivePendingStream) return;

        // Request display capture before any awaits to preserve the user gesture.
        const streamPromise = navigator.mediaDevices.getDisplayMedia({
            video: true,
            audio: true
        });

        if (capture || pendingStream) {
            await stop();
        }

        const stream = await streamPromise;
        if (stream.getAudioTracks().length === 0) {
            stream.getTracks().forEach((track) => track.stop());
            throw new Error("No tab audio was shared. Enable tab audio sharing and try again.");
        }

        pendingStreamRef.current = stream;
    }, [stop]);

    const resume = useCallback(async () => {
        const capture = captureRef.current;
        if (!capture) {
            throw new Error("Tab audio capture is not available to resume.");
        }

        await capture.context.resume();
        capture.source.connect(capture.processor);
        setIsRecording(true);
    }, []);

    const start = useCallback(async () => {
        if (captureRef.current) {
            await resume();
            return;
        }

        const stream = pendingStreamRef.current;
        if (!stream) {
            throw new Error("Tab audio must be selected before capture can start.");
        }

        let context: AudioContext | null = null;
        try {
            context = new AudioContext({ sampleRate });
            if (context.sampleRate !== sampleRate) {
                throw new Error(`Audio capture requires a ${sampleRate} Hz audio context.`);
            }

            await context.audioWorklet.addModule(
                new URL("tab-pcm-worklet.js", document.baseURI).toString()
            );

            const source = context.createMediaStreamSource(stream);
            const processor = new AudioWorkletNode(context, "pcm-capture", {
                numberOfInputs: 1,
                numberOfOutputs: 1,
                outputChannelCount: [1]
            });
            const mute = context.createGain();
            mute.gain.value = 0;
            processor.port.onmessage = (event: MessageEvent<Float32Array>) => {
                sendAudio(new Float32Array(event.data));
            };

            source.connect(processor);
            processor.connect(mute);
            mute.connect(context.destination);
            await context.resume();

            const capture: TabAudioCapture = {
                stream,
                context,
                source,
                processor,
                mute,
                onShareEnded: () => {
                    if (captureRef.current !== capture) return;
                    stop().catch((error) => {
                        const message = error instanceof Error ? error.message : String(error);
                        logger.log("[AUDIO][TAB] - Unable to release ended tab capture", message, <XCircleIcon />);
                    });
                }
            };

            captureRef.current = capture;
            pendingStreamRef.current = null;
            stream.getVideoTracks().forEach((track) => {
                track.addEventListener("ended", capture.onShareEnded);
            });
            setIsRecording(true);
        } catch (error) {
            pendingStreamRef.current = null;
            stream.getTracks().forEach((track) => track.stop());
            if (context && context.state !== "closed") {
                await context.close();
            }
            throw error;
        }
    }, [resume, sampleRate, sendAudio, stop]);

    const pause = useCallback(async () => {
        const capture = captureRef.current;
        if (!capture || !isRecording) return;

        capture.source.disconnect();
        await capture.context.suspend();
        setIsRecording(false);
    }, [isRecording]);

    useEffect(() => {
        return () => {
            stop().catch((error) => {
                const message = error instanceof Error ? error.message : String(error);
                logger.log("[AUDIO][TAB] - Unable to release tab capture on cleanup", message, <XCircleIcon />);
            });
        };
    }, [stop]);

    return {
        isRecording,
        prepare,
        start,
        pause,
        stop
    };
};

export default useTabAudioCapture;
