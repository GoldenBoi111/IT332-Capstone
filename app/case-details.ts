// Editorial details supplement the sourced records in research.ts. No case audio is reconstructed.
export type CaseDetails = {
  location: string; kind: string; amount: string; unit: string; identity: string; action: string;
  technologies: string[]; target: string; channel: string; aiEvidence: string;
  sequence: { title: string; detail: string }[];
};

export const caseDetails: Record<string, CaseDetails> = {
  streamer: {
    location: "Florida, United States", kind: "Sentencing", amount: "$260K", unit: "approximate cryptocurrency transfer",
    identity: "Streamer + representative", action: "Fund a fake endorsement", technologies: ["voice-cloning"],
    target: "Organizers of a cryptocurrency project", channel: "Online accounts, agreements and a voice recording",
    aiEvidence: "DOJ identifies an AI-generated recording imitating N3ON. The account does not identify the voice model or publish a forensic evaluation.",
    sequence: [
      { title: "A borrowed endorsement", detail: "David Anthony Sanchez posed as N3ON and a representative to make a proposed cryptocurrency promotion appear authorized." },
      { title: "The recording backs the story", detail: "Agreements signed in the streamer's identity and a generated voice message gave the organizers reasons to believe he was involved." },
      { title: "Funds reach the impersonator", detail: "The organizers transferred about $260,000 in cryptocurrency. DOJ reports a guilty plea, a 47-month sentence and an order to pay restitution." },
    ],
  },
  "sdny-executive-impersonation": {
    location: "Missouri, United States", kind: "Indictment", amount: "$4.83M", unit: "alleged loss at one hospital system",
    identity: "CEO + attorney", action: "Wire company funds", technologies: ["voice-cloning", "altered-media"],
    target: "Employees authorized to handle company payments", channel: "Calls followed by instructions from a supposed attorney",
    aiEvidence: "Prosecutors describe generated voices and/or images across the alleged scheme. They do not establish the exact medium used in every Missouri interaction.",
    sequence: [
      { title: "A confidential transaction", detail: "According to the indictment, someone posing as a CEO asked an employee to help with a confidential financial transaction." },
      { title: "An attorney appears to confirm it", detail: "The employee was directed to another impersonator acting as a lawyer. That supposed second authority supplied the payment instructions." },
      { title: "The hospital's alleged loss", detail: "DOJ identifies $4,829,580 from a Missouri-headquartered hospital system. The larger international scheme is a separate scope; these remain allegations." },
    ],
  },
  officials: {
    location: "United States / U.S. official identities", kind: "Campaign advisory", amount: "Not stated", unit: "no aggregate loss in the advisory",
    identity: "Senior U.S. official", action: "Gain trust and account access", technologies: ["voice-cloning"],
    target: "Officials and people in their professional or personal networks", channel: "Text messages and generated voice messages",
    aiEvidence: "The FBI attributes AI-generated voice messages to this campaign. Its warning describes a pattern of activity, rather than proving each message or reporting a measured success rate.",
    sequence: [
      { title: "A recognizable name", detail: "An unsolicited message claims to come from a senior U.S. official, borrowing the trust attached to the role." },
      { title: "Conversation builds credibility", detail: "Texts and generated speech make the contact seem personal. The advisory warns that these exchanges can lead to requests for sensitive information or account access." },
      { title: "The contacts become targets", detail: "The FBI warns that compromised accounts can expose more contacts to impersonation. It does not give a total loss or a count of successful attempts." },
    ],
  },
  knowbe4: {
    location: "Florida-based employer, United States", kind: "Company disclosure", amount: "Contained", unit: "company-reported attempted intrusion",
    identity: "Remote software engineer", action: "Receive a work computer", technologies: ["synthetic-identities", "altered-media"],
    target: "Recruiting staff and the employer's IT systems", channel: "Job application, video interviews and a company workstation",
    aiEvidence: "KnowBe4 says the applicant photo was AI-enhanced. Four video interviews are reported, but the disclosure does not establish live face-swapping during those interviews.",
    sequence: [
      { title: "Hiring checks accept the identity", detail: "A stolen U.S. identity and an altered profile photo helped an applicant pass interviews and background checks, according to KnowBe4." },
      { title: "The device raises an alert", detail: "After the workstation arrived, security tools detected suspicious software activity. The new hire's explanation did not resolve the security team's concerns." },
      { title: "Access is contained", detail: "The company restricted the device and reported no data loss or exfiltration. KnowBe4 attributed the attempt to a North Korean worker; this is its own incident account." },
    ],
  },
  lastpass: {
    location: "U.S.-based company", kind: "Company disclosure", amount: "Stopped", unit: "company reported no impact",
    identity: "CEO voice", action: "Respond to an urgent request", technologies: ["voice-cloning"],
    target: "A LastPass employee", channel: "WhatsApp calls, texts and a voicemail",
    aiEvidence: "LastPass describes the voicemail as an audio deepfake of its CEO. It does not publish the model, reference recording or an independent forensic report.",
    sequence: [
      { title: "The CEO appears on WhatsApp", detail: "An employee received calls and messages from an impersonator, including a voicemail with a copied CEO voice." },
      { title: "The request breaks normal practice", detail: "The unexpected channel and pressure to act made the contact suspicious. A recognizable voice did not resolve those problems." },
      { title: "The employee reports it", detail: "The employee ignored the messages and contacted security. LastPass reported no company impact; it did not disclose a payment demand or monetary loss." },
    ],
  },
  "fcc-kramer": {
    location: "New Hampshire, United States", kind: "Administrative order", amount: "$6M", unit: "FCC penalty, not victim loss",
    identity: "President Biden's voice", action: "Discourage primary voting", technologies: ["voice-cloning"],
    target: "Voters before the 2024 New Hampshire primary", channel: "Robocalls with misleading caller identification",
    aiEvidence: "The FCC order addresses calls using an AI-generated Biden-like voice and spoofed caller ID. The penalty concerns the unlawful caller-ID conduct; it is not a price assigned to cloning a voice.",
    sequence: [
      { title: "False voting advice", detail: "Calls before the primary used a Biden-like voice to discourage participation. The caller information was made to look like a different source." },
      { title: "The FCC imposes a penalty", detail: "In September 2024, the FCC imposed a $6 million forfeiture on Steve Kramer. This was an administrative action, not compensation for victims." },
      { title: "A separate criminal result", detail: "AP reported that a state jury acquitted Kramer in June 2025. The acquittal and FCC order belong to different proceedings and should be described separately." },
    ],
  },
};

export const caseFilters = [
  ["all", "All records"], ["voice-cloning", "Cloned voice"], ["altered-media", "Altered images & video"],
  ["financial-fraud", "Financial fraud"], ["synthetic-identities", "False identities"], ["detection-reporting-gaps", "Voting & public trust"],
] as const;
