import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ScreenRecording {
    private stream?: MediaStream;
  private recorder?: MediaRecorder;
  private chunks: Blob[] = [];
  onStateChange?: (isRecording: boolean) => void;

  async startRecording(): Promise<void> {

    if (!navigator.mediaDevices?.getDisplayMedia) {
      throw new Error('Screen recording is not supported in this browser.');
    }

    this.stream = await navigator.mediaDevices.getDisplayMedia({
      video: true,
      audio: true
    });

    this.chunks = [];

    this.recorder = new MediaRecorder(this.stream, {
      mimeType: MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm'
    });

    this.recorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        this.chunks.push(event.data);
      }
    };

    this.recorder.start(1000);
    this.onStateChange?.(true);

    this.stream.getVideoTracks()[0].onended = () => {
      this.stopRecording().then((blob) => {
        if (blob) {
          this.downloadRecording(blob);
        }
      });
    };
  }

  async stopRecording(): Promise<Blob | null> {

    if (!this.recorder || this.recorder.state === 'inactive') {
      this.onStateChange?.(false);
      return null;
    }

    return new Promise((resolve) => {

      this.recorder!.onstop = () => {

        const blob = new Blob(this.chunks, {
          type: this.recorder!.mimeType || 'video/webm'
        });

        this.stream?.getTracks().forEach(track => track.stop());

        this.stream = undefined;
        this.recorder = undefined;
        this.chunks = [];
        this.onStateChange?.(false);

        resolve(blob);
      };

      this.recorder!.stop();
    });
  }

  downloadRecording(blob: Blob): void {

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `screen-recording-${Date.now()}.webm`;

    link.click();

    URL.revokeObjectURL(url);
  }
}
