declare module "tesseract.js" {
  interface LoggerMessage {
    status: string;
    progress: number;
    loaded?: number;
  }

  interface RecognizeResult {
    data: {
      text: string;
      words: Array<{ text: string; confidence: number }>;
      lines: Array<{ text: string; confidence: number }>;
      paragraphs: Array<{ text: string; confidence: number }>;
    };
  }

  interface WorkerOptions {
    logger?: (m: LoggerMessage) => void;
  }

  export function createWorker(
    lang?: string,
    oem?: number,
    options?: WorkerOptions
  ): Promise<{
    recognize: (image: string) => Promise<RecognizeResult>;
    terminate: () => Promise<void>;
  }>;

  export function setLogging(logging: boolean): void;
}
