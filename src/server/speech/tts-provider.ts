export type TextToSpeechProvider = { synthesize(input: { text: string }): Promise<never> };
export const textToSpeechProvider: TextToSpeechProvider = { async synthesize() { throw new Error("TEXT_TO_SPEECH_NOT_IMPLEMENTED"); } };
