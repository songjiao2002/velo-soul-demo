// Transfer mono PCM in small batches. Never play the microphone through the speakers.
class SoulMicProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    // One or more full 10 ms RNNoise windows, aligned to a render quantum.
    this.batchSize = Math.ceil(sampleRate * .01 / 128) * 128;
    this.buffer = new Float32Array(this.batchSize);
    this.offset = 0;
  }
  process(inputs) {
    const channel = inputs[0]?.[0];
    if (channel) for (const sample of channel) {
      this.buffer[this.offset++] = sample;
      if (this.offset === this.buffer.length) {
        this.port.postMessage(this.buffer, [this.buffer.buffer]);
        this.buffer = new Float32Array(this.batchSize); this.offset = 0;
      }
    }
    return true;
  }
}
registerProcessor('soul-mic', SoulMicProcessor);
