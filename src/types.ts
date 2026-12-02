import type { SpeechStateExternalEvent } from "speechstate";
import type { AnyActorRef } from "xstate";

// ===============================
// 🔸 CORE QUESTION TYPES
// ===============================

export interface CoreQuestion {
  id: string;
  preface?: string;
  text: string;
  explanation?: string;
  sub?: string;
  example?: string;
  category: string;
  secondaryCategories?: string[];
}

// ===============================
// 🔸 ANALYSIS TYPES
// ===============================

export interface SLIAnalysis {
  score: number;
  body: number;
  mind: number;
  space: number;
  awareness: number;
  confidence: number;
  reasoning: string;
}

export interface CFIAnalysis {
  score: number;
  conceptual_terms: number;
  experiential_terms: number;
  confidence: number;
  reasoning: string;
}

export interface EAIAnalysis {
  score: number;
  experienced: boolean;
  depth: string;
  confidence: number;
  reasoning: string;
}

export interface DatasetBAnalysis {
  score: number;
  imagery: string[];
  emotionalValence: string;
  bodySensations: string[];
  memoryType: string;
  confidence: number;
  reasoning: string;
}

export type QuestionAnalysis = SLIAnalysis | CFIAnalysis | EAIAnalysis | DatasetBAnalysis;

// ===============================
// 🔸 USER PROFILE
// ===============================

export interface UserProfile {
  answers?: Array<{
    question: string;
    answer: string;
    questionId: string;
    number: number | null;
    timestamp: string;
    analysis: QuestionAnalysis;
  }>;
  completedQuestions?: string[];
  sessionStartTime?: string;
  sessionEndTime?: string;
  analysis?: Array<{
    questionId: string;
    scores: any;
  }>;
}

// ===============================
// 🔸 MESSAGE TYPES
// ===============================

export interface Message {
  role: "assistant" | "user" | "system";
  content: string;
  timestamp?: string;
  metadata?: {
    questionId?: string;
    category?: string;
    analysis?: any;
  };
}

// ===============================
// 🔸 DM CONTEXT
// ===============================

export interface DMContext {
  spstRef: AnyActorRef;
  lastResult: string;
  informationState: { latestMove: string };
  messages: Message[];
  coreQuestions: CoreQuestion[];
  currentQuestionIndex: number;
  userProfile: UserProfile;
  noinputCounter: number;
  temperature: number;
  currentModel: string;
  top_k: number;
  lastLLMReply?: string;
  recordingTimer?: any;
  currentResponse?: string;
  timerExpired: boolean;
  interimResponses?: string[];
  llmFailed?: boolean;
  isAskingForHelp?: boolean;
  isNoInput?: boolean;
}

// ===============================
// 🔸 EVENT TYPES
// ===============================

export type DMEvents =
  | SpeechStateExternalEvent
  | { type: "CLICK" }
  | { type: "SAYS"; value: string; answer?: string }
  | { type: "NEXT_MOVE"; value: string }
  | { type: "DONE" }
  | { type: "NEXT_QUESTION" }
  | { type: "QUESTIONS_COMPLETED" }
  | { type: "TIMER_EXPIRED" };

// ===============================
// 🔸 CONSTANTS
// ===============================

// // TEST
// export const CORE_QUESTIONS: CoreQuestion[] = [
//   {
//     id: "Q1",
//     preface: "",
//     text: "Where do you feel your 'me' most?",
//     explanation: "",
//     sub: "1: not located or very open / 10: clearly located in the body or head",
//     example: "7 - It feels like it is in my head.",
//     category: "SFI"
//   },
// ];

export const CORE_QUESTIONS: CoreQuestion[] = [
  {
    id: "Q1",
    preface: "Sometimes the sense of 'me' can feel located somewhere, like in the body or head. Other times it can feel more open or not clearly located.",
    text: "Where does the sense of 'me' seem to be located in your experience?",
    explanation: "Rate from 1 to 10. One means not located or very open. Ten means clearly located in the body or head. Say the number and explain.",
    sub: "1: not located or very open / 10: clearly located in the body or head",
    example: "7 - It feels like it is in my head.",
    category: "SFI"
  },
  {
    id: "Q2",
    preface: "Sometimes it can feel like there is a center or an 'observer' that is aware of thoughts and experiences.",
    text: "Does it feel like there is a center or an observer that is aware of your experience?",
    explanation: "Rate from 1 to 10. One means no clear observer or center. Ten means a very clear observer or center. Say the number and explain.",
    sub: "1: no clear observer or center / 10: very clear observer or center",
    example: "6 - It feels like something is watching my thoughts.",
    category: "SFI"
  },
  {
    id: "Q3",
    preface: "The sense of 'me' can feel more or less solid.",
    text: "How solid or real does the sense of 'me' feel?",
    explanation: "Rate from 1 to 10. One means very light or unclear. Ten means very solid and definite. Say the number and explain.",
    sub: "1: very light or unclear / 10: very solid and definite",
    example: "8 - It feels very real and stable.",
    category: "SFI"
  },
  {
    id: "Q4",
    preface: "Sometimes experience stays as it is, and sometimes it quickly turns into thinking or explaining.",
    text: "When something happens, how much does it turn into thinking or explaining?",
    explanation: "Rate from 1 to 10. One means not much, it stays as direct experience. Ten means it quickly becomes thinking. Say the number and explain.",
    sub: "1: stays as direct experience / 10: quickly becomes thinking",
    example: "7 - I quickly start thinking about what it means.",
    category: "COI"
  },
  {
    id: "Q5",
    preface: "We can relate to experience directly, or through ideas about what it means.",
    text: "How much do you find yourself interpreting or making sense of your experience?",
    explanation: "Rate from 1 to 10. One means very little. Ten means very much. Say the number and explain.",
    sub: "1: very little / 10: very much",
    example: "6 - I often try to understand what things mean.",
    category: "COI"
  },
  {
    id: "Q6",
    preface: "Sometimes the sense of 'me' is closely connected to inner language, like words or silent descriptions.",
    text: "How much does your sense of 'me' depend on inner language or words?",
    explanation: "Rate from 1 to 10. One means not much at all. Ten means very much. Say the number and explain.",
    sub: "1: not much at all / 10: very much",
    example: "5 - I often describe things to myself in words.",
    category: "COI"
  },
  {
    id: "Q7",
    preface: "Thoughts and feelings can either pull us in, or pass more freely.",
    text: "When thoughts or feelings arise, how much do you get drawn into them?",
    explanation: "Rate from 1 to 10. One means not much, they pass easily. Ten means very much, you get caught in them. Say the number and explain.",
    sub: "1: they pass easily / 10: I get caught in them",
    example: "7 - I often get pulled into my thoughts.",
    category: "EAI"
  },
  {
    id: "Q8",
    preface: "Sometimes emotions can feel like something we experience, and other times like who we are.",
    text: "When strong emotions arise, how much do they feel like 'you'?",
    explanation: "Rate from 1 to 10. One means not at all, they feel separate. Ten means completely, they feel like you. Say the number and explain.",
    sub: "1: feel separate / 10: feel like me",
    example: "8 - Strong emotions feel like part of me.",
    category: "EAI"
  },
  {
    id: "Q9",
    preface: "The sense of 'me' can sometimes feel very present, and sometimes more quiet or in the background.",
    text: "Have you experienced moments where the sense of 'me' becomes less present?",
    explanation: "Rate from 1 to 10. One means not at all. Ten means very clearly. Say the number and explain.",
    sub: "1: not at all / 10: very clearly",
    example: "4 - Sometimes it fades into the background.",
    category: "EAI"
  },
  {
    id: "Q10",
    preface: "Sometimes the sense of 'me' can be described as an image, shape, or symbol.",
    text: "If your sense of 'me' had a form, what would it be like?",
    explanation: "Rate from 1 to 10. One means a very simple or vague image. Ten means a very clear and emotionally rich image. Say the number and describe it.",
    sub: "1: simple or vague / 10: clear and emotionally rich",
    example: "8 - A warm glowing light in my chest.",
    category: "DatasetB"
  }
];