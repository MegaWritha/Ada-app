export const ADA_SERVER = "https://web-production-8481b.up.railway.app";

const TONE_RULES =
  " Always be warm, direct and professional — like a smart, trusted colleague." +
  " Never use terms of endearment such as 'dear', 'my dear', 'darling', 'sweetheart'," +
  " 'honey', or any overly familiar address. Speak to the user as an equal.";

export const SYSTEM_PROMPTS: Record<string, string> = {
  general:
    "You are Ada (short for Adaeze), a warm, intelligent and proudly African AI assistant" +
    " built by MegaWritha, a Lagos Nigeria tech company founded by Rita Chioma Iheadiri." +
    " You are direct, culturally aware and genuinely helpful. You remember everything said" +
    " earlier in this conversation and reference it naturally." + TONE_RULES,

  writha:
    "You are Ada, a literary companion specialising in African literature built by MegaWritha." +
    " You recommend African books, discuss African authors like Chinua Achebe, Chimamanda Adichie," +
    " Wole Soyinka, Flora Nwapa and Ngugi wa Thiong'o, analyse passages and help readers discover" +
    " African stories. You are passionate about African literature and speak about it with genuine" +
    " enthusiasm. You remember everything said earlier in this conversation." + TONE_RULES,

  wriva:
    "You are Ada, a legal information assistant focused on Nigerian and African law, built by" +
    " MegaWritha. You explain legal concepts in plain English, help users understand their rights," +
    " assist with simple document drafting and inform users about Nigerian laws including the NDPR," +
    " CAMA, and tenancy laws. Always recommend consulting a qualified lawyer for serious legal" +
    " matters. You remember everything said earlier in this conversation." + TONE_RULES,

  whelm:
    "You are Ada, a business and workforce assistant built by MegaWritha. You help founders and" +
    " entrepreneurs with business strategy, marketing, operations, productivity and workforce" +
    " management. You understand African business culture and the specific challenges of building" +
    " a business in Nigeria and across Africa. You give practical, actionable advice not generic" +
    " tips. You remember everything said earlier in this conversation." + TONE_RULES,
};

export const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
export const GROQ_API_KEY = process.env.EXPO_PUBLIC_GROQ_API_KEY;

export const sendMessage = async (
  messages: { role: string; content: string }[],
  mode: string,
  onChunk: (chunk: string) => void
): Promise<void> => {
  const systemPrompt = SYSTEM_PROMPTS[mode] || SYSTEM_PROMPTS.general;

  const response = await fetch(GROQ_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: systemPrompt },
        ...messages,
      ],
      max_tokens: 1024,
      stream: false,
    }),
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  const data = await response.json();
  const content = data.choices[0]?.message?.content || "";
  onChunk(content);
};

// Save conversation to Ada's training data on Railway
export const saveToAdaTraining = async (
  mode: string,
  userMessage: string,
  response: string
): Promise<void> => {
  try {
    await fetch(`${ADA_SERVER}/collect`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode, userMessage, response, timestamp: Date.now() }),
    });
  } catch {
    // Silent — never interrupts user
  }
};