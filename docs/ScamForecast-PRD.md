# Scam Forecast — PRD (Micro Track, Option C)

> **For Claude Code:** This is the build spec. Read it fully before writing code. Build in the order in §12. Ask before adding accounts, databases, paid services, or new entities — those trigger a track re-route (§15).

| | |
|---|---|
| **Owner** | Jerry |
| **Track** | Micro-first, built to graduate (Option C) — free, no paid tier |
| **Repo** | `jerrysoer/scam-forecast` (to be created) |
| **Hosting** | **Launch:** GitHub Pages (static page), built and tested by GitHub Actions. **After launch:** one serverless MCP endpoint on a host chosen then (Vercel Hobby or Cloudflare Workers). Repo is public. |
| **Start** | Fri Dec 11, 2026 |
| **Launch** | Fri Dec 18, 2026 |
| **Health check** | Thu Dec 24, 2026 |
| **Graduate / kill decision** | Fri Jan 1, 2027 (launch + 14 days) |
| **ADF score** | 4.0 / 5 → web page leads the launch; connector follows in the week after (v1.3 change, §20) |
| **PRD version** | v1.3, Sat Dec 12, 2026 (changes in §20) |

---

## 1. Summary

Australia has had 30+ company breaches in six months. Affected people get an apology email and no guidance. Scam Forecast takes a brand the user already uses and tells them:

1. **What was taken** (and what wasn't)
2. **Which scams to expect next**, predicted from the exposed data types
3. **What to do today**, with country-specific steps and official links

It ships as a mobile-first web page **and** an MCP connector for Claude, ChatGPT and other MCP clients. The schema is country- and event-agnostic from day 1, so NZ, UK, tax-season and disaster scams can be added later without a rebuild. The first dataset is Australian incidents, Jul–Dec 2026.

## 2. Positioning

```
FOR Australians whose data sits with a company that just got breached
WHO get a vague apology email and no idea what to do
SCAM FORECAST IS A free breach-aftermath tool
THAT tells you what was taken, what to do today, and which scams to expect next
UNLIKE Have I Been Pwned, which only tells you if your email leaked
OUR PRODUCT starts from the brands you use and predicts the scams that follow
```

- **One-liner:** Scam Forecast tells Australians which scams to expect after a company they use gets breached.
- **Hook:** 30+ AU companies hit in six months. Everyone got the apology email. Nobody got told what comes next.
- **Relationship to HIBP:** complementary, not competing. HIBP finds the breach; Scam Forecast says what happens next (§9).
- **Proof points (checked Dec 11, 2026):**
  - Of the 34 incidents in the seed list, HIBP's public catalogue holds one (DoorDash). None of the Australian companies are in it yet, so HIBP cannot currently answer "what was taken from Woolworths?"
  - The forecast is already happening: after the Queensland National Parks / Bookeasy breach, the source reports fake WhatsApp messages and emails asking campers to confirm payment details.

## 3. Users and jobs

| User | Job | Where |
|---|---|---|
| Affected consumer | "Woolworths got hit. What was taken and what do I do?" | Web, assistant |
| Worried consumer with a suspicious message | "Is this Australia Post text a scam linked to the breach?" | Assistant (primary), web |
| Assistant (Claude, ChatGPT) | Needs current breach → scam data it doesn't have | MCP connector |

## 4. Scope

### In scope (v1)
- Event lookup by company name (fuzzy match, aliases, vendor names)
- Scam forecast by exposed data types, with a fallback when data types are unspecified
- Country playbook (AU only in v1)
- Message pattern check (flags risk signals; never clears a message as safe)
- Latest events feed
- Web checker page, privacy page, MCP connector, `llms.txt`, `agents.json`
- Data validator script and a separate link-verification script

### Non-goals (v1)
- User accounts, logins, saved profiles
- Email or password lookups (HIBP does this; we link to it)
- Hosting, displaying or linking to leaked data — ever
- Paid tier
- Countries other than AU, event types other than `breach` (service outages in the seed list are stored as `breach` events with `data_impact: "none_reported"`)
- User-submitted reports (would add moderation + a second user type → re-route)
- Email capture (first re-route trigger; adds stored personal data)

## 5. Tech stack

| Layer | Choice | Notes |
|---|---|---|
| Web | `public/index.html` + one bundled script `public/app.js`, inline CSS | Mobile-first; light + dark. No framework. |
| Build | One `esbuild` step: `src/web.ts` + data → `public/app.js` | The page reuses the same `match`, `forecast` and `message-check` code as the MCP endpoint. Data is validated at build; **zod is not shipped to the browser**. |
| Data | Static JSON in `data/`, statically imported | No database. Unpublished events are stripped before bundling (§7.1). |
| MCP (after launch) | TypeScript serverless function at `api/mcp.ts` on the host chosen after launch, Streamable HTTP transport, **stateless** (no sessions) | Use the current `@modelcontextprotocol/sdk`; check its docs for the Vercel / Streamable HTTP pattern before writing. All tools annotated read-only. |
| Validation | `zod` schemas shared by validator, build and MCP | One source of truth |
| Analytics | Umami (cloud, free). **Web: Umami's cookieless browser script on the page, custom events with no personal data.** MCP (after launch): one server-side Umami event per tool call | Vercel Hobby runtime logs are short-lived, so logs alone cannot feed the readout (verify current retention). Event payload: tool name, country, signal count, matched-event id. No personal data. |
| Tests | Vitest | Data validation + tool behavior only |

`npm run build` = validate data → bundle `public/app.js`. A validation failure fails the build. Link verification is **not** part of the build (§7.4).

## 6. Repo structure

```
scam-forecast/
├── public/
│   ├── index.html
│   ├── app.js               # build output (gitignored)
│   ├── privacy.html
│   ├── og.png               # single static share image
│   ├── llms.txt
│   └── .well-known/
│       └── agents.json
├── data/
│   ├── events/
│   │   └── au-breaches.json
│   ├── scam-patterns.json
│   └── playbooks/
│       └── au.json
├── src/
│   ├── schema.ts            # zod schemas + DATA_TYPES vocabulary and HIBP name map
│   ├── load.ts              # loads + validates data, filters unpublished, builds indexes
│   ├── match.ts             # company / alias / vendor match
│   ├── forecast.ts          # data_types → scams (dedupe, rank)
│   ├── message-check.ts     # pattern signals for suspicious messages
│   ├── track.ts             # server-side Umami event (MCP only)
│   └── web.ts               # browser entry point
├── api/
│   └── mcp.ts
├── scripts/
│   ├── validate-data.ts
│   ├── verify-links.ts      # manual / CI, never a deploy gate
│   └── hibp-crossref.ts     # manual / CI, sets hibp_breach_id
├── tests/
│   ├── data.test.ts
│   └── tools.test.ts
├── README.md
├── package.json
├── .github/workflows/deploy.yml   # test, build, publish to GitHub Pages
└── vercel.json                    # added only if Vercel hosts the connector
```

## 7. Data model

Three data files. Playbooks are split per country so expansion is a new file, not a schema change.

### 7.1 Events — `data/events/<country>-<type>.json`

```ts
Event {
  id: string                  // "au-2026-12-04-woolworths"
  country: "AU"               // ISO 3166-1 alpha-2
  event_type: "breach"        // v2: "tax" | "disaster" | "ticketing" | "parcel"
  company: string             // display name
  aliases: string[]           // ["Woolies", "Everyday Rewards"]
  sector: string              // "retail" | "health" | "travel" | "finance" | ...

  // Dates
  date: string                // ISO YYYY-MM-DD: when disclosed / reported. Sort key.
  date_precision: "day" | "month"
  date_label?: string         // shown instead of date when precision is "month": "Late October 2026"
  incident_start?: string     // ISO, when the incident itself is known to differ from disclosure
  incident_end?: string       // ISO, for a window (Snowys: Oct 5 – Nov 16)

  // Three separate questions, three fields
  status: "confirmed" | "claimed" | "denied"
                              // Is the INCIDENT confirmed by the company, only claimed by attackers / reports, or denied?
  data_impact: "exposed" | "none_reported" | "none" | "unknown"
                              // exposed = company says data was accessed
                              // none_reported = incident confirmed, no data exposure reported (outage, disruption)
                              // none = company states no personal data was taken
                              // unknown = extent not yet stated
  published: boolean          // false = held back until sourced; never bundled or returned (replaces "needs_source")

  // Data
  data_types: DataType[]            // confirmed by the company or its notice; may be empty
  data_types_unspecified: boolean   // true when the source says personal data was taken but not which
  claimed_data_types?: DataType[]   // asserted by attackers / unconfirmed reports only; always labelled as claims
  not_exposed?: DataType[]          // explicitly reported as NOT taken
  data_notes?: string               // qualifiers: "some", "may have included", "pre-Nov 2022", inferred mappings

  // "Am I affected?" (we never check an individual; these describe the group)
  who_affected?: string       // "Everyday Rewards members", "annual pass holders", "up to 320 people"
  notification?: string       // how the company is telling people: "Emailing affected customers"
  notice_link?: Link          // the company's own breach notice or hotline page

  // Context
  via_vendor?: string         // "Accesso", "Bookeasy"; indexed by match.ts
  affected_count_text?: string// "up to 274 million", "about 900,000", "up to 320 people"
  attacker_claims?: string    // short, factual, paraphrased
  observed_scams?: string     // scams already reported in the wild after this incident, paraphrased, sourced
  notes?: string              // anything else factual (e.g. reported downstream losses, labelled as reports)
  summary: string             // 1–2 sentences in our own words

  sources: Link[]             // min 1 when published = true; company notice preferred, news second
  hibp_breach_id?: string     // §9, e.g. "DoorDash2026"
  updated_at: string
}
```

Rules:
- `published: false` events are removed in `load.ts` **before** anything is bundled for the browser or returned by MCP.
- Validator fails if `published = true` and `sources` is empty, or if `data_impact = "exposed"` while `data_types` is empty and `data_types_unspecified` is false.
- "Contact details" in a source is mapped to `email_addresses` + `phone_numbers` and flagged in `data_notes` as inferred until the company notice confirms.

### 7.2 Data types — controlled vocabulary

Defined once in `src/schema.ts` as a constant map `{ key → hibp_name | null }`. HIBP names below were **verified against `hibp_list_data_classes` on Dec 11, 2026** (168 classes). HIBP uses US spelling; we keep AU spelling in our keys and UI labels.

| Our key | HIBP data class (exact) | AU-specific? |
|---|---|---|
| `names` | Names | |
| `usernames` | Usernames | |
| `email_addresses` | Email addresses | |
| `phone_numbers` | Phone numbers | |
| `physical_addresses` | Physical addresses | |
| `geographic_locations` | Geographic locations | |
| `dates_of_birth` | Dates of birth | |
| `places_of_birth` | Places of birth | |
| `genders` | Genders | |
| `passwords` | Passwords | |
| `security_questions` | Security questions and answers | |
| `credit_cards` | Credit cards | |
| `bank_account_numbers` | Bank account numbers | |
| `financial_transactions` | Financial transactions | |
| `government_ids` | Government issued IDs | |
| `passport_numbers` | Passport numbers | |
| `drivers_licences` | Driver's licenses | |
| `ip_addresses` | IP addresses | |
| `device_information` | Device information | |
| `social_media_profiles` | Social media profiles | |
| `purchase_history` | Purchases | |
| `booking_details` | Booking details | |
| `health_information` | Personal health data | |
| `employment_details` | Employers *(also accept "Occupations", "Job titles" as input)* | |
| `salary_details` | — *(no "Salaries" class; accept "Income levels", "Earnings" as input)* | |
| `loyalty_numbers` | Loyalty program details | |
| `ticket_barcodes` | — | |
| `trading_account_numbers` | — | |
| `medicare_numbers` | — | AU |
| `tax_file_numbers` | — *(accept "Taxation records" as input)* | AU |
| `superannuation_details` | — | AU |
| `abns` | — | AU |

- `government_ids` is the catch-all when a source says "government ID" or "passport or driver's licence" without saying which. For forecasting it triggers the same patterns as `passport_numbers` and `drivers_licences`.
- Input mapping is many-to-one (several HIBP names may map to one of our keys) and case-insensitive. Unknown HIBP names are ignored and listed in the response as `unmapped`.

### 7.3 Scam patterns — `data/scam-patterns.json`

Country-agnostic. Contains patterns only; the vocabulary lives in `schema.ts`.

```ts
ScamPattern {
  id: string                  // "points-expiring-sms"
  name: string                // "Fake 'points expiring' texts"
  triggered_by: DataType[]    // any-of
  requires_all?: DataType[]   // optional stricter trigger
  channel: "sms" | "email" | "call" | "social" | "mail" | "messaging_app"
  description: string         // what the scam looks like, in our words
  red_flags: string[]         // 2–4 short signals
  severity: 1 | 2 | 3         // 3 = can lead to financial loss or identity theft
  example_lure_summary: string // DESCRIBE the lure, never write a ready-to-send scam message
  sectors?: string[]          // boost when the event's sector matches
  generic?: boolean           // true = part of the fallback set for unspecified data
}
```

Seed with ~16 patterns covering at minimum:

| Pattern | Triggered by |
|---|---|
| Fake loyalty / points expiring | `loyalty_numbers` required; `email_addresses`, `phone_numbers` add weight |
| Impersonation call using personal details | `names` + `dates_of_birth` + `phone_numbers` (requires_all) |
| One-time code / verification code theft | `phone_numbers`, `email_addresses` |
| Fake breach compensation or refund (generic) | `email_addresses`, `names` |
| Booking or travel change / "confirm your payment" scams | `booking_details` |
| Fake parcel / delivery redirect | `physical_addresses`, `phone_numbers` |
| Identity takeover with ID numbers | `government_ids`, `passport_numbers`, `drivers_licences`, `medicare_numbers` |
| Tax / refund impersonation | `tax_file_numbers`, `abns` |
| Investment / trading account scams | `trading_account_numbers`, `financial_transactions` |
| Card fraud and fake bank fraud-team calls | `credit_cards`, `bank_account_numbers` |
| Credential stuffing (password reuse) | `passwords`, `security_questions`, `usernames` |
| Health / clinic impersonation | `health_information` |
| Super / payroll redirection | `salary_details`, `superannuation_details`, `employment_details` |
| Fake ticket / pass reissue | `ticket_barcodes` |
| Remote-access "tech support" follow-ups | `device_information`, `ip_addresses` |
| Phishing that names the breached company (generic) | any |

**Ranking (deterministic):**

```
score = severity × Σ weight(matched data type) × (1.25 if sector matches else 1)
weight = 2 for rare, high-value types:
         government_ids, passport_numbers, drivers_licences, medicare_numbers,
         tax_file_numbers, bank_account_numbers, credit_cards, trading_account_numbers,
         health_information, passwords, superannuation_details, ticket_barcodes,
         booking_details, loyalty_numbers
weight = 1 for everything else (names, email, phone, address, DOB, ...)
tiebreak: higher severity → more specific (fewer triggered_by entries) → id A–Z
```

- Patterns matched only through `claimed_data_types` are returned with `basis: "claimed"` and ranked after confirmed ones.
- **Fallback:** when `data_types` is empty and `data_types_unspecified` is true (Dan Murphy's, Cabcharge, Megaport), return the `generic` patterns with the note "The company has not said exactly what was taken."
- When `data_impact` is `none` or `none_reported`, return no forecast, only the note that no data exposure has been reported, plus the generic "phishing that names the company" pattern, since scammers exploit the news either way.
- MCP returns top 5; web shows top 3.

### 7.4 Country playbook — `data/playbooks/au.json`

```ts
Playbook {
  country: "AU"
  general_steps: Step[]                          // always shown
  by_data_type: Partial<Record<DataType, Step[]>> // only types we have verified steps for
  report_channels: Link[]                        // Scamwatch, ReportCyber, IDCARE
}
Step { text: string; priority: 1 | 2 | 3; link?: Link }
Link { label: string; url: string; official: boolean; verified_at?: string; verify_status?: "ok" | "manual" }
```

- v1 must cover every data type that appears in a published seed event; other types fall back to `general_steps`.
- Steps must point to **official** sources: Services Australia (Medicare), ATO (TFN), Australian Passport Office, the relevant state road authority (driver licences — differs by state; link a per-state index), the user's bank, Scamwatch, ReportCyber (cyber.gov.au), IDCARE.
- Do not write steps from memory without a source link.

**Link verification** — `scripts/verify-links.ts`, run manually and in a scheduled CI job, **never as a deploy gate**:
- Fetches every playbook and event source URL, writes `verified_at` and `verify_status: "ok"`.
- Government sites often refuse automated requests. A 403 / 429 / timeout sets `verify_status: "manual"` and prints the URL for a human check; it does not fail.
- The validator only requires that every playbook link has a `verified_at` no older than 30 days.

## 8. Seed dataset — AU incidents

Source: The Nightly, "Listed: Every Australian business hacked in the last six months — and what personal data was stolen" (published Dec 10, 2026; **re-read Dec 11, 2026, 34 companies**): https://thenightly.com.au/australia/listed-every-aussie-company-targeted-by-hacks-c-23282109

- Use it to seed **facts** only. Write every `summary` in our own words; do not copy sentences.
- The article has no per-company links, so it is the only source for most rows today. Add each company's own notice as the first source wherever one exists; treat this as the daily data task from Dec 12.
- All dates are 2026. "Status" is incident confirmation; "Impact" is `data_impact`.

| Company | Date | Status | Impact | `data_types` | Notes for other fields |
|---|---|---|---|---|---|
| Nestlé | Dec 11 | confirmed | exposed | unspecified | Staff, partner and some customer data. Not known whether Australians are affected; AU staff warned. `attacker_claims`: two ransomware groups claim responsibility, one claims 51GB including ID photos and payment logs. |
| Boost Juice | Dec 10 | confirmed | exposed | names, dates_of_birth, genders, email_addresses, geographic_locations | Alias: Vibe Rewards. Postcode and state only, not full address. Via an unnamed third-party provider. |
| Bunnings | Dec 10 | confirmed | exposed | names, email_addresses, phone_numbers | "Some" phone numbers. Up to 70,000 customers. |
| National Australia Bank | Dec 9 | confirmed | none_reported | — | Outage; website and apps unavailable. Alias: NAB. |
| Megaport | Dec 9 | confirmed | exposed | unspecified | 5 servers compromised; "limited customer information". `notes`: some users report later cryptocurrency losses — label as reports. |
| McPherson's Limited | Dec 9 | confirmed | none_reported | — | Order fulfilment disrupted. Brands as aliases: Manicare, Swisspers, Lady Jayne, Dr. LeWinn's, Maseur. |
| 4WD Supacentre | Dec 9 | confirmed | exposed | names, credit_cards, email_addresses, phone_numbers | |
| TFE Hotels | Dec 7 | confirmed | exposed | names, email_addresses, phone_numbers, booking_details | Aliases: Adina, Vibe Hotels, Travelodge, Hotel Kurrajong. Stay dates and booking references. |
| Estia Health | Dec 7 | confirmed | unknown | — | Company confirmed the hack. `attacker_claims`: extortion group claims 15,000 sensitive files, threatens publication by Dec 14. |
| DoorDash | Dec 7 | confirmed | exposed | names, email_addresses, physical_addresses, phone_numbers | Global. `incident_start`: 2026-10-22 (HIBP). `hibp_breach_id`: `DoorDash2026`, 273,905,108 accounts. |
| Woolworths | Dec 4 | confirmed | exposed | names, email_addresses, dates_of_birth, phone_numbers, loyalty_numbers | Aliases: Woolies, Everyday Rewards. |
| Australia Post | Dec 4 | confirmed | exposed | names, physical_addresses, email_addresses, phone_numbers, dates_of_birth, salary_details, superannuation_details | Customers and employees; salary and super are employee data. Phone inferred from "contact details". Alias: AusPost. |
| Cabrini Health | Dec 3 | confirmed | exposed | health_information | "Potentially" taken, "limited" patient information, plus business data → `data_notes`. |
| Crown Resorts | Dec 3 | confirmed | exposed | names, physical_addresses, phone_numbers, loyalty_numbers, drivers_licences | "Some" driver's licence details. Alias: Crown Rewards. Source entry is cut off mid-sentence; confirm against Crown's notice. |
| Dan Murphy's | Dec 2 | confirmed | exposed | unspecified | Some loyalty club members. Alias: My Dan's (confirm). |
| Monash IVF | Dec 1 | confirmed | exposed | names, email_addresses, phone_numbers, dates_of_birth, government_ids, medicare_numbers, bank_account_numbers | Source says "government IDs" and "bank/financial details". Email and phone inferred from "contact details". |
| Regis Healthcare | Dec 1 | confirmed | exposed | unspecified | Company: limited employee, resident and visitor data. `claimed_data_types`: employment_details, salary_details, health_information (extortion group claims it published employee IDs, payroll details, residents' mobility records). |
| Lorna Jane | Nov 30 | confirmed | exposed | names, email_addresses, phone_numbers, purchase_history | Via an unnamed external provider. Email and phone inferred from "contact details". |
| Kinatico | Nov 27 | confirmed | exposed | names, genders, dates_of_birth, places_of_birth, physical_addresses, government_ids, employment_details | "Passport or driver's licence numbers". Up to 320 people. |
| Flight Centre | Nov 26 | confirmed | exposed | booking_details, passport_numbers, health_information | "Some" passport details; "some" health and mobility details. |
| Peninsula Energy | Nov 25 | confirmed | none_reported | — | Operating system software at its US Lance project. |
| Village Roadshow Theme Parks | Nov 22 | confirmed | exposed | names, genders, email_addresses, phone_numbers, ticket_barcodes | `via_vendor`: Accesso. "Some" barcodes. |
| Bell Financial | Nov 20 | confirmed | exposed | names, trading_account_numbers, tax_file_numbers, physical_addresses, phone_numbers | |
| Coles | Nov 16 | confirmed | none | — | Incident reported; no personal data stolen. |
| Sea Life Aquariums | Nov 14 | confirmed | exposed | names, dates_of_birth, physical_addresses, phone_numbers, email_addresses, ticket_barcodes | `via_vendor`: Accesso. Annual pass holders. |
| Victorian Curriculum and Assessment Authority | Nov 12 | confirmed | none_reported | — | Website hacked; authority denies exam papers were taken. Alias: VCAA. |
| Queensland National Parks | Nov 12 | confirmed | exposed | names, physical_addresses, email_addresses, phone_numbers, booking_details | `via_vendor`: Bookeasy. `observed_scams`: fake WhatsApp messages and emails asking campers to confirm payment details. |
| TCA Accountants | Nov 11 | claimed | unknown | — | `claimed_data_types`: tax_file_numbers, bank_account_numbers, abns. Ransomware group claims 60GB; reports unconfirmed. |
| Cabcharge | Nov 3 | confirmed | exposed | unspecified | Personal information dated before Nov 2022, via a third-party system. |
| Who Gives a Crap | Late Oct (`date_precision: month`) | confirmed | exposed | names, email_addresses, physical_addresses, phone_numbers, purchase_history | Total spend with the company. |
| Quest Apartment Hotels | Oct 26 | confirmed | exposed | booking_details, names, physical_addresses, email_addresses, phone_numbers, dates_of_birth | Also guest preferences. Email and phone inferred from "contact details". |
| Snowys Camping Goods | Nov 16 (`incident_start` Oct 5, `incident_end` Nov 16) | confirmed | exposed | names, email_addresses, phone_numbers, usernames, passwords | Malicious code on the site; data "may have included" these → `data_notes`. |
| OFX | Late Sep (`date_precision: month`) | confirmed | exposed | names, usernames, email_addresses, phone_numbers, dates_of_birth, employment_details, security_questions, financial_transactions, social_media_profiles, ip_addresses, device_information | Source says "login details", not passwords — confirm before adding `passwords`. Also job applicants. Email and phone inferred. |
| Origin Energy | Early Jul (`date_precision: month`) | confirmed | exposed | government_ids | About 900,000 people. "Some" ID numbers and government concession numbers; other customer information unspecified (`data_types_unspecified: true`). |

**Held back, `published: false` until sourced:**

| Company | Why |
|---|---|
| Qantas | Cited in the r/AskEngineers thread "Why is Australia suffering so many data breaches?" (Dec 2026); not in the Nightly list. Find a news or company source. |
| Adventure Kings | Same thread. Believed to be a 4WD Supacentre brand — if confirmed, add it as an alias of that event instead of a separate one. |

Boost Juice, Nestlé, Crown Resorts and Bunnings were previously held back and are now sourced by the updated article.

## 9. HIBP integration

**Terms (read Dec 11, 2026, haveibeenpwned.com/API/v3):** the public breach catalogue and data classes need no API key. The data is licensed CC BY 4.0: anywhere HIBP data is shown, we must clearly attribute Have I Been Pwned with a link to haveibeenpwned.com and must not misrepresent the source. Send a user agent that identifies the app (`scam-forecast-build`). Re-read the terms before launch.

| Level | Do in v1? | Spec |
|---|---|---|
| Shared vocabulary | **Yes** | Data types map to verified HIBP data class names (§7.2) |
| Cross-reference | **Yes, low yield** | `scripts/hibp-crossref.ts` fetches the public breach list (or uses HIBP's MCP tool `hibp_list_breaches`) and sets `hibp_breach_id` on matches. Run manually and daily in CI, not at deploy. **Today that is 1 of 34 (DoorDash).** Where set, show "Check your email on HIBP" with attribution. |
| Generic link | **Yes** | Footer and every result: "Check whether your email is in known breaches at Have I Been Pwned." Shown regardless of `hibp_breach_id`. |
| Chain in chat | **Yes (no code beyond input mapping)** | `scams_to_expect` accepts a list of HIBP data classes exactly as `hibp_get_breach` returns them, so an assistant with both connectors can pass HIBP results straight in. `hibp_breach_name` is resolved only against our own events' `hibp_breach_id`; we do not call HIBP at request time. |
| Proxy email lookups | **No** | We never collect or forward emails |

## 10. MCP tools

Write these descriptions **first** — they are the positioning the model reads. Every response includes `sources[]` and a short `disclaimer`.

Endpoint rules:
- Stateless Streamable HTTP; no sessions, no auth.
- Every tool declares `readOnlyHint: true` and a human-readable `title` (directory reviews commonly expect this; check each directory's current requirements before the Dec 14 submission).
- Input caps: `message_text` ≤ 5,000 characters, `company` ≤ 100, `data_types` ≤ 40 entries, `days` 1–365. Over-limit input returns a clear error, not a truncated analysis.
- `country` defaults to `"AU"`. Any other value returns "Only Australia is covered so far" rather than an empty result.

| Tool | Description (for the model) | Input | Output |
|---|---|---|---|
| `check_company_event` | Look up whether a company was hit by a data breach or similar incident, what data was exposed, and its confirmation status. Use when someone asks if a company was hacked or what was taken. | `company: string`, `country?: string` | Matching events with data types, claimed data types (labelled), not_exposed, status, data_impact, dates, vendor, summary, sources |
| `scams_to_expect` | Predict which scams are likely to follow an incident, based on the data that was exposed. Accepts a company, an HIBP breach name, or a list of exposed data types (our keys or HIBP data class names). Use when someone asks what to watch out for after a breach. | `company?`, `hibp_breach_name?`, `data_types?`, `country?` | Ranked scam patterns with red flags, severity and `basis` (confirmed / claimed / generic); `unmapped[]` for unknown data type names; `observed_scams` where recorded |
| `steps_for_exposed_data` | Give official, country-specific steps to take when specific personal data has been exposed. Use when someone asks what to do because their Medicare number, passport, TFN, card, etc. leaked. | `data_types: string[]`, `country?: string` | Prioritized steps with official links + report channels |
| `is_this_message_event_related` | Check a suspicious message the user received for risk signals and whether it matches scam patterns linked to recent incidents. Never states that a message is safe. | `message_text: string`, `claimed_sender?: string`, `country?: string` | `risk_signals[]`, `matched_patterns[]`, `related_events[]`, `advice` |
| `latest_events` | List the most recent breaches and incidents, newest first. Use for "what got hacked this week?" | `country?`, `days?: number` (default 30) | Events summary list |

### Tool behavior rules
- **Matching** (`match.ts`), in this order:
  1. Exact or fuzzy match on `company` and `aliases`.
  2. Vendor match on `via_vendor`: return **all** events for that vendor, labelled as vendor matches ("accesso" → Village Roadshow + Sea Life). This is not ambiguity.
  3. If a query matches more than one company by name or alias ("Vibe" → TFE Hotels and Boost Juice), return candidates and ask which; never guess.
- `scams_to_expect`: ranking, fallback and claimed-data rules per §7.3. Top 5.
- `is_this_message_event_related`:
  - Signals, simple rules only: urgency language, links, requests for codes / passwords / payment or card details, requests to "confirm" details, a brand named in a recent event (in `message_text` or `claimed_sender`).
  - **Not in v1:** "mismatched sender" detection. It needs a list of official domains per company, which the schema does not hold; a wrong guess would mislead.
  - Output phrasing: "This has N signals common in scams" — **never** "this is safe" or "this is legitimate." With zero signals: "No common scam signals were detected. That does not mean the message is genuine."
  - Always include: don't tap links, contact the company through its official app or site, report to Scamwatch.
  - Do not log or store `message_text`. Track only the count of signals.
- Unknown company → say no incident is on record in our data, and that this does not mean no incident occurred.

## 11. Web page spec — `public/index.html`

Mobile-first (≥360px), no horizontal scroll, light + dark, accessible (labels, contrast, keyboard).

1. **Header:** name + one-liner + "Updated <date> · N incidents tracked"
2. **Brand picker:** search box + chips for all published events; multi-select
3. **Results, per brand selected:**
   - Status badge (confirmed / claimed / denied) + impact line (data exposed / no data exposure reported / no data taken / extent unknown) + date + source links
   - Scale where known (`affected_count_text`)
   - **Am I affected?** — first block on the card: `who_affected`, how the company is notifying people, link to its notice, HIBP check where `hibp_breach_id` exists, and the default line "This tool cannot check your personal details. If you fit the description and have not heard from the company, assume your details were included." For `none` / `none_reported` events: "nothing to check".
   - **What was taken** (with `data_notes` qualifiers; claimed data in a separate, clearly labelled "Claimed by attackers, not confirmed" block) / **What wasn't**
   - **Already being seen** — `observed_scams`, where recorded
   - **Scams to expect** (hero section, top 3, red flags expandable; fallback copy when data is unspecified, per §7.3)
   - **Do this today** (playbook steps, deduped across all selected brands)
   - "Check your email on HIBP" where `hibp_breach_id` exists, with HIBP attribution
4. **Paste a suspicious message** box → same code as the MCP tool, runs client-side, text never leaves the browser
5. **Latest incidents** list
6. **Footer:** "General information, not legal or security advice. Check the company's own notice." + Scamwatch link + generic HIBP link + data sources + link to `privacy.html` + "Use this in Claude/ChatGPT" connector instructions

**`privacy.html`:** plain-language statement of what is and isn't collected (no accounts, no emails, no message text; cookieless aggregate analytics via Umami; MCP calls counted by tool name only). Required for directory submissions and linked from `agents.json`.

No personal data collected on the page.

## 12. Build order and acceptance criteria

| # | Task | Done when |
|---|---|---|
| 1 | Create repo; scaffold `package.json`, Vitest, esbuild, zod schemas incl. vocabulary map | `npm test` and `npm run build` run |
| 2 | Seed `au-breaches.json` from §8 (34 published + 2 held back) | Validator passes; every published event has ≥1 source; held-back events absent from build output |
| 3 | `scam-patterns.json` (~16) + `playbooks/au.json` | Validator passes; playbook covers every data type used in a published event; `verify-links` run once, each link `ok` or `manual` and hand-checked |
| 4 | `load.ts`, `match.ts`, `forecast.ts`, `message-check.ts` | Unit tests pass (§13) |
| 5 | **After launch.** `api/mcp.ts` with 5 tools + `track.ts` | Local MCP inspector lists 5 read-only tools; each returns valid output for test inputs; one Umami event per call |
| 6 | `index.html` + `app.js` + `privacy.html` | Works at 375px; Woolworths example correct; Dan Murphy's shows the unspecified-data fallback; Regis shows a labelled claims block |
| 7 | `llms.txt`, `.well-known/agents.json`, `og.png` | Served at root; describe tools and data scope |
| 8 | README | Deploy steps, "add an event", "add a country", daily update routine, connector setup |
| 9 | Deploy to GitHub Pages through a GitHub Actions workflow (test → build → publish) | Page live at the Pages address or custom domain; a failing test blocks the publish |
| 10 | **After launch.** Choose the connector host and deploy `api/mcp.ts` | MCP reachable from Claude as a custom connector; submit to assistant directories |

**Daily update routine (from Dec 12):** re-read the source list → edit JSON → `npm run build` (validates) → `hibp-crossref` → push. Target: under 15 minutes a day.

## 13. Tests

- **Data:** every event validates; ids unique; dates ISO; `data_types` and `claimed_data_types` all in the vocabulary; every published event has ≥1 source; `exposed` events have data types or `data_types_unspecified`; no `published: false` event appears in loader output.
- **Match:** "woolies" → Woolworths; "Adina" → TFE Hotels; "accesso" → Village Roadshow + Sea Life (vendor match, both returned); "bookeasy" → Queensland National Parks; **"vibe" → candidates (TFE Hotels, Boost Juice), no single answer**; "qantas" → no incident on record (held back).
- **Forecast:**
  - Woolworths → includes points-expiring and impersonation-call patterns.
  - Monash IVF → identity takeover ranks first, and stays first when run repeatedly (deterministic tiebreak).
  - Dan Murphy's → generic fallback set with the "not said exactly what was taken" note.
  - Regis Healthcare → payroll-redirection pattern present with `basis: "claimed"`, ranked after confirmed patterns.
  - NAB and Coles → no forecast beyond the generic company-name phishing pattern.
- **Message check:** a points-expiring text with a link that names Woolworths → ≥2 signals + Woolworths related; a plain message with no signals → no "safe", "legitimate" or "genuine" assertion anywhere in the output (string test over all output paths); 5,001-character input → error.
- **HIBP input:** `scams_to_expect({ data_types: ["Email addresses", "Phone numbers"] })` maps to our keys; `"Driver's licenses"` → `drivers_licences`; `"Government issued IDs"` → `government_ids`; an unknown class lands in `unmapped`.
- **Tracking:** the Umami payload for a message check contains the signal count and no message text.

## 14. Guardrails

- Brands → data types only. Never host, link to or describe where to find leaked data.
- Every event shows status, impact and sources. Claims are labelled as claims, in data (`claimed_data_types`, `attacker_claims`) and in the UI.
- Reported downstream harm (e.g. crypto losses) is described as reports, never as established fact.
- Message checker flags risk; it never clears a message.
- No personal data stored or sent to analytics: no emails, no message text, no IPs, no per-user identifiers.
- Example lures are descriptions, not usable scam scripts.
- Summaries are written in our own words.
- HIBP data is attributed wherever shown (§9).

## 15. Metrics and readout

Track connector and web cohorts separately. Never headline raw sign-ups. **There is no per-user connector metric**: the endpoint has no auth and we keep no identifiers, by design.

| Metric | Source |
|---|---|
| Web: unique visitors, brands selected per visit, repeat visits | Umami |
| Connector: tool calls per day and per week, calls per tool | Umami server-side events |
| Connector: connects (proxy) | Count of MCP `initialize` requests |
| Top tool | Umami server-side events |
| Inbound asks (other countries, event types, B2B) | Reddit / LinkedIn / email |

**Thu Dec 24 — health check (launch + 6 days).** No graduate / kill call; there is not yet a second week to compare. Check: tracking works, data is current, directory submissions are in, launch-spike numbers recorded as the baseline.

**Fri Jan 1, 2027 — decision (launch + 14 days).** Read with the holiday dip in mind; compare week 2 against week 1, not against the launch day.

| Signal | Graduate to Full PRD | Kill / pivot |
|---|---|---|
| Connector tool calls | Week 2 ≥ week 1 | Falling toward zero in week 2 |
| Top tool | `scams_to_expect` or message check | Only `latest_events` |
| Inbound asks | ≥2 for another country or event type | None |
| Web | Repeat visits beyond the launch spike | One-day spike only |

Directory approval is tracked but is **not** a kill criterion; its timing is outside our control and the custom-connector URL works without it.

**Re-route triggers:** accounts, a database beyond static JSON, user-submitted reports, email capture, or a second country before the Jan 1 decision → stop and re-run the Track Router.

## 16. Schedule

| Date | Ship |
|---|---|
| Fri Dec 11 | Tasks 1–3. Content is the critical path: 34 events, ~16 patterns, AU playbook with checked links. Decide the domain (§19). |
| Sat Dec 12 | Tasks 4–5. Daily update routine starts. |
| Sun Dec 13 | Tasks 6–8 |
| Mon Dec 14 – Tue Dec 15 | Task 9: repo, GitHub Actions workflow, GitHub Pages live. Playbook links verified. |
| Tue Dec 15 – Thu Dec 17 | Fixes, daily incident updates, company notices added as first sources, launch assets (screenshots, 20s GIF, `og.png`) |
| **Fri Dec 18** | Launch: r/aussie, reply in the r/AskEngineers thread, LinkedIn |
| Sat Dec 19 – Wed Dec 23 | Tasks 5 and 10: connector built, hosted and submitted to assistant directories. Daily updates; vendor-contagion post (Accesso, Bookeasy); r/AusFinance (TFN angle) |
| **Thu Dec 24** | Health check |
| Fri Dec 25 – Thu Dec 31 | Daily updates continue (lighter cadence acceptable Dec 25–26) |
| **Fri Jan 1, 2027** | Graduate / kill decision |

## 17. Risks

| Risk | Mitigation |
|---|---|
| HIBP or a scam-checker extends into scam forecasting | Position as complementary; ship first; own AU specificity. HIBP currently holds 1 of 34 seed incidents. |
| Directory approval slow for security tools | Submit Dec 14 to all directories; web launch and custom-connector URL don't depend on approval; not a kill criterion |
| Inaccurate or outdated incident data | Status + impact labels, sources, `updated_at`, daily routine, company notices as first source |
| Single-source dependency on one news article | Add company notices daily; `verify-links` flags dead sources |
| Naming companies on the strength of attacker claims | `status: "claimed"` and `claimed_data_types` always labelled; summaries in our own words; sources shown |
| Message checker read as a safety guarantee | Never-safe wording enforced in code + string tests |
| Connector URL changes after people install it | Final domain decided Dec 11, live before the Dec 14 submission |
| Holiday traffic dip after Dec 20 | Launch Dec 18; decision moved to Jan 1 and read week over week |
| Platform policy shifts or ranking changes | Own the web page and `llms.txt`; track connector cohort separately |
| Public endpoint abuse | Input caps, stateless read-only tools, static data; the connector host's free-tier limits as the backstop (applies once the connector ships) |

## 18. Expansion path (only after the Jan 1 decision graduates)

1. NZ and UK breach datasets (`data/events/nz-breaches.json`, `playbooks/nz.json`)
2. Event types: tax season (ATO / IRD / HMRC), disaster charity scams, parcel season
3. Official domains per company → "mismatched sender" signal in the message checker
4. Per-event share cards generated at build
5. Optional alert email list (first new entity → Full PRD)
6. B2B feed for banks, telcos and employers

## 19. Decisions and open questions

| Question | Decision |
|---|---|
| Email capture at connect time | **No for v1.** Listed as a non-goal and a re-route trigger. |
| Shareable Scam Forecast card | **One static `og.png` for v1.** Per-event cards move to §18. |
| Domain | **Open — decide Fri Dec 11.** Check `scamforecast.app` and alternatives. Launch can use the GitHub Pages address (`jerrysoer.github.io/scam-forecast`). A custom domain should be set before the connector is submitted to directories, because the connector URL is what users install. |
| Umami | **Open.** Jerry creates the Umami Cloud site and supplies the website ID. |
| Remaining sources | **Open.** Qantas and Adventure Kings need a source; Crown, OFX and Dan Murphy's details need the company notices (§8). |

## 20. Change log — v1.1 (Fri Dec 11, 2026)

| Area | Change |
|---|---|
| Build | "No build step" replaced by one esbuild step so the page and MCP share code; zod kept out of the browser. |
| Event schema | `status` split into `status` + `data_impact` + `published`. Added `date_precision`, `date_label`, `incident_start/end`, `data_types_unspecified`, `claimed_data_types`, `data_notes`, `affected_count_text`, `observed_scams`, `notes`. `source_url` → `sources[]`. |
| Vocabulary | Verified against HIBP's 168 data classes. Fixed 5 mappings (driver's licenses, booking details, personal health data, loyalty program details, no "Salaries"). Added `government_ids`, `usernames`, `geographic_locations`, `places_of_birth`, `financial_transactions`, `social_media_profiles`. Map moved from `scam-patterns.json` to `schema.ts`. |
| Seed data | Re-read the source: 34 companies (was 28). Added Queensland National Parks and Who Gives a Crap; Nestlé, Boost Juice, Bunnings and Crown now sourced. Corrected Estia, Regis, Monash IVF, OFX, Origin, Snowys, VCAA. |
| Forecast | Weighted, deterministic ranking with tiebreak; fallback for unspecified data; claimed-data handling. |
| Matching | Vendor match returns all events; ambiguous aliases ("Vibe") return candidates. |
| Playbook | `by_data_type` is partial; link checking moved to a separate script that never blocks a deploy. |
| HIBP | Terms read and recorded (CC BY 4.0 attribution). Cross-reference yields 1 of 34 today; generic HIBP link added. |
| MCP | Stateless; read-only annotations; input caps; default country; "mismatched sender" signal dropped from v1. |
| Web | Impact line, claims block, "already being seen", scale, `privacy.html`, `og.png`. |
| Metrics | Per-user connector metrics removed; server-side Umami events replace log scraping. Dec 24 becomes a health check; decision moved to Jan 1, 2027; directory approval no longer a kill criterion. |
| Open questions | Email capture and share card decided; domain and Umami ID still open. |
| v1.2, Dec 11 | Added "Am I affected?" block and fields (`who_affected`, `notification`, `notice_link`). Points-expiring pattern now requires `loyalty_numbers`. Preview finding: 12 of 34 incidents get a generic result (7 unspecified data, 5 no exposure), so company notices are the main lever on usefulness. |
| v1.3, Dec 12 | **Hosting changed:** the web page launches on GitHub Pages, built and tested by GitHub Actions; the repo is public. The MCP connector moves to the week after launch on a host chosen then, because GitHub Pages cannot run code and Actions cannot answer live requests. Web analytics use Umami's browser script. Connector metrics in §15 start when the connector ships, so the Jan 1 decision reads web metrics for two weeks and connector metrics for a shorter window. Preview additions since v1.2: combined exposure, sensitivity tiers, company quotes, service-status and contact-rule blocks, "breach not listed" mode, pattern 17 (travel documents), `not_known_taken` impact value; 36 incidents, 7 checked against the company's own notice. |
| v1.3, Dec 12 (updates) | **How the data updates (decided):** the nightly sweep proposes each change as a pull request with its sources; Jerry approves; GitHub Actions tests, builds and publishes. Nothing about a named company goes live without a person approving it. A daily GitHub Action checks every source and official link and fails if one breaks. The sweep needs write access to the repo, set up once the repo exists. |
