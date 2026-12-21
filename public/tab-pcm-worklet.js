// Runs on the audio rendering thread, separate from UI thread. 
// Each process() call reads an audio block, averages the first two 
// channels into mono, and accumulates a 1600 sample. 
// It then transfers the PMC chunk to the main thread and starts a fresh chunk. 
// The output is filled with silence so captured audio isn't played back.

// Worklet helps keep real-time audio processing off the main thread.
// It avoids competing with UI updates and reduces the risk of audio 
// glitches when the UI is busy.

const CHUNK_SIZE = 1600;

class PcmCaptureProcessor extends AudioWorkletProcessor {
    constructor() {
        super();
        this.chunk = new Float32Array(CHUNK_SIZE);
        this.offset = 0;
    }

    process(inputs, outputs) {
        const channels = inputs[0] ?? [];

        for (const output of outputs[0] ?? []) {
            output.fill(0);
        }

        const left = channels[0];
        if (!left) return true;

        const right = channels[1];
        for (let index = 0; index < left.length; index += 1) {
            this.chunk[this.offset] = right
                ? (left[index] + right[index]) / 2
                : left[index];
            this.offset += 1;

            if (this.offset === CHUNK_SIZE) {
                const chunk = this.chunk;
                this.port.postMessage(chunk, [chunk.buffer]); // Where it sends the chunk
                this.chunk = new Float32Array(CHUNK_SIZE);
                this.offset = 0;
            }
        }

        return true;
    }
}

registerProcessor("pcm-capture", PcmCaptureProcessor);
