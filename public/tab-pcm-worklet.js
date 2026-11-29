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
                this.port.postMessage(chunk, [chunk.buffer]);
                this.chunk = new Float32Array(CHUNK_SIZE);
                this.offset = 0;
            }
        }

        return true;
    }
}

registerProcessor("pcm-capture", PcmCaptureProcessor);
