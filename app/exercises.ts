export const additionalScenarios = [
  {
    id: "payment", title: "A confidential transfer", ref: "sdny",
    turns: [
      {
        speaker: "Video caller",
        scene: "The attorney will give you the account details.",
        context: "A video caller appears to be your manager. They introduce someone claiming to be outside counsel. Both say the transaction is approved.",
        prompt: "What do you say before approving the transfer?",
        choices: ["If both of you approve, I'll send it.", "I'll confirm this with finance through our work directory.", "Your video looks real to me. I'll go ahead."],
        consequences: {
          0: "You approved the transfer based on the two callers' claims. The money went to an account controlled by the scammers.",
          2: "You trusted the video and released the transfer. Your actual manager had never approved it.",
        },
        feedback: [
          "Two identities supplied by the same requester may be part of the same scheme.",
          "The work directory gives you a finance contact the caller didn't choose.",
          "A natural-looking video does not tell you whether finance approved the transfer.",
        ],
        takeaway: "Check with finance using the work directory.",
      },
      {
        speaker: "Video caller",
        scene: "The normal approvals would ruin the deal.",
        context: "The caller says the acquisition is confidential and pressures you to skip the usual process.",
        prompt: "What do you say when they push back?",
        choices: ["I still need our usual payment approvals.", "I'll send a small test payment first.", "Email me your confirmation and I'll send it."],
        consequences: {
          1: "The test payment reached the scammer. A successful transfer only confirmed that the account could receive your money.",
          2: "You released the payment after getting an email from the same impersonator. Finance had never approved the deal.",
        },
        feedback: [
          "A confidential deal still needs the normal payment approvals.",
          "A scammer can receive a small payment too. Check the account and approval before sending anything.",
          "The same scammer can send a confirmation email. Contact finance through your usual process.",
        ],
        takeaway: "Keep the normal approval requirement.",
      },
      {
        speaker: "Finance approver",
        scene: "We don't have a record of this transfer.",
        context: "You reach the finance approver through the work directory.",
        prompt: "What do you tell the finance approver you'll do?",
        choices: ["I'll delete the call history, then.", "I'll call them back and explain how we caught it.", "I'll stop the transfer, save the instructions, and alert security."],
        feedback: [
          "Keep the call history and messages for your security team.",
          "End the conversation with the suspected caller. Keep the details for your security team.",
          "Stop the payment, save the instructions and contact finance or security.",
        ],
        takeaway: "Stop the transfer and save the messages.",
      },
    ],
  },
  {
    id: "hiring", title: "A remote hire", ref: "knowbe4",
    turns: [
      {
        speaker: "New hire",
        scene: "I need a remote-access tool to finish setup.",
        context: "A new hire passed video interviews and supplied a plausible profile photo. Their work laptop begins showing unusual activity.",
        prompt: "What do you say to the new hire?",
        choices: ["HR cleared you, so go ahead.", "Hold off while security checks the laptop activity.", "Your profile photo looks right, so I'll approve it."],
        consequences: {
          0: "You approved remote access while the laptop alert was unresolved. The impersonator gained a way into the device.",
          2: "You approved remote access based on the photo. The impersonator used it to take control of the work laptop.",
        },
        feedback: [
          "HR may have checked the application, but security still needs to investigate suspicious device activity.",
          "Follow the incident process. A successful interview does not explain suspicious activity on the laptop.",
          "Someone can steal or alter a profile photo. Security needs to check what happened on the device.",
        ],
        takeaway: "Ask security to investigate the device.",
      },
      {
        speaker: "New hire",
        scene: "Can you grant me production access?",
        context: "The new hire asks for more access while security is reviewing the alert.",
        prompt: "What do you tell them about access?",
        choices: ["I'll grant access so you can get started.", "Send me another selfie and I'll unlock it.", "Your access will stay restricted while security reviews the alert."],
        consequences: {
          0: "You granted production access while the alert was unresolved. The impersonator could now reach internal systems.",
          1: "The impersonator sent a convincing selfie and you unlocked production access. The selfie did not establish who controlled the account.",
        },
        feedback: [
          "Giving the account more access could let an intruder reach more systems.",
          "A selfie would not explain the unusual activity on the laptop.",
          "Keeping access restricted gives security and HR time to investigate without exposing more systems.",
        ],
        takeaway: "Keep access restricted during the investigation.",
      },
      {
        speaker: "Security team",
        scene: "Which records can you preserve for the investigation?",
        context: "The team has device logs and the records used during hiring.",
        prompt: "What do you tell security you'll save?",
        choices: ["I'll save the logs and hiring records in the incident system.", "I'll save just the profile photo.", "I'll wait until we know who's responsible."],
        feedback: [
          "Keep the records in the incident-response system and limit who can see them. Treat the investigation as confidential.",
          "Security needs the activity logs and hiring records too.",
          "Logs may expire or change. Preserve them now without assuming that the person is guilty.",
        ],
        takeaway: "Keep the records and let the investigation establish what happened.",
      },
    ],
  },
];
