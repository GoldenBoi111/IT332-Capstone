# IT 332 presentation outline

Target: about 14 minutes including a 2.5-minute live demonstration. Speaking assignments are proposed, based on the charter's roles, and must be confirmed by the team. Use the instructor's template when supplied. This outline is not the required PowerPoint or recorded MP4.

## Slide plan and speaker notes

| Slide | On-screen phrases | Explain aloud / show | Suggested speaker |
|---|---|---|---|
| 1 | AI in cybercrime; deepfakes, voice cloning, digital impersonation; four member names | Introduce Ahonaf Ayon, Nicholas Nelson, Aruntej Thummepally and Justin Argueta. Explain the agenda and handoffs. | Ahonaf |
| 2 | Why this topic; familiar identity, consequential request | Explain why informal recognition of voices and faces becomes a weak authorization control. Connect to the charter. | Ahonaf |
| 3 | Research → data → analysis → educational product | State research questions, evidence selection, source cutoff and the absence of a team-run participant study. | Ahonaf |
| 4 | Voice cloning; visual manipulation; impersonation | Use `/threats`. Distinguish text-to-speech, voice conversion, face replacement, and a synthetic identity. Explain that not all impersonation uses AI. | Nicholas |
| 5 | Borrow authority → reinforce credibility → request action | Explain our synthesis of the attack chain. Two apparent identities supplied by one requester are not two independent checks. | Nicholas |
| 6 | Missouri hospital; $4.83M alleged loss; fake executives | Use the DOJ Missouri hospital account. Keep the $4,829,580 alleged hospital loss separate from the indictment’s larger international total. Charges are allegations, not convictions. | Nicholas |
| 7 | Endorsement fraud; onboarding; different outcomes | Contrast the DOJ streamer sentencing with the KnowBe4 first-party disclosure. Distinguish a sentence from company attribution and attempted intrusion. | Nicholas |
| 8 | 2016–2025 reported Internet crime | Show the decade chart from `/evidence`, with loss/count control and units visible. Explain 15.7× rounded reported losses versus about 3.4× complaints. This does not identify AI causality. | Nicholas |
| 9 | AI-reference descriptor ≠ confirmed deepfake | Explain the 2025 IC3 descriptor and the distinction from all-crime totals. Do not add FTC totals to IC3 or case amounts to annual reports. | Nicholas |
| 10 | Detection results need a denominator | Show the corrected Diel chart: 55.54% deepfake-sample identification, not all-stimulus accuracy. Explain the 95% interval and the separate 60.60% overall figure. | Nicholas |
| 11 | Human judgment; model output; provenance; authorization | Contrast the five study summaries and NIST/C2PA boundaries. Do not turn AUC decline into accuracy decline. | Nicholas |
| 12 | Browser → server → ledger → provider | Show `/project` architecture. Describe Next.js/React/TypeScript, curated data, ECharts/SVG, Zod, server secrets and the budget ledger. | Aruntej |
| 13 | Fictional scenarios; limited prompts; budget reservation | State what the implementation does and its remaining deployment risks. A budget ledger is not a per-user abuse limiter. Do not expose `.env.local` or keys in the recording. | Aruntej |
| 14 | Live demonstration | Start with the scam scenario, then show voice cloning, the face blend and the impersonation account check. Generate a new image only if the image provider is configured. | Justin |
| 15 | Federal fraud law; robocall rules; NJ deepfake law; TAKE IT DOWN | Use `/legal`. Explain that liability depends on conduct, intent and jurisdiction; separate the FCC penalty from the later state acquittal. | Aruntej |
| 16 | Free learning resource; class walkthrough; proposed pilot | Explain the intended audience and outreach. Revenue is $0 by design; 20–30 volunteer sessions are a proposal, not completed adoption. | Ahonaf |
| 17 | Findings; limitations; next experiment | Use `/findings`. Explain what was built versus what remains unmeasured. Propose a consent-based learning evaluation and documented detector robustness testing. | Justin |
| 18 | Pause; independently verify; keep controls | Give a concrete family callback and workplace approval example. Close with the recommendation rather than an unsupported numerical forecast. | Justin |
| 19–21 | Alphabetized references | Use `/references`; spread across readable slides rather than shrinking the text. Put a short source credit on each data/claim slide too. | All |

## Live demonstration run-of-show

1. Open `/` and have the audience choose a reply to the family-emergency call. Explain the outcome and continue to **How voice cloning works**.
2. In Voice Lab, use a short approved sample and play the newly generated speech alongside its reference.
3. Continue to Deepfakes. Use the sample photo to put a different face into the snowy call, then use the camera overlay to show how a fictional face can track the presenter’s movement. Both run in the browser.
4. Continue to Digital impersonation. Compare trusting the displayed account with calling the coworker through the work directory.
5. If the image provider is connected, generate a new fictional image in Image Lab and point out its synthetic label.

Do a dry run and decide who controls the laptop. Keep a local copy of the report and source data in case the network fails. Use a synthetic reference or a volunteer’s own voice with permission in Voice Lab. Keep the visual and profile examples fictional.

## Timing

Introduction and method 1 minute; technology and cases 4 minutes; data/detection 2 minutes; architecture/security 2 minutes; demo 2.5 minutes; law/outreach 1.5 minutes; findings/closing 1 minute. Total approximately 14 minutes; rehearse rather than assuming these allocations guarantee a duration.

## Charter and pilot notes

- The charter assigns each member a 25% contribution. Confirm the speaking assignments above with the team.
- The charter estimates $40 total, with up to $30 for image generation and $10 for miscellaneous expenses such as hosting or storage. These are estimates. Verify actual spending separately.
- Charter milestone targets for 2026 were November 6 for research, November 13 for case analysis, November 27 for protection and site development, December 4 for testing, and December 8 for the presentation. Confirm the course deadline in Announcements.
- The proposed pilot would invite 20–30 volunteers to try a guided session, give clarity feedback, and compare verification choices before and after the session with consent. Track task completion and comprehension. The site is free to use, with $0 in direct sales revenue.

## Submission and delivery checks

- Produce the summary `.pptx` with short phrases, readable charts and sources. Keep detailed explanation in speaker notes.
- Record the actual group presentation as `.mp4`, including introductions, explanations and demonstration. Do not substitute an automated narration for a recording that is supposed to demonstrate team presentation skills.
- Add the Google Slides link with editing rights to the Canvas comment. Test sharing with the intended recipient.
- Confirm the course's current due date and membership in an instructor-created group.
- Rehearse eye contact, projection, position, handoffs and a duration beyond 12 minutes. Coordinate business attire.
- Do not claim the planned pilot, user improvements, marketing reach, expenditure or measured fraud reduction as completed results.
