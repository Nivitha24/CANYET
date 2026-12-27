export interface MentorMessage {
  role: "user" | "assistant";
  content: string;
}

export interface MentorRequest {
  book_title: string;
  chapter_title: string;
  passage: string;
  question: string;
  history: MentorMessage[];
}

export interface MentorResponse {
  success: boolean;
  answer: string;
  model: string;
  finish_reason?: string;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

const API_URL = "";

export async function askMentor(
  request: MentorRequest
): Promise<MentorResponse> {
  const response = await fetch(`${API_URL}/api/mentor/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(request),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || `CANYET API error: ${response.status}`
    );
  }

  if (!data.success || !data.answer) {
    throw new Error("CANYET Mentor returned an empty response.");
  }

  return data as MentorResponse;
}
