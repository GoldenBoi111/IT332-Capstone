# AI in Cybercrime: Research Report

Source review: November 29, 2026. Scope: deepfakes, voice cloning and digital impersonation. U.S. reporting sources and U.S.-focused case records. IC3 also receives international complaints.

## Purpose and method

This project investigates how synthetic media changes social engineering, identity abuse and fraud. It compares original research, official complaint reports, enacted laws and source-attributed incident disclosures. Cases are purposively selected, not a representative national sample. No participant study was performed. Public pages keep institutional/team metadata out of the learning experience; the /project route records the methodology, technology package and proposed presentation allocation.

## Findings

- Synthetic media supplies persuasive identity claims inside existing crime patterns. Authorization and independent callback controls address the resulting request.

- All-crime totals, AI-reference descriptors, selected cases and detection-study scores answer different questions. Do not sum or substitute them.

- The 55.54% figure from Diel et al. is correct identification of deepfake samples (95% CI 48.87-62.10), not overall accuracy across real and fake stimuli. The paper separately reports overall mean accuracy of 60.60% (95% CI 56.51-64.62), section 3.3.

- Detection and provenance can support review but do not independently authorize a financial transaction or establish a caller's identity.

- New Jersey and federal law create different liabilities depending on conduct, intent, medium and jurisdiction. The site uses fictional examples, does not accept personal media uploads and labels generated results.

## Technologies

### Voice cloning

A recording of a speaker plus new text or another speaker's delivery.

Text-to-speech models can condition on speaker characteristics; voice conversion changes vocal identity while retaining spoken content. An audio codec represents speech as tokens in systems such as VALL-E.

Use: Emergency calls, executive instructions, false endorsements and voice messages.

Boundary: VALL-E reported a 3-second prompt in its research setup. That is not a guarantee that any clip, language or caller can be cloned convincingly in three seconds.

### Image and video manipulation

A source face, recorded footage, reference image or generated visual content.

Face replacement changes identity; reenactment changes expression or mouth movement; synthesis can generate an entirely new image. A pre-recorded clip can be deceptive without a real-time avatar.

Use: Video meetings, identity-document submissions, false profiles and fabricated endorsements.

Boundary: Visible artifacts depend on the model, compression and viewing conditions. No single visual mistake establishes authenticity or fabrication.

### Digital impersonation and synthetic identity

Names, organizational roles, account details and either stolen or invented identity material.

An attacker combines a credible persona with messages and media. Impersonation borrows an existing identity; a synthetic identity combines attributes into a new one. Neither requires AI, although AI can supply convincing content.

Use: Hiring, onboarding, account access, investment pitches and payment changes.

Boundary: A fake profile is not automatically an AI-generated profile. Evidence of tool use and the identity mechanism must be recorded separately.

## Case and campaign records

### Scammer used a streamer's voice to sell a fake project (2026)

A Florida man posed as streamer N3ON to pitch a business project. According to the DOJ, he signed agreements in the streamer's name and sent an AI-generated voice message to confirm the streamer's involvement. Victims sent him about $260,000 in cryptocurrency.

Status: Sentenced to 47 months; DOJ announcement, November 24, 2026

Mechanism: The scammer used the streamer's supposed endorsement to persuade people to invest.

Impact: Approximately US$260,000 transferred; 47-month sentence reported.

Lesson: Contact the person's established business representative to confirm an endorsement. Find the contact details yourself.

Limit: This prosecution describes one scheme. Its losses do not tell us how common celebrity impersonation is.

Source: https://www.justice.gov/usao-sdfl/pr/port-st-lucie-man-sentenced-47-months-prison-using-ai-impersonate-popular-streamer

### Missouri hospital named in alleged executive-impersonation scheme (2026)

The DOJ alleges that a group used fake executive and attorney identities to obtain $4,829,580 from a hospital system headquartered in Missouri. The broader indictment covers other U.S. and international victims. Employees allegedly received requests for confidential transactions followed by payment instructions from a supposed attorney.

Status: Indictment allegations, November 5, 2026; not a finding of guilt

Mechanism: The fake executive and fake attorney gave employees the impression that two authorities had approved the payment.

Impact: US$4,829,580 alleged loss at a Missouri-headquartered hospital system.

Lesson: Call the approver through your work directory. Someone the caller introduces could be working with them.

Limit: Prosecutors allege these facts; the indictment does not establish guilt. The hospital amount is one part of a larger international scheme, not a U.S. national total.

Source: https://www.justice.gov/usao-sdny/pr/three-foreign-nationals-arrested-and-charged-scheme-use-super-intelligence-defraud

### FBI warns of voice messages impersonating U.S. officials (2025 advisory)

The FBI reported that scammers sent texts and AI-generated voice messages posing as senior U.S. officials. They tried to build trust with officials and their contacts. The December 2025 warning describes activity dating back to at least 2023.

Status: FBI warning about a campaign; no individual verdict in this account

Mechanism: Scammers used an official's identity to gain trust before seeking information or account access.

Impact: The FBI describes risks to accounts and contacts but gives no total financial loss.

Lesson: Use the office's established contact details to check the message. Do not send a caller a login code.

Limit: The warning does not establish how many victims lost money or how often the attempts succeeded.

Source: https://www.fbi.gov/investigate/cyber/alerts/2025/senior-us-officials-continue-to-be-impersonated-in-malicious-messaging-campaign

### KnowBe4 hired an applicant using a stolen identity (2024)

KnowBe4 said it hired someone who used a stolen identity and an AI-enhanced photo. Its security staff investigated suspicious activity on the new hire's computer and contained the attempt. The company attributed the applicant to North Korea.

Status: First-party company disclosure, July 2024

Mechanism: The applicant used identity records and an altered photo to pass remote hiring checks.

Impact: The company reported containing an attempted intrusion. It did not disclose a financial theft.

Lesson: Check identity and shipping details, restrict a new hire's initial access and monitor their work device.

Limit: This is the company's own account and attribution. An altered photo does not establish that the applicant used live deepfake video in every interview.

Source: https://blog.knowbe4.com/how-a-north-korean-fake-it-worker-tried-to-infiltrate-us

### LastPass employee reported a fake CEO voice message (2024)

LastPass said an employee received calls, texts and a voicemail through WhatsApp from someone using an audio deepfake of its CEO. The employee noticed the unusual channel and pressure to act, ignored the messages and reported them to security.

Status: Company disclosure, April 10, 2024; LastPass reported no impact

Mechanism: The scammer copied the CEO's voice and contacted an employee outside the company's usual channels.

Impact: LastPass reported no company impact. It did not disclose a monetary loss.

Lesson: Check unusual work requests through the company's established contact channels and report suspicious messages.

Limit: This is the company's account of an unsuccessful attempt, not a court finding or a measured loss.

Source: https://blog.lastpass.com/posts/attempted-audio-deepfake-call-targets-lastpass-employee

### FCC fined organizer of AI-generated Biden robocalls (2024 incident)

The FCC found that Steve Kramer organized misleading caller-ID robocalls using a generated Biden-like voice before the New Hampshire primary. It imposed a $6 million forfeiture in September 2024. A state jury later acquitted Kramer of voter-suppression and impersonation charges in June 2025.

Status: FCC administrative penalty; separate state criminal acquittal reported by AP

Mechanism: Kramer used a Biden-like voice and misleading caller ID to send voting instructions.

Impact: The FCC imposed a US$6 million penalty. That amount is a fine, not money victims reported losing.

Lesson: Check voting instructions with your election office using its official contact details.

Limit: The FCC order and the later state criminal trial were separate proceedings. The FCC fine does not establish a criminal conviction.

Source: https://docs.fcc.gov/public/attachments/FCC-24-104A1.pdf

Later verdict: https://apnews.com/article/e87ef8848a2a6515202535a6e800da07

## Decade dataset

These are reporting-year IC3 complaints and nominal, rounded reported losses across all Internet crime. They are NOT a decade of AI or deepfake crime. 2020 uses the later retrospective value of $4.2B, rather than the original introduction's 'exceeding $4.1B'. Changes cannot be attributed to AI from this series.

| Year | Complaints | Loss (USD billions) | Source |
|---|---:|---:|---|
| 2016 | 298728 | 1.33 | https://www.ic3.gov/AnnualReport/Reports/2016_IC3Report.pdf |
| 2017 | 301580 | 1.4 | https://www.ic3.gov/AnnualReport/Reports/2017_IC3Report.pdf |
| 2018 | 351937 | 2.7 | https://www.ic3.gov/AnnualReport/Reports/2018_IC3Report.pdf |
| 2019 | 467361 | 3.5 | https://www.ic3.gov/AnnualReport/Reports/2019_IC3Report.pdf |
| 2020 | 791790 | 4.2 | https://www.ic3.gov/AnnualReport/Reports/2022_IC3Report.pdf |
| 2021 | 847376 | 6.9 | https://www.ic3.gov/AnnualReport/Reports/2021_IC3Report.pdf |
| 2022 | 800944 | 10.3 | https://www.ic3.gov/AnnualReport/Reports/2022_IC3Report.pdf |
| 2023 | 880418 | 12.5 | https://www.ic3.gov/AnnualReport/Reports/2023_IC3Report.pdf |
| 2024 | 859532 | 16.6 | https://www.ic3.gov/AnnualReport/Reports/2024_IC3Report.pdf |
| 2025 | 1008597 | 20.877 | https://www.ic3.gov/AnnualReport/Reports/2025_IC3Report.pdf |

## Detection evidence

### Diel et al. (2024): pooled human detection

56 papers; 86,155 participants; audio, images, text and video.

Correct identification of deepfake samples: 55.54% (95% CI 48.87–62.10%). Section 3.3 separately reports 60.60% overall mean accuracy across real and fake samples (95% CI 56.51–64.62%).

Interpretation: The deepfake-only interval includes 50%; the two metrics must not be conflated. Task and stimulus differences matter.

Limit: These pooled study results are not a personal score or a current-model guarantee. A 50% reference assumes random binary guessing; it is not the only possible response strategy.

### Mai et al. (2023): generated speech

529 listeners; English and Mandarin audio.

Listeners correctly identified 73% of deepfake samples. Examples of fakes produced only a small improvement.

Interpretation: Even when prompted to look for fakes, listeners missed some fabricated speech.

Limit: 73% is a hit rate for that experiment's fake samples. Different stimuli and protocols prevent a direct ranking against other studies or the pooled estimate.

### Nightingale & Farid (2022): synthetic faces

Controlled experiments comparing photographs and GAN-generated faces.

The first face-classification experiment reported 48.2% accuracy (95% CI 47.1–49.2%). A separate experiment examined perceived trustworthiness.

Interpretation: A realistic portrait can appear trustworthy without establishing that the depicted person exists.

Limit: Specific stimulus set and generator; do not generalize the percentage to every face generator or every demographic group.

### Groh et al. (2022): humans and model advice

Experiments using manipulated and unmanipulated video and a leading competition model.

Human/model performance and error patterns varied. Incorrect machine advice could make human judgments worse.

Interpretation: A detector can assist an analyst, but deference to a wrong prediction creates another failure path.

Limit: Sampled videos, crowd aggregation and confidence scoring affect comparisons. This is not a permanent leaderboard of humans versus AI.

### Chandra et al. (v5, 2026): a test outside older benchmarks

2024 circulating content: 45 hours of video, 56.5 hours of audio, 1,975 images; 88 websites and 52 languages.

Authors report average AUC decreases of 50% for video, 48% for audio and 45% for image models relative to prior benchmarks.

Interpretation: Performance on familiar benchmark data can overstate performance on circulating media.

Limit: Research preprint. Relative AUC change is not a percentage-point loss in accuracy; collected submissions are not a random sample of all online content.

## Legal environment

### Fraud still depends on conduct and intent

United States / federal

18 U.S.C. §1343 covers schemes to obtain money or property through fraudulent representations using interstate or foreign wire communications. Synthetic audio or images may be the means of deception; AI use alone does not establish every element of wire fraud.

Investigators must connect the communications, actors, intent and transfer. For this project, retain source status and avoid presenting an indictment as a conviction.

### New Jersey adds a deepfake-specific offense

New Jersey / P.L. 2025, c.40

The law addresses creating deceptive audio or visual media for the purpose of attempting or furthering a crime, or knowing it will be used for that purpose. It also addresses relevant disclosure/solicitation and provides civil recourse. Its text includes exceptions for specified reporting and investigative uses.

The purpose, knowledge and statutory conditions matter. A labeled fictional classroom example is different from using a person's likeness to further an offense; a label does not excuse otherwise unlawful conduct.

### AI calls are subject to existing robocall rules

United States / FCC 24-17 and TCPA

The FCC classifies AI-generated human voices as artificial/prerecorded voices under the TCPA. Covered calls require the applicable consent unless an emergency purpose or exemption applies. This is not a blanket ban on all voice synthesis.

A media generator does not authorize callers to distribute robocalls. The FCC's Kramer order concerns deceptive caller ID and is separate from the state criminal proceeding.

### Nonconsensual intimate imagery has distinct protections

United States / TAKE IT DOWN Act, 2025

Public Law 119-12 addresses knowing publication and threats involving specified nonconsensual intimate depictions, including digital forgeries. Covered platforms must establish a notice process; valid removal requests trigger a 48-hour removal requirement and reasonable efforts regarding known identical copies.

The statute has definitions, intent conditions and exceptions. Its platform duties concern covered services and valid notices, not every objection to an image. Our demonstration excludes intimate content and personal uploads.

## Product and limits

Eleven separate routes cover the learning experience, source collection, legal analysis and project methods. The hands-on portion includes three scripted decision scenarios, five source-verification examples, chart controls, source tables and CSV export. The optional image feature requires a configured provider and budget ledger. No paid image calls were made during verification. Exercises are not validated deepfake-detection tests, and responses are not collected.

## Presentation and submission

The /project page maps a proposed 14-minute presentation to the rubric, with team handoffs, a schematic, security considerations, budget, free educational outreach, future evaluation and submission checklist. Proposed revenue is $0; no sales, marketing results or measured educational outcomes are fabricated. The course still requires the team's PowerPoint, narrated MP4 and editable Google Slides link in Canvas. This research expansion does not fabricate a group recording or claim a submission.

## References

- Associated Press (2025). [New Hampshire jury acquits consultant behind AI robocalls mimicking Biden on all charges](https://apnews.com/article/e87ef8848a2a6515202535a6e800da07). News reporting. June 13 acquittal in the state criminal case; separate from the FCC proceeding.
- Chandra, N. A., et al. (2026). [Deepfake-Eval-2024: A Multi-Modal In-the-Wild Benchmark of Deepfakes Circulated in 2024 (v5)](https://arxiv.org/abs/2503.02857). Research preprint. First submitted 2025; version 5 revised May 2026. AUC and distribution shift, not a universal accuracy score.
- Coalition for Content Provenance and Authenticity (n.d.). [C2PA and Content Credentials Explainer, version 2.4](https://spec.c2pa.org/specifications/specifications/2.4/explainer/Explainer.html). Technical specification. Explains integrity and provenance boundaries; credentials do not establish factual truth.
- Diel, A., Lalgi, T., Schröter, I. C., MacDorman, K. F., Teufel, M., & Bäuerle, A. (2024). [Human performance in detecting deepfakes: A systematic review and meta-analysis of 56 papers](https://doi.org/10.1016/j.chbr.2024.100538). Peer-reviewed research. Computers in Human Behavior Reports, 16, 100538. Distinguish deepfake-only identification from accuracy across real and synthetic stimuli; see section 3.3.
- Federal Bureau of Investigation (2016). [2016 Internet Crime Report](https://www.ic3.gov/AnnualReport/Reports/2016_IC3Report.pdf). Government report. Annual complaint and nominal reported-loss totals; reporting-year data, not confirmed criminal convictions.
- Federal Bureau of Investigation (2017). [2017 Internet Crime Report](https://www.ic3.gov/AnnualReport/Reports/2017_IC3Report.pdf). Government report. Annual complaint and nominal reported-loss totals; reporting-year data, not confirmed criminal convictions.
- Federal Bureau of Investigation (2018). [2018 Internet Crime Report](https://www.ic3.gov/AnnualReport/Reports/2018_IC3Report.pdf). Government report. Annual complaint and nominal reported-loss totals; reporting-year data, not confirmed criminal convictions.
- Federal Bureau of Investigation (2019). [2019 Internet Crime Report](https://www.ic3.gov/AnnualReport/Reports/2019_IC3Report.pdf). Government report. Annual complaint and nominal reported-loss totals; reporting-year data, not confirmed criminal convictions.
- Federal Bureau of Investigation (2020). [2020 Internet Crime Report](https://www.ic3.gov/AnnualReport/Reports/2020_IC3Report.pdf). Government report. Annual complaint and nominal reported-loss totals; reporting-year data, not confirmed criminal convictions.
- Federal Bureau of Investigation (2021). [2021 Internet Crime Report](https://www.ic3.gov/AnnualReport/Reports/2021_IC3Report.pdf). Government report. Annual complaint and nominal reported-loss totals; reporting-year data, not confirmed criminal convictions.
- Federal Bureau of Investigation (2022). [2022 Internet Crime Report](https://www.ic3.gov/AnnualReport/Reports/2022_IC3Report.pdf). Government report. Annual complaint and nominal reported-loss totals; reporting-year data, not confirmed criminal convictions.
- Federal Bureau of Investigation (2023). [2023 Internet Crime Report](https://www.ic3.gov/AnnualReport/Reports/2023_IC3Report.pdf). Government report. Annual complaint and nominal reported-loss totals; reporting-year data, not confirmed criminal convictions.
- Federal Bureau of Investigation (2024). [2024 Internet Crime Report](https://www.ic3.gov/AnnualReport/Reports/2024_IC3Report.pdf). Government report. Annual complaint and nominal reported-loss totals; reporting-year data, not confirmed criminal convictions.
- Federal Bureau of Investigation (2024). [Criminals Use Generative Artificial Intelligence to Facilitate Financial Fraud](https://www.ic3.gov/PSA/2024/PSA241203). Government guidance. December 3. Text, images, voice and video used in fraud; independent verification recommendations.
- Federal Bureau of Investigation (2025). [2025 Internet Crime Report](https://www.ic3.gov/AnnualReport/Reports/2025_IC3Report.pdf). Government report. Pages 6–8: totals; pages 39–41: AI-related complaints; appendices: descriptors and data limits.
- Federal Bureau of Investigation (2025). [Senior U.S. Officials Continue To Be Impersonated in Malicious Messaging Campaign](https://www.fbi.gov/investigate/cyber/alerts/2025/senior-us-officials-continue-to-be-impersonated-in-malicious-messaging-campaign). Campaign advisory. December 19. Campaign observations; not an individual prosecution or a population estimate.
- Federal Communications Commission (2024). [FCC 24-104: Steve Kramer Forfeiture Order](https://docs.fcc.gov/public/attachments/FCC-24-104A1.pdf). Administrative enforcement. $6 million administrative penalty for misleading caller ID; not victim financial loss or a criminal sentence.
- Federal Communications Commission (2024). [FCC 24-17: Declaratory Ruling on AI-generated voices under the TCPA](https://docs.fcc.gov/public/attachments/FCC-24-17A1.pdf). Regulatory ruling. AI-generated voice calls fall within artificial/prerecorded voice rules, with consent requirements and exceptions.
- Federal Trade Commission (2023). [Scammers use AI to enhance their family emergency schemes](https://consumer.ftc.gov/consumer-alerts/2023/03/scammers-use-ai-enhance-their-family-emergency-schemes). Consumer guidance. Official advice above the comments only; call a known number to check the story.
- Federal Trade Commission (2024). [Consumer Sentinel Network Data Book 2024](https://www.ftc.gov/system/files/ftc_gov/pdf/csn-annual-data-book-2024.pdf). Government report. 845,806 imposter reports and $2.95B reported loss. Does not isolate AI use; do not add to IC3 totals.
- Federal Trade Commission (n.d.). [What To Do if You Were Scammed](https://consumer.ftc.gov/articles/what-do-if-you-were-scammed). Consumer guidance. Payment-specific recovery actions and account protection; recovery is not guaranteed.
- Financial Crimes Enforcement Network (2024). [FIN-2024-Alert004: Fraud Schemes Involving Deepfake Media Targeting Financial Institutions](https://www.fincen.gov/system/files/shared/FinCEN-Alert-DeepFakes-Alert508FINAL.pdf). Government alert. November 13. Suspicious activity reports, identity documents and verification red flags; not a representative survey.
- Groh, M., Epstein, Z., Firestone, C., & Picard, R. (2022). [Deepfake detection by human crowds, machines, and machine-informed crowds](https://perception.jhu.edu/files/PDFs/22_Deepfakes/GrohEtAl_DeepfakeDetection_2022_PNAS.pdf). Peer-reviewed research. PNAS, 119, e2110013119. Human/model errors and the effect of machine advice depend on the task.
- KnowBe4 / Sjouwerman, S. (2024). [How a North Korean Fake IT Worker Tried to Infiltrate Us](https://blog.knowbe4.com/how-a-north-korean-fake-it-worker-tried-to-infiltrate-us). First-party disclosure. Company account of a stolen identity, AI-enhanced photo and endpoint response. Attribution is the company's assessment.
- LastPass / Kosak, M. (2024). [Attempted Audio Deepfake Call Targets LastPass Employee](https://blog.lastpass.com/posts/attempted-audio-deepfake-call-targets-lastpass-employee). First-party disclosure. April 10. An employee reported a CEO-voice impersonation attempt through WhatsApp; the company reported no impact.
- Mai, K. T., Bray, S., Davies, T., & Griffin, L. D. (2023). [Warning: Humans cannot reliably detect speech deepfakes](https://doi.org/10.1371/journal.pone.0285333). Peer-reviewed research. PLOS ONE, 18(8), e0285333. 529 participants; English and Mandarin task; 73% of fake samples identified.
- National Institute of Standards and Technology (2024). [Reducing Risks Posed by Synthetic Content: An Overview of Technical Approaches to Digital Content Transparency](https://doi.org/10.6028/NIST.AI.100-4). Technical report. NIST AI 100-4. Detection, provenance, watermarking and their limitations.
- Nightingale, S. J., & Farid, H. (2022). [AI-synthesized faces are indistinguishable from real faces and more trustworthy](https://doi.org/10.1073/pnas.2120481119). Peer-reviewed research. PNAS, 119(8), e2120481119. Study-specific face classification and trust ratings.
- State of New Jersey (2025). [P.L. 2025, Chapter 40: Deceptive audio or visual media](https://pub.njleg.state.nj.us/Bills/2024/AL25/40_.HTM). Enacted legislation. Approved April 2. Criminal-purpose creation/disclosure and civil recourse; statutory conditions matter.
- United States Congress (2025). [Public Law 119-12: TAKE IT DOWN Act](https://www.govinfo.gov/content/pkg/PLAW-119publ12/pdf/PLAW-119publ12.pdf). Enacted legislation. Nonconsensual intimate depictions and digital forgeries; covered platforms' removal process for valid notices.
- United States Congress (2026). [18 U.S.C. § 1343: Fraud by wire, radio, or television](https://uscode.house.gov/us/usc/t18/s1343/). Federal statute. Fraud scheme and interstate/foreign wire elements; AI does not replace the required legal elements.
- United States Department of Justice (2026). [Port St. Lucie Man Sentenced to 47 Months in Prison for Using AI to Impersonate Popular Streamer in $260,000 in Cryptocurrency Fraud Scheme](https://www.justice.gov/usao-sdfl/pr/port-st-lucie-man-sentenced-47-months-prison-using-ai-impersonate-popular-streamer). Sentencing announcement. November 24. A voice recording supported a false business endorsement; sentencing, not merely an allegation.
- United States Department of Justice (2026). [Three Foreign Nationals Arrested And Charged With Scheme To Use Super Intelligence To Defraud Companies Of $129 Million](https://www.justice.gov/usao-sdny/pr/three-foreign-nationals-arrested-and-charged-scheme-use-super-intelligence-defraud). Indictment announcement. November 5. Alleged executive/attorney impersonation; defendants are presumed innocent.
- Wang, C., et al. (2023). [Neural Codec Language Models are Zero-Shot Text to Speech Synthesizers](https://arxiv.org/abs/2301.02111). Research preprint. VALL-E: 3-second acoustic prompt in the reported research setup; not a universal minimum for successful scams.
