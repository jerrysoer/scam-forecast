# Usability test: five people, one task

**What it measures.** Whether a person who has never seen the page gets their answer quickly and without help.

**Pass bar.** 4 of 5 people name the top scam and the first step within 30 seconds, unaided.

## Before you start
- Five people who have not seen the page. Aim for a mix: at least two over 55, at least one who rarely uses apps.
- Their own phone, the live page: https://jerrysoer.github.io/scam-forecast/
- A stopwatch. Sit beside them or share screens. Do not record names: use P1 to P5.
- Tell them: "I'm testing the page, not you. Think out loud. I can't help until the end."

## Task 1 (scored)
Say: **"You shop at Woolworths and heard it had a data breach. Use this page to find out which scam you are most likely to get, and the first thing you should do."**

Start the stopwatch when the page has loaded. Stop it when they have said both answers out loud.

Right answers today (check against the page before each session, they change as the data changes):
- Top scam: whichever scam is numbered 1 under "Scams to expect" for Woolworths.
- First step: step 1 under "Do this today".

Record in `results.csv`: seconds, whether they needed a hint (`unaided` yes/no), whether both answers were right (`correct` yes/no).

## Task 2 (not scored, note what happens)
Say: **"You got this text. Use the page to check it."** Show: `AusPost: your parcel could not be delivered. Update your details: auspost-redelivery.example.com`

Watch for: do they find the Message tab; do they read the result as "this is a scam" or as "this is safe / not safe"; do they notice the advice.

## Task 3 (not scored)
Say: **"Your gym emailed to say your email address and password were taken, but the gym isn't on this page. What would you do?"**

Watch for: do they find "Not listed"; do they understand what to tick.

## Afterwards, ask
1. "What did you expect to see first?"
2. "Was anything confusing or worrying?"
3. "Would you trust this? Who do you think runs it?"

Write answers in the `notes` column, in their words. Then run `node evals/usability/run.js`.
