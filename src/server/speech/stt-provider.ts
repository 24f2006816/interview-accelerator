export type SpeechToTextProvider = { transcribe(input: { audioPath: string }): Promise<never> };
export const speechToTextProvider: SpeechToTextProvider = { async transcribe() { throw new Error("SPEECH_TO_TEXT_NOT_IMPLEMENTED"); } };
