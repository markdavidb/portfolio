export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export const MAX_QUESTION_LENGTH = 1500;
export const MAX_REPLY_LENGTH = 8000;
export const MAX_CHAT_MESSAGES = 9;
