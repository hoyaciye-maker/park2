export type GenerationMode = 'picturebook' | 'image' | 'interactive';

export interface Scene {
  pageNumber: number;
  text: string;
  imagePrompt: string;
  imageData?: string; // base64 encoded image
  imageLoading?: boolean;
  imageError?: boolean;
}

export interface Story {
  title: string;
  subtitle?: string;
  scenes: Scene[];
}

export interface StoryChoice {
  id: string;
  text: string;
  emoji?: string;
}

export interface InteractiveSegment {
  narrative: string;
  imagePrompt?: string;
  imageData?: string;
  choices: StoryChoice[];
  isEnding: boolean;
  turnNumber: number;
}

export interface GenerationState {
  isLoading: boolean;
  loadingMessage: string;
  error: string | null;
  progress?: number; // 0-100
}

export type AppView = 'input' | 'picturebook' | 'image' | 'interactive';

export interface GeneratedImage {
  imageData: string;
  prompt: string;
  title?: string;
}
