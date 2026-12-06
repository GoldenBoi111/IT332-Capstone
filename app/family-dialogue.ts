// Each row after the opening is ordered like the reply options in the previous turn.
export const familyDialogue = [
  [
    {
      speaker: "Caller",
      scene: "Please, can you hear me? There's been an accident. I need money right now.",
      context: "The caller sounds like a relative. You hear sirens in the distance.",
      clip: "emergency",
    },
  ],
  [
    {
      speaker: "Caller",
      scene: "Please don't tell anyone. I don't have much time.",
      context: "When you offer to help, the caller asks you to keep the request secret.",
      clip: "followup",
    },
    {
      speaker: "Caller",
      scene: "I can't explain right now. Please, just listen to me.",
      context: "You ask where they are. The caller avoids the question.",
      clip: "caller-details",
    },
    {
      speaker: "Caller",
      scene: "Wait, please. Don't hang up.",
      context: "Just before you end the call, the caller tries to keep you on the line.",
      clip: "caller-callback",
    },
  ],
  [
    {
      speaker: "Your relative",
      scene: "I'm okay. I never asked you to send anything.",
      context: "Before sending money, you call the number you already had saved.",
      clip: "relative-payment",
    },
    {
      speaker: "Your relative",
      scene: "They just called to check on me. I'm okay.",
      context: "Your other family member checks in. You then reach your relative directly.",
      clip: "relative-family",
    },
    {
      speaker: "Caller",
      scene: "See? It's me. I really need your help.",
      context: "The caller switches to video. Red and blue lights reflect off their face.",
      clip: "caller-video",
    },
  ],
  [
    {
      speaker: "Your relative",
      scene: "Thanks for checking on me. I'm glad you saved the details.",
      clip: "end-report",
    },
    {
      speaker: "Your relative",
      scene: "I'd leave that number alone. Save it with the other details.",
      clip: "end-callback",
    },
    {
      speaker: "Your relative",
      scene: "Before you delete anything, save the messages in case you need them.",
      clip: "end-delete",
    },
  ],
] as const;

export const familyVideoTurn = {
  prompt: "What do you say after seeing the video?",
  choices: [
    "I'll call your saved number. If this doesn't check out, I'll save the details and report it.",
    "I'm going to ring you back on this same number.",
    "I can see you now. I'll delete the earlier messages.",
  ],
  feedback: [
    "A saved number gives you an independent way to check the story. Keep the messages if your relative confirms the call was fake.",
    "Calling the same number puts you back in touch with the person who made the request. Call your relative on a number you already know.",
    "A convincing video can be fabricated. Keep the earlier messages and confirm the request through a trusted contact.",
  ],
  takeaway: "Verify the request through a trusted contact and save the details.",
} as const;
