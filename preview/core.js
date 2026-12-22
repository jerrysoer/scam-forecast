/* Scam Forecast preview: data + pure logic (PRD v1.1 §7, §10). Shared by the page and the node test. */
const UPDATED = "2026-12-21";
const SRC = { label: "The Nightly, list of hacked Australian companies (updated 11 Dec 2026)", url: "https://thenightly.com.au/australia/listed-every-aussie-company-targeted-by-hacks-c-23282109" };

const TYPE_LABELS = {
  names: "Names", usernames: "Usernames or login names", email_addresses: "Email addresses", phone_numbers: "Phone numbers",
  physical_addresses: "Home or postal addresses", geographic_locations: "Postcode or state", dates_of_birth: "Dates of birth",
  places_of_birth: "Places of birth", genders: "Gender", passwords: "Passwords", security_questions: "Security questions and answers",
  credit_cards: "Credit card details", bank_account_numbers: "Bank account details", financial_transactions: "Transfer or transaction history",
  government_ids: "Government ID numbers", passport_numbers: "Passport details", drivers_licences: "Driver's licence details",
  ip_addresses: "IP addresses", device_information: "Device information", social_media_profiles: "Social media details",
  purchase_history: "Purchase history", booking_details: "Booking details", health_information: "Health information",
  employment_details: "Employment details", salary_details: "Salary or payroll details", loyalty_numbers: "Loyalty membership numbers",
  ticket_barcodes: "Ticket or pass barcodes", trading_account_numbers: "Trading account numbers", medicare_numbers: "Medicare numbers",
  tax_file_numbers: "Tax file numbers", superannuation_details: "Superannuation details", abns: "ABNs"
};
const HIBP_MAP = {
  "names": "names", "usernames": "usernames", "email addresses": "email_addresses", "phone numbers": "phone_numbers",
  "physical addresses": "physical_addresses", "geographic locations": "geographic_locations", "dates of birth": "dates_of_birth",
  "places of birth": "places_of_birth", "genders": "genders", "passwords": "passwords",
  "security questions and answers": "security_questions", "credit cards": "credit_cards", "bank account numbers": "bank_account_numbers",
  "financial transactions": "financial_transactions", "government issued ids": "government_ids", "passport numbers": "passport_numbers",
  "driver's licenses": "drivers_licences", "ip addresses": "ip_addresses", "device information": "device_information",
  "social media profiles": "social_media_profiles", "purchases": "purchase_history", "booking details": "booking_details",
  "personal health data": "health_information", "employers": "employment_details", "occupations": "employment_details",
  "job titles": "employment_details", "income levels": "salary_details", "earnings": "salary_details",
  "loyalty program details": "loyalty_numbers", "taxation records": "tax_file_numbers"
};
const HEAVY = new Set(["government_ids", "passport_numbers", "drivers_licences", "medicare_numbers", "tax_file_numbers",
  "bank_account_numbers", "credit_cards", "trading_account_numbers", "health_information", "passwords",
  "superannuation_details", "ticket_barcodes", "booking_details", "loyalty_numbers"]);

// Incidents default to Australia. For another country pass { country: "NZ" } in the last argument:
// the code becomes the id prefix and decides which country's page lists the incident.
function ev(id, company, date, sector, status, impact, types, o) {
  const cc = (o && o.country) || "AU";
  return Object.assign({
    id: cc.toLowerCase() + "-" + date + "-" + id, country: cc, event_type: "breach", company, aliases: [], sector, date,
    date_precision: "day", status, data_impact: impact, published: true, data_types: types,
    data_types_unspecified: false, sources: [SRC], updated_at: UPDATED
  }, o || {});
}
const C = "confirmed", X = "exposed";
const EVENTS = [
  ev("nestle", "Nestlé", "2026-12-11", "food", C, X, [], { aliases: ["Nestle"], data_types_unspecified: true,
    data_notes: "Staff, partner and some customer data. It is not known whether Australians are affected.",
    attacker_claims: "Two ransomware groups have claimed responsibility. One says it holds 51GB of data including ID photos and payment logs.",
    summary: "The Swiss food company confirmed that staff, partner and some customer data was accessed. Its Australian staff were warned to watch for scams." }),
  ev("boost-juice", "Boost Juice", "2026-12-10", "retail", C, X, ["names", "dates_of_birth", "genders", "email_addresses", "geographic_locations"], {
    aliases: ["Vibe Rewards", "Vibe", "Boost"], data_notes: "Postcode and state only, not full addresses.",
    summary: "Details of Vibe Rewards members were accessed through a third-party provider that has not been named." }),
  ev("bunnings", "Bunnings", "2026-12-10", "retail", C, X, ["names", "email_addresses", "phone_numbers", "physical_addresses", "purchase_history"], {
    aliases: ["Bunnings Warehouse"], affected_count_text: "Up to 70,000 customers", data_notes: "Phone numbers for some customers only.",
    summary: "Names, emails and some phone numbers of up to 70,000 customers were taken." }),
  ev("nab", "National Australia Bank", "2026-12-09", "finance", C, "none_reported", [], { aliases: ["NAB"],
    summary: "A cyber incident disrupted NAB's systems and left customers unable to use the website or apps. No data theft has been reported." }),
  ev("megaport", "Megaport", "2026-12-09", "technology", C, X, [], { data_types_unspecified: true,
    data_notes: "The company describes it as limited customer information.",
    notes: "Some users have reported cryptocurrency losses after the incident. These are reports, not confirmed findings.",
    summary: "Five servers at the cloud infrastructure company were compromised and limited customer information was accessed." }),
  ev("mcphersons", "McPherson's Limited", "2026-12-09", "retail", C, "none_reported", [], {
    aliases: ["McPhersons", "Manicare", "Swisspers", "Lady Jayne", "Dr LeWinn's", "Maseur"],
    summary: "A cyber attack stopped the health and beauty supplier from fulfilling new orders. No data theft has been reported." }),
  ev("4wd-supacentre", "4WD Supacentre", "2026-12-09", "retail", C, X, ["names", "credit_cards", "email_addresses", "phone_numbers"], {
    aliases: ["4WD Supa Centre", "Supacentre"],
    summary: "Customer names, credit card details, emails and phone numbers were taken." }),
  ev("tfe-hotels", "TFE Hotels", "2026-12-07", "travel", C, X, ["names", "email_addresses", "phone_numbers", "booking_details"], {
    aliases: ["Adina", "Vibe Hotels", "Vibe", "Travelodge", "Hotel Kurrajong"], data_notes: "Booking details are stay dates and booking references.",
    summary: "Guest details for Adina, Vibe, Travelodge and Hotel Kurrajong stays were taken, including stay dates and booking references." }),
  ev("estia-health", "Estia Health", "2026-12-07", "health", C, "unknown", [], { aliases: ["Estia"],
    attacker_claims: "An extortion group claims to hold 15,000 sensitive files and says it will publish them by 14 December.",
    summary: "The aged-care provider confirmed it was hacked. It has not yet said what data was involved." }),
  ev("doordash", "DoorDash", "2026-12-07", "food delivery", C, X, ["names", "email_addresses", "physical_addresses", "phone_numbers"], {
    incident_start: "2026-10-22", affected_count_text: "About 274 million accounts worldwide", hibp_breach_id: "DoorDash2026",
    summary: "A global breach exposed names, emails, addresses and phone numbers of DoorDash accounts." }),
  ev("woolworths", "Woolworths", "2026-12-04", "retail", C, X, ["names", "email_addresses", "dates_of_birth", "phone_numbers", "loyalty_numbers"], {
    aliases: ["Woolies", "Everyday Rewards"],
    summary: "Customer details were taken, including birthdays and Everyday Rewards membership numbers." }),
  ev("australia-post", "Australia Post", "2026-12-04", "postal", C, X, ["names", "physical_addresses", "email_addresses", "phone_numbers", "dates_of_birth", "salary_details", "superannuation_details"], {
    aliases: ["AusPost", "Aus Post"], data_notes: "Covers customers and employees. Salary and super data relates to employees. Phone numbers are inferred from 'contact details' in the source.",
    summary: "Customer and employee details were taken. For employees this includes salary and superannuation data." }),
  ev("cabrini-health", "Cabrini Health", "2026-12-03", "health", C, X, ["health_information"], { aliases: ["Cabrini"],
    data_notes: "Limited patient information was potentially taken, along with business data.",
    summary: "Hackers got into an administrative staff account and may have taken business data and limited patient information." }),
  ev("crown-resorts", "Crown Resorts", "2026-12-03", "hospitality", C, X, ["names", "physical_addresses", "phone_numbers", "loyalty_numbers", "drivers_licences"], {
    aliases: ["Crown", "Crown Rewards", "Crown Casino"], data_notes: "Driver's licence details for some guests only.",
    summary: "Guest names, addresses, phone numbers and Crown Rewards numbers were accessed, plus driver's licence details for some guests." }),
  ev("dan-murphys", "Dan Murphy's", "2026-12-02", "retail", C, X, [], { aliases: ["Dan Murphys", "Dans"], data_types_unspecified: true,
    data_notes: "Personal information of some loyalty club members.",
    summary: "Personal information belonging to some loyalty club members was taken. The company has not listed which details." }),
  ev("monash-ivf", "Monash IVF", "2026-12-01", "health", C, X, ["names", "email_addresses", "phone_numbers", "dates_of_birth", "government_ids", "medicare_numbers", "bank_account_numbers"], {
    data_notes: "The source says 'government IDs' and 'bank/financial details' without more detail. Email and phone are inferred from 'contact details'.",
    summary: "Patient details were taken, including government IDs, Medicare numbers and financial details." }),
  ev("regis-healthcare", "Regis Healthcare", "2026-12-01", "health", C, X, [], { aliases: ["Regis", "Regis Aged Care"], data_types_unspecified: true,
    data_notes: "The company says limited employee, resident and visitor data was accessed.",
    claimed_data_types: ["employment_details", "salary_details", "health_information"],
    attacker_claims: "An extortion group claims to have published thousands of employee IDs, payroll details and residents' mobility records.",
    summary: "The aged-care provider said limited employee, resident and visitor data was accessed." }),
  ev("lorna-jane", "Lorna Jane", "2026-11-30", "retail", C, X, ["names", "email_addresses", "phone_numbers", "purchase_history"], {
    data_notes: "Accessed through an external provider. Email and phone are inferred from 'contact details'.",
    summary: "Customer names, contact details and online purchase history were accessed through an external provider." }),
  ev("kinatico", "Kinatico", "2026-11-27", "employment screening", C, X, ["names", "genders", "dates_of_birth", "places_of_birth", "physical_addresses", "government_ids", "employment_details"], {
    aliases: ["CVCheck"], affected_count_text: "Up to 320 people", data_notes: "Government ID means passport or driver's licence numbers.",
    summary: "Identity and employer details of up to 320 people were accessed, including passport or driver's licence numbers." }),
  ev("flight-centre", "Flight Centre", "2026-11-26", "travel", C, X, ["booking_details", "passport_numbers", "health_information"], {
    data_notes: "Passport details and health or mobility details for some customers only.",
    summary: "Booking records were taken, along with some passport details and some customer health and mobility details." }),
  ev("peninsula-energy", "Peninsula Energy", "2026-11-25", "energy", C, "none_reported", [], {
    summary: "Operating system software at the company's US-based Lance project was breached. No personal data theft has been reported." }),
  ev("village-roadshow", "Village Roadshow Theme Parks", "2026-11-22", "entertainment", C, X, ["names", "genders", "email_addresses", "phone_numbers", "ticket_barcodes"], {
    aliases: ["Village Roadshow", "Movie World", "Sea World", "Wet n Wild"], via_vendor: "Accesso", data_notes: "Some ticket barcodes.",
    summary: "Customer details and some ticket barcodes were taken through ticketing provider Accesso." }),
  ev("bell-financial", "Bell Financial", "2026-11-20", "finance", C, X, ["names", "trading_account_numbers", "tax_file_numbers", "physical_addresses", "phone_numbers"], {
    aliases: ["Bell Financial Group", "Bell Potter", "Bell Direct"],
    summary: "Names, trading account numbers, tax file numbers, addresses and phone numbers were accessed." }),
  ev("coles", "Coles", "2026-11-16", "retail", C, "none", [], { aliases: ["Flybuys"],
    summary: "Coles reported an incident and said no personal data was stolen." }),
  ev("sea-life", "Sea Life Aquariums", "2026-11-14", "entertainment", C, X, ["names", "dates_of_birth", "physical_addresses", "phone_numbers", "email_addresses", "ticket_barcodes"], {
    aliases: ["Sea Life", "SEA LIFE Sydney", "SEA LIFE Melbourne"], via_vendor: "Accesso",
    summary: "Annual pass holders' details and pass barcodes were taken through ticketing platform Accesso." }),
  ev("vcaa", "Victorian Curriculum and Assessment Authority", "2026-11-12", "education", C, "none_reported", [], { aliases: ["VCAA"],
    summary: "The authority's website was hacked. It denies claims that exam papers were stolen." }),
  ev("qld-national-parks", "Queensland National Parks", "2026-11-12", "travel", C, X, ["names", "physical_addresses", "email_addresses", "phone_numbers", "booking_details"], {
    aliases: ["Queensland Parks", "QLD National Parks", "QPWS"], via_vendor: "Bookeasy",
    observed_scams: "Scammers are reported to be sending fake WhatsApp messages and emails that ask campers to confirm payment details.",
    summary: "Camping booking details were taken in a breach of third-party booking platform Bookeasy." }),
  ev("tca-accountants", "TCA Accountants", "2026-11-11", "finance", "claimed", "unknown", [], {
    claimed_data_types: ["tax_file_numbers", "bank_account_numbers", "abns"],
    attacker_claims: "A ransomware group claims to hold 60GB of the Darwin firm's data. Unconfirmed reports say it includes tax file numbers, bank details, ABNs and tax records.",
    summary: "A ransomware group claims to have taken data from the Darwin accounting firm. The reports are unconfirmed." }),
  ev("cabcharge", "Cabcharge", "2026-11-03", "transport", C, X, [], { aliases: ["13cabs"], data_types_unspecified: true,
    data_notes: "Some personal information dated before November 2022, accessed through a third-party system.",
    summary: "Some personal information from before November 2022 was accessed through a third-party system." }),
  ev("who-gives-a-crap", "Who Gives a Crap", "2026-10-25", "retail", C, X, ["names", "email_addresses", "physical_addresses", "phone_numbers", "purchase_history"], {
    date_precision: "month", date_label: "Late October 2026", data_notes: "Purchase history means total spend with the company.",
    summary: "Customer names, emails, mailing addresses, phone numbers and total spend were exposed." }),
  ev("quest", "Quest Apartment Hotels", "2026-10-26", "travel", C, X, ["booking_details", "names", "physical_addresses", "email_addresses", "phone_numbers", "dates_of_birth"], {
    aliases: ["Quest", "Quest Apartments"], data_notes: "Also guest preferences. Email and phone are inferred from 'contact details'.",
    summary: "Booking details and guest information were taken, including addresses and birth dates." }),
  ev("snowys", "Snowys Camping Goods", "2026-11-16", "retail", C, X, ["names", "email_addresses", "phone_numbers", "usernames", "passwords"], {
    aliases: ["Snowys", "Snowys Outdoors"], incident_start: "2026-10-05", incident_end: "2026-11-16",
    data_notes: "Malicious code on the website captured details entered between 5 October and 16 November. The data may have included these items.",
    summary: "Malicious code on the retailer's website captured personal details, possibly including login details and passwords." }),
  ev("ofx", "OFX", "2026-09-25", "finance", C, X, ["names", "usernames", "email_addresses", "phone_numbers", "dates_of_birth", "employment_details", "security_questions", "financial_transactions", "social_media_profiles", "ip_addresses", "device_information"], {
    date_precision: "month", date_label: "Late September 2026",
    data_notes: "The source says 'login details'. It does not say whether passwords were included. Some job applicants' information was also accessed.",
    summary: "A wide range of customer details was accessed at the money transfer firm, including security question answers and transfer histories." }),
  ev("origin-energy", "Origin Energy", "2026-07-05", "energy", C, X, ["government_ids"], {
    date_precision: "month", date_label: "Early July 2026", data_types_unspecified: true, affected_count_text: "About 900,000 people",
    data_notes: "Some ID numbers and government concession numbers, plus other customer information that has not been itemised.",
    summary: "Customer information for about 900,000 people was exposed, including some ID numbers and government concession numbers." })
];

/* Who was affected, as stated in the source. notification and notice_link stay empty until company notices are added. */
const WHO = {
  "nestle": "Staff, partners and some customers. It is not known whether Australians are included.",
  "boost-juice": "Vibe Rewards members.",
  "bunnings": "Up to 70,000 customers.",
  "megaport": "A limited number of customers.",
  "4wd-supacentre": "Customers.",
  "tfe-hotels": "Guests of Adina, Vibe, Travelodge and Hotel Kurrajong (Canberra).",
  "doordash": "DoorDash account holders worldwide.",
  "woolworths": "Customers, including Everyday Rewards members.",
  "australia-post": "Customers and employees.",
  "cabrini-health": "A limited number of patients.",
  "crown-resorts": "Guests and Crown Rewards members.",
  "dan-murphys": "Some loyalty club members.",
  "monash-ivf": "Patients.",
  "regis-healthcare": "Employees, residents and visitors.",
  "lorna-jane": "Customers who shopped online.",
  "kinatico": "Up to 320 people.",
  "flight-centre": "Customers with bookings.",
  "village-roadshow": "Customers who bought tickets.",
  "sea-life": "Annual pass holders.",
  "qld-national-parks": "People who booked camping through the parks booking service.",
  "cabcharge": "People whose information dates from before November 2022.",
  "who-gives-a-crap": "Customers.",
  "quest": "Guests.",
  "snowys": "People who entered details on the website between 5 October and 16 November 2026.",
  "ofx": "Customers, and some other people who dealt with the firm, including job applicants.",
  "origin-energy": "About 900,000 customers."
};

for (const e of EVENTS) { const k = e.id.replace(/^[a-z]{2}-\d{4}-\d{2}-\d{2}-/, ""); if (WHO[k]) e.who_affected = WHO[k]; }
const WHO_UNUSED = Object.keys(WHO).filter(k => !EVENTS.some(e => e.id.endsWith("-" + k)));

/* Corrections from company notices read on 11 Dec 2026 (snapshots in research/snapshots). Quotes are verbatim. */
const NL = (label, url) => ({ label, url, official: true, verified_at: "2026-12-11" });
const NOTICE = {
  "woolworths": {
    notice_link: Object.assign(NL("Woolworths Group cyber incident updates", "https://woolworthsgroup.com.au/au/en/cyber-incident.html"), { verified_at: "2026-12-14" }),
    notification: "Woolworths says its incident page is the best place for current information. Its support line is 1300 906 598.",
    contact_rule: { text: "Woolworths says the main risk is phishing emails, texts or scam calls pretending to be Woolworths or Everyday Rewards.", quote: "We will never call or send you a message asking for your password or banking details." },
    quotes: ["Following criminal cyber attacks, Woolworths Group made the difficult but necessary decision to shut down a number of systems to protect our customers."],
    service_impact: { as_of: "2026-12-14", items: [
      ["Shopping in store", true], ["Earning Everyday Rewards points by scanning your card", true],
      ["Spending Everyday Rewards dollars in store, including Bank for Christmas", true],
      ["Online shopping and delivery (Woolworths, Big W, Milkrun)", false],
      ["Using Woolworths Group gift cards in store, including Wish, Big W, Dan Murphy's and BWS", true],
      ["Buying Woolworths Group gift cards in store", true],
      ["Gift cards bought through the Everyday Rewards app and website", false]],
      note: "Woolworths says gift cards can be used in store, not online. It says most refunds for undelivered orders have been processed. If yours has not, it says to call 1300 906 598. For online orders paid with a gift card it says it is working on returning the money and no action is needed for now; its number for more information is 1800 000 610." },
    data_types: ["names", "dates_of_birth", "physical_addresses", "email_addresses", "phone_numbers", "loyalty_numbers"],
    data_notes: "Woolworths' page says its initial investigations showed the compromised data includes first and last names, email addresses, phone numbers, addresses, dates of birth and Everyday Rewards loyalty card numbers.",
    notes: "Woolworths is investigating a further attack after the first incident announced on 4 December, and shut its online retail operations as a precaution."
  },
  "tfe-hotels": {
    notice_link: NL("TFE Hotels important notice", "https://www.tfehotels.com/en/important-notice/"),
    not_exposed: ["credit_cards", "bank_account_numbers", "government_ids"], incident_start: "2026-12-07",
    notification: "TFE says it is contacting and supporting those impacted, including guests.",
    contact_rule: { text: "If you get a payment request you were not expecting, TFE says to contact your hotel directly using the phone number on its official website before paying." },
    quotes: ["The information accessed may include guest names, contact details, stay dates and/or booking references.", "Importantly, credit card or bank account details and identification documents were not involved, and TFE's internal systems were not affected."],
    data_notes: "Held on a third-party platform that supports TFE's guest web app. The company says the details 'may include' these items.",
    who_affected: "A subset of guests. TFE has not said how many or at which hotels."
  },
  "ofx": {
    notice_link: NL("OFX cybersecurity incident page", "https://www.ofx.com/en-au/security/incident/"),
    notification: "OFX says it has been directly contacting affected clients and individuals.",
    quotes: ["The investigation confirmed the databases supporting OFX's client platforms were not accessed.", "OFX has not identified any unauthorised access to client accounts or funds."]
  },
  "regis-healthcare": {
    notice_link: Object.assign(NL("Regis Healthcare: Important message about a cyber security incident, 8 December 2026", "https://www.regis.com.au/newsroom-important-message-about-a-cyber-security-incident-affecting-regis-healthcare/"), { verified_at: "2026-12-13" }),
    notification: "Regis says it will contact affected people directly as its investigation progresses, and will post wider updates on its website.",
    quotes: ["At this stage, we are aware that some limited employee, resident and visitor data has been impacted.", "Our initial investigation has not found any impact to resident clinical information, identity documents or government identifiers, or bank account details or other financial information."],
    data_notes: "Regis says some limited employee, resident and visitor data was impacted. It has not listed which details. It says its initial investigation found no impact to resident clinical information, identity documents, government identifiers, bank account details or other financial information.",
    who_affected: "Employees, residents and visitors. Regis has not said how many.",
    summary: "The aged-care provider says it is investigating a cyber security incident and that some limited employee, resident and visitor data has been impacted."
  },
  "kinatico": {
    notice_link: NL("Kinatico ASX release, 27 November 2026", "https://announcements.asx.com.au/asxpdf/20261127/pdf/0774zl1023pfpc.pdf"),
    data_types: ["names", "genders", "dates_of_birth", "places_of_birth", "physical_addresses", "government_ids", "employment_details", "email_addresses", "phone_numbers"],
    not_exposed: ["credit_cards", "bank_account_numbers"],
    notification: "Kinatico says it will contact affected individuals directly.",
    quotes: ["There was no access to scanned identity documentation, customer credit cards, payment, or bank details."],
    data_notes: "Passport or driver's licence numbers were accessed for 19 people only. For 288 people the data was names, email addresses, location or mobile number.",
    who_affected: "320 people who used its legacy Cited platform: 13 with personal details, 19 with those plus passport or licence numbers, 288 with names and contact details."
  },
  "australia-post": {
    date: "2026-12-08", incident_start: "2026-12-04",
    data_types: ["names", "physical_addresses", "email_addresses"],
    extra_groups: [{ label: "Current and former staff only", types: ["phone_numbers", "dates_of_birth", "salary_details", "superannuation_details"] }],
    not_exposed: ["bank_account_numbers", "credit_cards", "tax_file_numbers", "passport_numbers", "drivers_licences"],
    notification: "Australia Post says it is contacting impacted people by email or mail where possible, and that you can contact it to find out whether your information was accessed.",
    quotes: ["Customer data \u201cwas limited to name, address and email only\u201d.", "Importantly, we can confirm there was no data relating to banking or credit card details or identification documents such as tax file numbers, passports or driver's licences."],
    quote_source: { label: "Australia Post statement, as quoted by Cyber Daily", url: "https://www.cyberdaily.au/security/14551-australia-post-discloses-cyber-attack-employee-customer-data-compromised", official: false, verified_at: "2026-12-11" },
    data_notes: "The forecast below is for customers. Staff had more taken, shown separately.",
    affected_count_text: "Reported as about 5 million customers and 335,000 current and former staff",
    who_affected: "Customers, and current and former staff.",
    summary: "Australia Post found unauthorised access to customer and staff data on 4 December and disclosed it on 8 December. Customer data was limited to name, address and email."
  }
};
const ABC_LATEST = { label: "ABC News, 11 December 2026", url: "https://www.abc.net.au/news/2026-12-11/cyber-attacks-woolworths-bunnings-latest/107487496", official: false, verified_at: "2026-12-12" };
const PRESS = (label, url) => ({ label, url, official: false, verified_at: "2026-12-12" });
EVENTS.push(ev("attorney-generals-department", "Attorney-General's Department", "2026-12-11", "government", C, X,
  ["names", "genders", "email_addresses", "phone_numbers", "physical_addresses", "dates_of_birth"], { aliases: ["AGD", "Family Dispute Resolution register", "FDR register"],
  summary: "The federal department says an unauthorised party accessed personal information on its register of family dispute resolution practitioners." }));
EVENTS.push(ev("queensland-department-of-justice", "Queensland Department of Justice", "2026-12-10", "government", C, X, [], { aliases: ["Qld Department of Justice", "Office of Liquor and Gaming Regulation", "Queensland courts"], data_types_unspecified: true,
  summary: "About 11,200 documents were accessed after staff were targeted by a caller posing as IT support, the Queensland Government says." }));
EVENTS.push(ev("regional-australia-bank", "Regional Australia Bank", "2026-12-09", "finance", C, X,
  ["names", "email_addresses", "phone_numbers", "bank_account_numbers", "financial_transactions"], { aliases: ["RAB"],
  summary: "The bank says some banking information may be involved, including contact, account and past transaction details. It is still working out which members are affected." }));
EVENTS.push(ev("1bill", "1Bill (Origin Energy)", "2026-12-14", "energy", C, "unknown", [], { aliases: ["1Bill", "Origin 1Bill"], data_types_unspecified: true, sources: [],
  summary: "Origin Energy says unauthorised access to the customer systems of its 1Bill bill-management subsidiary was found through its own security testing. It has not yet said what data was involved." }));
EVENTS.push(ev("david-jones", "David Jones", "2026-12-11", "retail", C, X,
  ["names", "email_addresses", "physical_addresses", "phone_numbers", "dates_of_birth", "purchase_history"], { aliases: ["David Jones Rewards"], sources: [],
  summary: "The retailer, which is in voluntary administration, says personal information in its customer information system was accessed." }));
EVENTS.push(ev("virgin-australia", "Virgin Australia", "2026-12-11", "travel", C, X,
  ["names", "email_addresses", "employment_details"], { aliases: ["Virgin"], sources: [],
  summary: "Virgin Australia says an unauthorised party accessed information on current and former employees and contractors. It says its own systems and customers were not affected." }));
Object.assign(NOTICE, {
  "1bill": {
    notice_link: Object.assign(NL("Origin Energy ASX release, 14 December 2026: 1Bill investigating cyber security incident", "https://announcements.asx.com.au/asxpdf/20261214/pdf/077szg01ttlq1v.pdf"), { verified_at: "2026-12-14" }),
    quotes: ["Unauthorised access to 1Bill's customer systems was identified through security testing conducted by Origin.", "Customers who have used 1Bill's services are encouraged to remain alert to potential scams and unusual emails, text messages and calls."],
    who_affected: "People who have used 1Bill's services. Origin has not said how many.",
    notification: "Origin says it has notified the Australian Cyber Security Centre and will engage with the Office of the Australian Information Commissioner. It has not said how customers will be told.",
    data_notes: "Origin says it is still working out the extent of the access and the scope of the data affected. This is a separate incident from the Origin Energy customer data breach earlier this year.",
    contact_rule: { text: "Origin says customers who have used 1Bill's services should stay alert to potential scams and unusual emails, text messages and calls." }
  },
  "david-jones": {
    quote_source: Object.assign(PRESS("David Jones statement, as quoted by iTnews, 11 December 2026", "https://www.itnews.com.au/news/david-jones-customer-information-system-breached-631063"), { verified_at: "2026-12-14" }),
    quotes: ["Online or app redemptions of David Jones Rewards vouchers will continue to be accepted as normal."],
    who_affected: "David Jones customers. The retailer has not said how many.",
    notification: "iTnews reports that David Jones apologised and said it would contact impacted customers directly.",
    data_notes: "iTnews reports the retailer says names, email addresses, postal addresses, phone numbers, dates of birth and historical purchase details were accessed, along with data about customers' participation in David Jones Rewards. The report says in-store redemption of email Rewards vouchers is suspended and customers are asked to reset account passwords.",
    notes: "This is a news report quoting the company. The company's own notice has not been read."
  },
  "virgin-australia": {
    quote_source: Object.assign(PRESS("Virgin Australia statement, as quoted by SBS News, 12 December 2026", "https://www.sbs.com.au/news/article/cyber-attacks-cause-mass-disruption-worldwide-as-more-australian-companies-breached/aqxajbe94"), { verified_at: "2026-12-14" }),
    quotes: ["Virgin Australia's own systems remain secure, and there has been no impact on our operations and customers"],
    who_affected: "Current and former employees and contractors. Virgin Australia has not said how many.",
    data_notes: "SBS reports Virgin Australia says names, work email addresses and job titles were accessed. This is a news report quoting the company; the company's own notice has not been read.",
    notes: "Customers are not reported as affected. Staff and contractors may still get messages that use their work details."
  }
});
/* Catch-up of 14 Dec 2026: incidents disclosed 1 to 14 December that the nightly sweep had missed. Every source was read in a browser on 14 December; quotes are verbatim. */
const NL14 = (label, url) => Object.assign(NL(label, url), { verified_at: "2026-12-14" });
const PRESS14 = (label, url) => Object.assign(PRESS(label, url), { verified_at: "2026-12-14" });
const U = { data_types_unspecified: true, sources: [] }, S0 = { sources: [] };
EVENTS.push(
  ev("mind-australia", "Mind Australia", "2026-12-14", "health", C, "unknown", [], Object.assign({}, U,
    { summary: "The mental health service says its investigation has confirmed some unauthorised access to its system. It has not yet said what information was involved." })),
  ev("afg", "AFG (Australian Finance Group)", "2026-12-12", "finance", C, "none_reported", [], Object.assign({}, S0, { aliases: ["AFG", "Australian Finance Group", "BrokerEngine"],
    summary: "The mortgage aggregator says it found suspicious activity on its BrokerEngine platform for brokers and took it offline. It says it has not found evidence that broker or customer personal data was accessed." })),
  ev("energy-queensland", "Energy Queensland (Yurika Metering)", "2026-12-12", "energy", C, "unknown", [], Object.assign({}, U, { aliases: ["Yurika", "Yurika Metering", "Energy Queensland"], via_vendor: "InfoDynamics",
    date_precision: "month", date_label: "December 2026",
    summary: "Energy Queensland says it is investigating unauthorised access to an externally hosted platform used by Yurika Metering. It has not said what data was involved." })),
  ev("qrida", "QRIDA", "2026-12-11", "government", C, X, ["names", "physical_addresses", "dates_of_birth", "phone_numbers"], Object.assign({}, S0, { aliases: ["Queensland Rural and Industry Development Authority", "ApplyOnline"],
    affected_count_text: "12 application profiles",
    summary: "The Queensland grants and loans authority says information linked to 12 application profiles in its ApplyOnline portal was accessed." })),
  ev("north-sydney-council", "North Sydney Council", "2026-12-11", "government", C, "none", [], Object.assign({}, S0,
    { summary: "The council says a cyber incident took its online services down, and that its investigation found residents' personal information was not accessed. The services are back." })),
  ev("queensland-parliament", "Queensland Parliament", "2026-12-11", "government", C, "none", [], Object.assign({}, S0, { aliases: ["Queensland Parliamentary Service", "Qld Parliament"],
    date_precision: "month", date_label: "December 2026",
    summary: "The Queensland Parliamentary Service says attempted attacks on its public website were unsuccessful and no data was compromised. It took the website offline as a precaution." })),
  ev("university-of-sydney", "University of Sydney", "2026-12-11", "education", C, "none_reported", [], Object.assign({}, S0, { aliases: ["USyd", "Sydney Uni", "Sydney University"],
    summary: "The university confirmed a cyber incident at its School of Mathematics and Statistics and took servers offline. It says there is no evidence any data was accessed." })),
  ev("latrobe-community-health", "Latrobe Community Health Service", "2026-12-10", "health", C, X, [], Object.assign({}, U, { aliases: ["LCHS", "Latrobe Community Health"],
    summary: "The Victorian health service says an external party accessed internal information, and that data about some people who use or work in its services has been published online." })),
  ev("4cyte-pathology", "4Cyte Pathology", "2026-12-09", "health", C, "unknown", [], Object.assign({}, U, { aliases: ["4Cyte"],
    claimed_data_types: ["employment_details", "health_information"],
    attacker_claims: "An extortion group claims to hold staff records and patient and laboratory data. 4Cyte says it is investigating the claims.",
    summary: "The pathology provider says the incident is limited to a single device and it has no evidence patient test results were accessed. It says records for a limited number of staff may be affected." })),
  ev("st-vincents-melbourne", "St Vincent's Hospital Melbourne", "2026-12-09", "health", C, X, [], Object.assign({}, U, { aliases: ["St Vincents Hospital Melbourne", "St Vincent's Melbourne", "SVHM"],
    date_precision: "month", date_label: "December 2026",
    summary: "The hospital says it is responding to a data breach involving unauthorised access to internal information. It has not said what information or whose." })),
  ev("ms-plus", "MS Plus", "2026-12-10", "charity", C, "not_known_taken", ["credit_cards"], Object.assign({}, S0, { aliases: ["MS Gong Ride", "Multiple Sclerosis Plus"], via_vendor: "Funraisin",
    date_precision: "month", date_label: "December 2026", affected_count_text: "17 MS Gong Ride supporters",
    summary: "The charity says 17 MS Gong Ride supporters may be affected by an incident at Funraisin, the outside platform that runs its donation pages." })),
  ev("forhealth", "ForHealth", "2026-12-08", "health", C, X, [], Object.assign({}, U, { aliases: ["ForHealth Group"],
    summary: "The medical centre operator says its initial investigation indicates some personal information was accessed. It has not said what information or whose." })),
  ev("scanlan-theodore", "Scanlan Theodore", "2026-12-08", "retail", C, X, ["names", "email_addresses", "phone_numbers", "physical_addresses", "purchase_history"], Object.assign({}, S0, { via_vendor: "Triple Whale",
    summary: "The fashion retailer told customers of its Australian online store that their details may have been exposed in a breach at Triple Whale, a US company that held its customer data." })),
  ev("petsure", "PetSure", "2026-12-05", "finance", C, X, ["names", "physical_addresses", "email_addresses", "phone_numbers"], Object.assign({}, S0, { aliases: ["Pet Sure"],
    summary: "The pet insurer says someone accessed cloud storage behind its customer portal, including a very small proportion of the vet documents customers had sent in with claims." })),
  ev("maytronics", "Maytronics", "2026-12-04", "retail", C, X, ["names", "email_addresses", "phone_numbers", "physical_addresses", "usernames", "passwords", "purchase_history", "device_information"], Object.assign({}, S0, { aliases: ["Dolphin pool cleaners", "MyDolphin", "Maytronics One"],
    summary: "The pool-cleaner maker says customer contact details, product details, usernames, scrambled passwords and order history were involved." })),
  ev("albury-wodonga-health", "Albury Wodonga Health", "2026-12-03", "health", C, X, [], Object.assign({}, U, { aliases: ["AWH"],
    summary: "The health service says it found unauthorised access to internal information, and that data relating to it has since been published online. It is still working out what and whose." })),
  ev("sparky-direct", "Sparky Direct", "2026-12-03", "retail", C, X, ["names", "email_addresses", "purchase_history", "geographic_locations", "ip_addresses"], Object.assign({}, S0, { via_vendor: "Bazaarvoice",
    affected_count_text: "About 17,300 customers",
    summary: "The electrical supplies retailer says first names, email addresses and order details of about 17,300 customers were taken from Bazaarvoice, an outside reviews company. Its own website was not breached." })),
  ev("chung-wah-community-care", "Chung Wah Community Care", "2026-12-02", "health", C, X, [], Object.assign({}, U, { aliases: ["Chung Wah", "CWCC"],
    affected_count_text: "About 4,000 personal records",
    summary: "The Perth community care provider says about 4,000 personal records, which may include client and staff records, were accessed without authorisation." })),
  ev("murdoch-university", "Murdoch University", "2026-12-02", "education", C, X, [], Object.assign({}, U, { aliases: ["Murdoch Uni", "Murdoch"], via_vendor: "Turnitin",
    summary: "The university says some Murdoch data was compromised in an incident at Turnitin, the outside assignment-checking service, and that it is waiting on details." }))
);
// Catch-up of 15 Dec 2026: read in a browser that day.
const NL15 = (label, url) => Object.assign(NL(label, url), { verified_at: "2026-12-15" });
const PRESS15 = (label, url) => Object.assign(PRESS(label, url), { verified_at: "2026-12-15" });
const ABC15 = "https://www.abc.net.au/news/2026-12-15/nsw-tafe-cyber-security-saga-unauthorised-information-accessed/107503112";
EVENTS.push(
  ev("acnc", "Australian Charities and Not-for-profits Commission", "2026-12-14", "government", C, X, ["names", "email_addresses"], Object.assign({}, S0, { aliases: ["ACNC", "Charity Portal", "charities commission"],
    affected_count_text: "352 Charity Portal records",
    summary: "The charities regulator says the names and email addresses used to log in to its Charity Portal were accessed for 352 records, through an outside service provider." })),
  ev("austin-health", "Austin Health", "2026-12-15", "health", C, X, [], Object.assign({}, U, { aliases: ["Austin Hospital", "Austin"],
    date_precision: "month", date_label: "December 2026",
    summary: "The Melbourne health service says it is responding to an incident involving unauthorised access to internal information. It has not yet said what information or whose." })),
  ev("tafe-nsw", "TAFE NSW", "2026-12-15", "education", C, X, ["email_addresses", "usernames"], Object.assign({}, S0, { aliases: ["TAFE", "NSW TAFE"],
    affected_count_text: "About 1,600 students and staff",
    summary: "The NSW minister for TAFE says the email addresses and user IDs of about 1,600 students and staff were accessed by an outside party, and that there is no evidence so far the data was taken from TAFE systems." })),
  ev("legal-aid-nsw", "Legal Aid NSW", "2026-12-15", "government", C, "unknown", [], Object.assign({}, U, { aliases: ["Legal Aid", "NSW Legal Aid"],
    summary: "Legal Aid NSW says an attacker posing as an IT helpdesk worker by phone gained remote access and reached documents on its computers. It has not said what the documents contain or whose they are." })),
  ev("nsw-police-website", "NSW Police Force (website service provider)", "2026-12-15", "government", C, "unknown", [], Object.assign({}, U, { aliases: ["NSW Police", "New South Wales Police"],
    summary: "NSW Police says an outside service provider reachable through its website was breached, and that early inquiries indicate the details accessed relate to insurance matters." }))
);
Object.assign(NOTICE, {
  "acnc": {
    notice_link: NL15("ACNC: Unauthorised access to names and email addresses in 352 ACNC Charity Portal records, 14 December 2026", "https://www.acnc.gov.au/media/news/unauthorised-access-names-and-email-addresses-352-acnc-charity-portal-records"),
    quotes: ["Investigations have confirmed unauthorised access to log in information from the ACNC Charity Portal covering the period 2 to 5 December 2026 through a third party service provider.", "We can confirm that no other information was accessed, and there has been no evidence identified that this information was copied or altered."],
    who_affected: "People whose log in details are in 352 Charity Portal records, covering 2 to 5 December 2026.",
    notification: "The ACNC says it has directly contacted those affected with the steps they should take.",
    data_notes: "The ACNC lists the first and last name and the email address used to log in. It does not name the outside service provider."
  },
  "austin-health": {
    notice_link: NL15("Austin Health: Cyber security incident", "https://www.austin.org.au/cyber-security-incident/"),
    quotes: ["Austin Health is responding to a cyber security incident involving unauthorised access to internal information."],
    who_affected: "Not yet known. Austin Health says it is reviewing the affected files to establish who has been impacted.",
    notification: "Austin Health says it will contact affected individuals directly as further information becomes available.",
    data_notes: "Austin Health has not said what information was taken. It says hospital services are not disrupted and patients should attend appointments as usual. The notice carries no date."
  },
  "tafe-nsw": {
    quote_source: PRESS15("NSW minister for TAFE, as quoted by ABC News, 15 December 2026", ABC15),
    quotes: ["At this stage, there is no evidence that any data has been taken from TAFE NSW systems."],
    who_affected: "About 1,600 TAFE NSW students and staff.",
    notification: "ABC News reports that TAFE NSW has notified the individuals affected, and that the system automatically changed their passwords.",
    data_notes: "This is a news report quoting the minister. TAFE NSW's own notice has not been read. The minister said the information came from the student management system and did not appear to have been downloaded."
  },
  "legal-aid-nsw": {
    quote_source: PRESS15("NSW Government spokesperson, as quoted by ABC News, 15 December 2026", ABC15),
    quotes: ["a major incident by the NSW Chief Cyber Security Officer"],
    who_affected: "Not yet known.",
    data_notes: "This is a news report quoting a NSW Government spokesperson. Legal Aid NSW's own notice has not been read, and nobody has yet said what information was accessed or whose."
  },
  "nsw-police-website": {
    quote_source: PRESS15("NSW Police spokesperson, as quoted by ABC News, 15 December 2026", ABC15),
    quotes: ["While inquiries are ongoing, initial investigations indicate the details accessed relate to insurance matters,"],
    who_affected: "Not yet known.",
    data_notes: "This is a news report quoting a NSW Police spokesperson. Police have not named the service provider or said whose details were accessed."
  }
});
Object.assign(NOTICE, {
  "mind-australia": {
    notice_link: NL14("Mind Australia: Notice for service users, cyber security incident (update of 14 December 2026)", "https://www.mindaustralia.org.au/news/notice-service-users-cyber-security-incident"),
    quotes: ["This investigation has now confirmed that there has been some unauthorised access to our system."],
    who_affected: "Not yet known. Mind Australia says it is still working out whose information was affected.",
    notification: "Mind Australia says its first priority is to reach people whose personal information it identifies as affected.",
    data_notes: "Mind Australia has confirmed unauthorised access to its system. It has not said what information was involved.",
    attacker_claims: "Mind Australia says a third party has made claims online about information relating to it. Those claims are not confirmed."
  },
  "afg": {
    notice_link: NL14("AFG: Update on the recent AFG cyber incident", "https://afgonline.com.au/update-on-the-recent-afg-cyber-incident/"),
    quotes: ["AFG has identified suspicious activity affecting the platform used by subscribed mortgage brokers to manage loan applications (the BrokerEngine platform).", "The BrokerEngine platform remains offline while our investigation continues, and we expect it to remain offline this week."],
    who_affected: "Mortgage brokers who use BrokerEngine. AFG says it has not found evidence that broker or customer personal data was accessed.",
    notification: "AFG says it will post updates on its incident page.",
    data_notes: "AFG says it became aware of the activity on 12 December 2026 and took the affected system offline. Its investigation is continuing."
  },
  "energy-queensland": {
    notice_link: NL14("Energy Queensland notice on the InfoDynamics website", "https://www.infodynamics.com.au/"),
    quotes: ["Energy Queensland is investigating a cyber security incident involving unauthorised access to an externally hosted platform used by Yurika Metering.", "Access to the InfoDynamics application has been temporarily suspended as a precaution while our cyber security team investigates the incident."],
    who_affected: "Not stated. The platform is used by Yurika Metering, part of Energy Queensland.",
    notification: "Energy Queensland says further updates will follow as the investigation goes on.",
    data_notes: "Energy Queensland has not said what data was on the platform or whether any was taken. The notice carries no date."
  },
  "qrida": {
    notice_link: NL14("QRIDA notice on its website", "https://www.qrida.qld.gov.au/"),
    quotes: ["QRIDA identified unauthorised access to the QRIDA ApplyOnline portal on Friday 11 December 2026.", "Initial investigations indicate information linked to 12 application profiles was accessed, including names, addresses, dates of birth and phone numbers."],
    who_affected: "Applicants linked to 12 application profiles in the ApplyOnline portal.",
    notification: "QRIDA says it has contacted the affected applicants.",
    data_notes: "QRIDA says there is currently no evidence of any further access to its systems. The ApplyOnline portal was taken offline."
  },
  "north-sydney-council": {
    notice_link: NL14("North Sydney Council: Important update on Council's eServices outage", "https://www.northsydney.nsw.gov.au/news/article/511/important-update-on-council-s-eservices-outage"),
    quotes: ["Investigations have found there has been no personal data breach or broader system compromise, meaning residents' personal information has not been accessed."],
    who_affected: "The council says no residents' personal information was accessed.",
    data_notes: "The council says the incident on the evening of 9 December was part of a broader global attack that exploits a recently identified software vulnerability, and that the affected server was isolated. It says the online services issue has been resolved."
  },
  "queensland-parliament": {
    notice_link: NL14("Queensland Parliament website notice", "https://www.parliament.qld.gov.au/"),
    quotes: ["The Queensland Parliamentary Service has recently identified attempted cyberattacks targeting its external website.", "These attempts have been unsuccessful, and no data has been compromised."],
    who_affected: "The Parliamentary Service says no data was compromised.",
    data_notes: "The notice carries no date."
  },
  "university-of-sydney": {
    quote_source: PRESS14("University of Sydney statement, as quoted by ABC News, 11 December 2026", "https://www.abc.net.au/news/2026-12-11/cyber-attacks-woolworths-bunnings-latest/107487496"),
    quotes: ["As a precaution, we have temporarily disconnected a small number of higher-risk networks and servers from the internet while essential security upgrades are undertaken,"],
    who_affected: "The university says there is no evidence that any data, including personal information, was accessed.",
    data_notes: "This is a news report quoting the university. The university's own notice has not been read."
  },
  "latrobe-community-health": {
    notice_link: NL14("Latrobe Community Health Service: cyber security incident updates", "https://www.lchs.com.au/updates/"),
    quotes: ["Latrobe Community Health Service (LCHS) is responding to a cyber security incident involving unauthorised access by an external party to internal LCHS information.", "This monitoring has now identified that data relating to some people who use or work in our services has been published online."],
    who_affected: "Some people who use or work in its services. It has not said how many.",
    notification: "The service says it will contact you directly if it confirms your information was involved.",
    data_notes: "The service has not listed which details were involved. It says its review of the published data has not identified bank account or other financial institution details."
  },
  "4cyte-pathology": {
    quote_source: PRESS14("4Cyte Pathology statement, as quoted by Cyber Daily, 9 December 2026", "https://www.cyberdaily.au/security/14556-exclusive-4cyte-pathology-investigating-data-breach-hacker-claims-lab-data-exposed"),
    quotes: ["Our current understanding is that the incident is limited to a single device, which has been contained."],
    who_affected: "A limited number of staff may be affected. 4Cyte says it has no evidence that patient pathology test results were accessed.",
    notification: "4Cyte says it will notify affected people as required if its investigation finds personal information was impacted.",
    data_notes: "This is a news report quoting the company. The company's own notice has not been read."
  },
  "st-vincents-melbourne": {
    notice_link: NL14("St Vincent's Health Australia: Data breach at St Vincent's Hospital Melbourne", "https://www.svha.org.au/news/latest/data-breach-at-st-vincent-s-hospital-melbourne"),
    quotes: ["St Vincent's Hospital Melbourne (SVHM) is responding to a data breach involving unauthorised access to internal information."],
    who_affected: "Not yet known. The hospital says it is investigating who may be impacted.",
    notification: "The hospital says it will keep those impacted informed and give further updates.",
    data_notes: "The hospital has not said what information was accessed. It says it understands this is part of a broader campaign targeting Victorian health services, and that hospital operations are not affected. The notice carries no date."
  },
  "ms-plus": {
    notice_link: NL14("MS Plus: Funraisin incident notice", "https://www.msplus.org.au/funraisin"),
    quotes: ["Funraisin has not confirmed that supporters' personal or payment information was accessed or misused."],
    who_affected: "17 MS Gong Ride supporters who donated between 20 and 29 November 2026 or between 3 and 5 December 2026.",
    notification: "MS Plus says it is contacting each of the 17 supporters directly. Its supporter line is 1300 733 690.",
    data_notes: "Funraisin's own notice says files on some donation pages were changed so as to capture payment card details and donor information as they were entered. MS Plus says Funraisin has not confirmed that its supporters' information was accessed. The MS Plus notice carries no date."
  },
  "forhealth": {
    notice_link: NL14("ForHealth: Notification of cyber incident", "https://www.forhealth.com.au/notification-of-cyber-incident/"),
    quotes: ["On 8 December 2026, ForHealth became aware of a cyber security incident.", "The initial investigation has indicated that some personal information has been accessed."],
    who_affected: "Not stated. ForHealth has not said whose information was accessed or how many people.",
    notification: "ForHealth says it will keep those impacted informed as more information becomes available.",
    data_notes: "ForHealth has not listed which details were accessed. It says the incident is contained and its clinics are operating as normal."
  },
  "scanlan-theodore": {
    quote_source: PRESS14("Scanlan Theodore email to customers, as quoted by YourLifeChoices, 8 December 2026", "https://www.yourlifechoices.com.au/technology/fashion-retailer-warns-customer-data-may-have-been-exposed-in-cyber-attack/"),
    quotes: ["Triple Whale is not able to identify which customers were affected, so we are writing to every customer of our Australian online store."],
    who_affected: "Customers of the Scanlan Theodore Australian online store.",
    notification: "The report says the retailer emailed every customer of its Australian online store.",
    not_exposed: ["passwords", "credit_cards", "bank_account_numbers", "government_ids"],
    data_notes: "The report says names, email addresses, phone numbers and postal addresses may have been exposed, along with how much customers spent and how many orders they placed. This is a news report quoting the company. The company's own notice has not been read."
  },
  "petsure": {
    notice_link: NL14("PetSure cyber incident (updated 5 December 2026)", "https://www.petsure.com.au/petsure-cyber-incident"),
    quotes: ["The unauthorised access was confined to a very small proportion of veterinary documentation held within the system, some of which contained customers' personal information."],
    who_affected: "A limited number of customers whose vet documents were in the storage. PetSure has not said how many.",
    notification: "PetSure says it has contacted potentially affected customers directly.",
    data_notes: "PetSure says the information was mainly customer names and contact details (postal address, email address and phone number), and in a very small number of cases other details from documents sent in to start a claim. It says there is no evidence of access to its insurance platforms, policy records or customer portal accounts."
  },
  "maytronics": {
    notice_link: NL14("Maytronics public notice (updated 4 December 2026)", "https://www.maytronics.com.au/public-notice-dec-2026/"),
    quotes: ["Please note: No credit card or bank account information was involved.", "Username and salted and hashed password (accessed passwords are not in a readable form)"],
    who_affected: "Maytronics customers. The company has not said how many.",
    notification: "Maytronics asks customers with a password for the Maytronics One app, the MyDolphin app or another Maytronics platform to change it, and to change it anywhere else they used the same one.",
    not_exposed: ["credit_cards", "bank_account_numbers"],
    data_notes: "Maytronics lists name, email address, phone number and physical address; product, serial number, purchase and registration details and the Wi-Fi network name (not the Wi-Fi password); username and scrambled password; and order history."
  },
  "albury-wodonga-health": {
    notice_link: NL14("Albury Wodonga Health: cyber security incident, 11 December update", "https://www.awh.org.au/news/cyber-security-incident-at-albury-wodonga-health-december-11-update/"),
    quotes: ["This online monitoring has now identified that data relating to Albury Wodonga Health has been published online by the unauthorised external party."],
    who_affected: "Not yet known. The health service says it is investigating what data was involved and whose.",
    notification: "The health service says it will give information and support to anyone whose personal information is found to be involved.",
    data_notes: "The health service has not listed which details were involved. It says there is no disruption to patient care and patients should attend appointments as usual."
  },
  "sparky-direct": {
    notice_link: NL14("Sparky Direct security notice", "https://www.sparkydirect.com.au/security-notice"),
    quotes: ["Sparky Direct's own website and systems were not breached.", "We emailed about 17,300 affected customers, including people who had unsubscribed from our emails, and published this notice."],
    who_affected: "About 17,300 customers. Sparky Direct says it emailed them on 3 December 2026.",
    notification: "Sparky Direct says it emailed the affected customers, including people who had unsubscribed.",
    not_exposed: ["passwords", "credit_cards", "bank_account_numbers", "physical_addresses", "phone_numbers"],
    data_notes: "Sparky Direct lists email address, first name, order number and order total, and the city, state and part of the IP address the order was placed from. Names here means first names only."
  },
  "chung-wah-community-care": {
    notice_link: NL14("Chung Wah Community Care: Information security incident notice, 2 December 2026", "https://chungwahcc.org.au/en/our-community/latest-news/information-security-incident-notice"),
    quotes: ["Following an investigation conducted by our external service provider, approximately 4,000 personal records were identified as being involved in the incident."],
    who_affected: "Clients and staff. About 4,000 personal records were involved.",
    notification: "Chung Wah Community Care says it is notifying affected clients and has reported the incident to the privacy regulator.",
    not_exposed: ["medicare_numbers", "passport_numbers", "drivers_licences", "bank_account_numbers"],
    data_notes: "The notice does not list which details were in the records. It says My Aged Care numbers, Medicare numbers, NDIS numbers, passport details, driver's licence details, banking information, signatures and photographs were not involved. It says the records were accessed by automated programs operated by an external artificial intelligence company."
  },
  "murdoch-university": {
    notice_link: NL14("Murdoch University: Cybersecurity incident, Turnitin (posted 2 December 2026)", "https://www.murdoch.edu.au/mymurdoch/announcements/cybersecurity-incident--turnitin"),
    quotes: ["We currently understand that some Murdoch data has been compromised and are awaiting further details from Turnitin. Account passwords have not been compromised."],
    who_affected: "Murdoch students and staff. The university has not said how many.",
    notification: "The university asks students and staff to watch for phishing emails that mention Turnitin and to report concerns to its IT service desk.",
    not_exposed: ["passwords"],
    data_notes: "The university has not said which details were involved. It is waiting on Turnitin."
  }
});
Object.assign(NOTICE, {
  "regional-australia-bank": {
    quote_source: Object.assign({}, ABC_LATEST, { label: "Regional Australia Bank statement, as quoted by ABC News" }),
    not_exposed: ["credit_cards", "passwords"],
    quotes: ["Our investigation has identified, to date, that some banking information may be involved, including contact, account, and historical transaction details.", "There is no evidence to suggest that card numbers, PINs or passwords have been compromised."],
    who_affected: "Members of the bank. It has not yet said which members or how many.",
    notification: "The bank has alerted its customers and says it is still establishing which members may be affected.",
    data_notes: "The bank says these details 'may be involved'. It says its core, internet and mobile banking systems were not compromised."
  },
  "bell-financial": {
    data_notes: "This list comes from one news report. The company's statement that we have read says only that some clients' data may have been accessed."
  },
  "attorney-generals-department": {
    quote_source: PRESS("Attorney-General's Department statement, as quoted by iTnews", "https://www.itnews.com.au/news/a-gs-dept-reveals-breach-of-practitioner-register-631056"),
    quotes: ["Based on the current investigation, personal and contact details of registered practitioners, including full name (including pseudonyms if applicable), gender, email address, phone number, residential address, and date of birth, may have been accessed."],
    who_affected: "Registered family dispute resolution practitioners. The department says the register holds no client information or financial records.",
    notification: "The department says it is notifying practitioners it can confirm were affected, and all potentially affected individuals.",
    data_notes: "The department says these details 'may have been accessed'."
  },
  "queensland-department-of-justice": {
    quote_source: PRESS("ABC News, 11 December 2026", "https://www.abc.net.au/news/2026-12-11/qld-department-of-justice-cyber-attack/107487414"),
    who_affected: "People named in the documents. The government has not said how many people that is.",
    notification: "The Queensland Government has not yet said how people will be told. It says working through the documents will take time.",
    data_notes: "ABC News reports the documents include judgments from closed and children's courts, and some security guard licences with photos. The minister said most documents relate to the Office of Liquor and Gaming Regulation and much of the information was already public."
  },
  "bunnings": {
    quote_source: ABC_LATEST, affected_count_text: "About 70,000 customer and supplier records",
    quotes: ["Initial investigations indicate about 70,000 Bunnings customer and supplier records have been accessed, including names, email addresses and, in some instances, phone numbers."],
    who_affected: "Customers and suppliers.", data_notes: "Phone numbers were included 'in some instances'. Company statement as quoted by ABC News."
  },
  "dan-murphys": {
    quote_source: PRESS("Dan Murphy's statement, as quoted by Cyber Daily", "https://www.cyberdaily.au/security/14535"),
    not_exposed: ["credit_cards", "passwords"], incident_start: "2026-12-02",
    quotes: ["Our investigation indicates less than 0.5 per cent of our My Dan's customers may have had personal information accessed. We can confirm no payment details or passwords were compromised."],
    who_affected: "Fewer than 0.5 per cent of My Dan's members.", affected_count_text: "Less than 0.5 per cent of My Dan's members",
    notification: "Cyber Daily reports that affected customers have been notified."
  },
  "monash-ivf": {
    notice_link: Object.assign(NL("Monash IVF statement", "https://monashivf.com/statement-from-monash-ivf/"), { verified_at: "2026-12-13" }),
    data_types: ["names", "email_addresses", "phone_numbers", "dates_of_birth", "health_information", "bank_account_numbers", "government_ids", "medicare_numbers"],
    quotes: ["Our investigations indicate that some individuals' personal and sensitive information, including health and treatment information, was accessed and copied without authorisation."],
    contact_rule: { text: "Monash IVF says to stay alert to unexpected emails, calls or messages claiming to be from it.", quote: "Monash IVF will not ask for your password or payment details when contacting you about this incident." },
    notification: "Monash IVF began contacting patients on 5 December 2026. It is contacting a first group of 53 people whose financial information was affected, and says others will be contacted directly as details are confirmed. On 11 December it said it had obtained an interim injunction from the NSW Supreme Court aimed at the threat actor and anyone who publishes or passes on the data, and that its investigation into other affected people is continuing.",
    data_notes: "As at 8 December, Monash IVF had confirmed health and treatment information and, for a first group of 53 people, bank account details and a small number of credit card details. It is still investigating identity information, so the ID and Medicare items here are as first reported, not yet confirmed by the company.",
    who_affected: "Patients, and people who sent enquiries through its website. The company says what was taken varies from person to person."
  },
  "quest": {
    quote_source: PRESS("Information Age (ACS)", "https://ia.acs.org.au/article/2026/quest-breach-included-thousands-of-credit-card-cvvs.html"),
    data_types: ["names", "physical_addresses", "email_addresses", "phone_numbers", "booking_details", "dates_of_birth", "passport_numbers", "drivers_licences", "credit_cards"],
    affected_count_text: "1,991,613 customers",
    data_notes: "Reported figures: 104,268 people had a passport or driver licence number affected, 46,727 credit card numbers were taken with their security codes, and a further 297,739 card numbers without. Some cards had expired.",
    who_affected: "Guests. Most had contact details taken; a smaller group had ID or card numbers taken."
  },
  "origin-energy": {
    quote_source: PRESS("Information Age (ACS)", "https://ia.acs.org.au/article/2026/origin-energy-reveals-full-bank-account-numbers-exposed.html"),
    data_types: ["government_ids", "bank_account_numbers"], affected_count_text: "About 900,000 current and former customers",
    data_notes: "Reported figures: full bank account numbers for about 60 customers, an ID document number for about 100, and government concession numbers for about 15,000. Some customers also had the last four digits of a card or last three of a bank account accessed. No scanned ID documents were affected.",
    who_affected: "Current and former customers. Only small groups had bank or ID numbers taken."
  },
  "coles": {
    data_impact: "none_reported", quote_source: PRESS("Coles statement, as quoted by Cyber Daily", "https://www.cyberdaily.au/security/14446"),
    quotes: ["Based on the findings of our investigation to date, we have not identified any evidence that customer, team or supplier data has been compromised or removed from Coles' systems."]
  }
});
Object.assign(NOTICE["australia-post"], {
  notice_link: Object.assign(NL("Australia Post statement", "https://newsroom.auspost.com.au/australia-post-statement-regarding-cyber-security-incident"), { verified_at: "2026-12-12" }), quote_source: null,
  quotes: ["In relation to the customer data, this was limited to name, address and email only.", "Importantly, the data did not include any banking or credit card details or any identification documents such as tax file numbers, passports or driver\u2019s licences."],
  contact_rule: { text: "Australia Post urges customers to stay extra vigilant for scams.", quote: "Australia Post will never contact you seeking your personal banking details." },
  notification: "Australia Post says it has started advising impacted customers and current and former team members.",
  affected_count_text: "About 5 million customers and 335,000 current and former team members"
});
// Read in a browser on 12 Dec 2026: these three sites refuse scripted access.
const READ = (label, url) => Object.assign(NL(label, url), { verified_at: "2026-12-12" });
NOTICE["bunnings"] = Object.assign(NOTICE["bunnings"] || {}, {
  notice_link: Object.assign(NL("Wesfarmers ASX announcement with the Bunnings media release, 14 December 2026", "https://announcements.asx.com.au/asxpdf/20261214/pdf/077tgskq4ffnhr.pdf"), { verified_at: "2026-12-15" }), quote_source: null,
  not_exposed: ["passwords", "dates_of_birth", "credit_cards"],
  quotes: ["At this stage, we understand that customer information accessed includes names, addresses, email addresses and telephone numbers, as well as order information. No dates of birth, passwords or credit card details were accessed."],
  affected_count_text: "About 70,000 records in the first incident. Not yet known for the online order systems",
  summary: "Bunnings has reported two linked incidents. Names, email addresses and some phone numbers in about 70,000 customer and supplier records were accessed, and then names, addresses, emails, phone numbers and order information from its online order systems.",
  who_affected: "Customers and suppliers in Australia and New Zealand with Bunnings accounts, and customers who ordered through Bunnings websites, apps or Bunnings Marketplace. Bunnings says it is working to confirm how many customers the second incident affects.",
  notification: "Bunnings says it is contacting affected customers and suppliers directly, and points customers to its data breach page for updates.",
  data_notes: "On 10 December Bunnings said about 70,000 customer and supplier records were accessed, limited to names, email addresses and, in some cases, phone numbers. On 14 December it said its investigation had found further access to its online order systems, adding addresses and order information. It says the two incidents involve different systems but appear to share the same root cause, and that stores and online shopping are not disrupted."
});
NOTICE["nab"] = Object.assign(NOTICE["nab"] || {}, {
  notice_link: READ("NAB statement", "https://www.nab.com.au/news/nab-updates/service-disruption-update"),
  quotes: ["This is not a cyber hack to steal data or information, and there is no evidence that customer accounts or data were compromised as a result of this incident."],
  summary: "NAB says an attack that flooded its online services with traffic disrupted internet and app banking from about 4.45pm AEDT on 9 December. It says no customer accounts or data were compromised."
});
NOTICE["qld-national-parks"] = Object.assign(NOTICE["qld-national-parks"] || {}, {
  notice_link: READ("Queensland Parks notice", "https://parks.qld.gov.au/contactus/important-security-update"),
  not_exposed: ["credit_cards", "government_ids", "passport_numbers", "drivers_licences"], incident_start: "2026-10-28",
  quotes: ["Bookeasy has advised that they have not identified any access to credit card or other payment card details."],
  contact_rule: { text: "The department says it never asks for payment or bank details by email or text message.", quote: "We never contact customers through WhatsApp, and our emails always come from a @detsi.qld.gov.au address." },
  observed_scams: "The department says some customers have received fake invoices and scam emails, text messages and WhatsApp messages that refer to their real bookings and ask for payment.",
  who_affected: "People who made a booking in the 12 months before 11 November 2026, or who hold a booking in the 12 months after it.",
  notification: "The department emailed some customers on 11 November 2026 and published a formal notice on 26 November.",
  data_notes: "Home addresses were possibly included. Booking details cover the reference, park, travel dates, party size, cost and payment status."
});
/* Sweep of 17 Dec 2026 (Sydney). Sources were fetched on 17 December. Where a company's own page could not be reached, the source is a news report quoting the company and is labelled so. */
const PRESS17 = (label, url) => Object.assign(PRESS(label, url), { verified_at: "2026-12-17" });
const NL17 = (label, url) => Object.assign(NL(label, url), { verified_at: "2026-12-17" });
const ABC_YOTPO = "https://www.abc.net.au/news/2026-12-17/yotpo-data-breach-hits-major-retailers-kathmandu-ripcurl/107511614";
const SC_YOTPO = "https://www.smartcompany.com.au/information-technology/yotpo-breach-exposes-customer-data-for-rip-curl-purebaby-antler-and-more/";
const ABC_NSW16 = "https://www.abc.net.au/news/2026-12-16/nsw-ai-threat-legal-aid-nsw-police-cyber-attack/107505080";
const YOTPO_RETAILERS = [
  ["kathmandu", "Kathmandu", ["KMD Brands"], "Kathmandu has told customers their personal details may have been accessed."],
  ["rip-curl", "Rip Curl", ["KMD Brands"], "Rip Curl is named as affected."],
  ["lskd", "LSKD", ["Club LSKD", "LKSD"], "LSKD has said some of its customer data was accessed without authorisation."],
  ["saba", "SABA", ["Saba"], "SABA has emailed affected customers."],
  ["sportscraft", "Sportscraft", [], "Sportscraft is named as affected."],
  ["jag", "JAG", [], "JAG is named as affected."],
  ["decjuba", "Decjuba", [], "Decjuba is named as affected."],
  ["alpha-h", "Alpha-H", ["Alpha H"], "Alpha-H is named as affected."],
  ["purebaby", "Purebaby", ["Pure Baby"], "Purebaby is named as affected."],
  ["antler", "Antler", ["Antler Australia"], "Antler is named as affected."],
  ["volcom", "Volcom", ["Authentic Brands"], "Volcom is named as affected."]
];
for (const [id, company, aliases, line] of YOTPO_RETAILERS) {
  EVENTS.push(ev(id, company, "2026-12-16", "retail", C, X, ["names", "email_addresses", "phone_numbers", "purchase_history"], {
    aliases, via_vendor: "Yotpo", sources: [],
    summary: "The retailer is one of several named as affected by a breach at Yotpo, an outside company that runs product reviews and loyalty programs. Yotpo says shopper names, email addresses, phone numbers and order details may be involved, depending on the retailer. Its own systems are not reported as breached." }));
  NOTICE[id] = {
    quote_source: PRESS17("Yotpo CEO, as quoted by ABC News, 17 December 2026", ABC_YOTPO),
    quotes: ["Depending on the merchant, it may include shopper names, email addresses, phone numbers, and order and product details."],
    who_affected: "Shoppers who placed orders with " + company + " through a site that uses Yotpo. " + company + " has not said how many.",
    not_exposed: ["credit_cards", "bank_account_numbers", "passwords"],
    data_notes: "This is a news report quoting Yotpo, not a notice from " + company + ". " + line + " The data types are Yotpo's general list and may differ for this retailer. ABC reports Yotpo says no credit card details, bank details or passwords were stolen. Yotpo says it became aware of third-party claims of access on 10 December and that the access was contained as of 14 December."
  };
}
NOTICE["lskd"].quotes = ["As part of this incident, certain LSKD customer data was accessed without authorisation,"];
NOTICE["lskd"].quote_source = PRESS17("LSKD email to shoppers, as quoted by ABC News, 17 December 2026", ABC_YOTPO);
NOTICE["lskd"].data_notes += " ABC reports LSKD says credit card and banking information, and shipping and billing addresses, were not accessed.";
EVENTS.push(
  ev("universal-store", "Universal Store", "2026-12-16", "retail", C, "unknown", [], { aliases: ["Perfect Stranger", "THRILLS", "Worship"], data_types_unspecified: true, sources: [],
    summary: "The fashion retailer told the ASX that an outside party accessed a database holding personal information of customers and employees. It has not said what information was in it, whether any was taken, or how many people are affected." }),
  ev("origin-energy-portal", "Origin Energy (online customer portal)", "2026-12-16", "energy", C, X, ["names", "physical_addresses", "phone_numbers"], { aliases: ["Origin portal", "My Account"], sources: [],
    summary: "Origin Energy told the market it found unauthorised access to customer information through its online portal. It is a separate incident from the 1Bill one disclosed on 14 December, and the full scope is still being investigated." }),
  ev("meaa", "Media, Entertainment and Arts Alliance (MEAA)", "2026-12-16", "union", C, X, [], { aliases: ["MEAA", "Media Entertainment and Arts Alliance"], data_types_unspecified: true, sources: [],
    summary: "The union says a technology provider that connects some of its information systems had a cyber incident, and that this appears to include some member details. It has not said which details or how many members." }),
  ev("corrective-services-nsw", "Corrective Services NSW", "2026-12-16", "government", C, X, [], { aliases: ["CSNSW", "Just Connect", "NSW Corrective Services"], data_types_unspecified: true, sources: [],
    affected_count_text: "About 550,000 unique records (not necessarily that many people)",
    summary: "The NSW Minister for Corrections says someone accessed information about current and former offenders held in Just Connect, the online system for booking visits and appointments. He says no visitor, victim or staff information was compromised." })
);
Object.assign(NOTICE, {
  "universal-store": {
    notice_link: NL17("Universal Store ASX announcement: UNI provides update on data breach, 16 December 2026", "https://announcements.asx.com.au/asxpdf/20261216/pdf/077x8bsmj63kjp.pdf"),
    quotes: ["on 11 December 2026 it became aware that an unauthorised external party had gained access to a database containing customer and team member personal information."],
    who_affected: "Customers and employees. Universal Store has not said how many.",
    notification: "Universal Store says it is contacting impacted customers and team members as a precaution, and has notified the Office of the Australian Information Commissioner and the Australian Cyber Security Centre.",
    data_notes: "Universal Store says it is still working out the nature and extent of any information involved. It says stores and online shopping are trading as normal."
  },
  "origin-energy-portal": {
    notice_link: NL17("Origin Energy ASX release: Origin investigating cyber security incident, 16 December 2026", "https://announcements.asx.com.au/asxpdf/20261216/pdf/077x5sg0mn48qj.pdf"),
    quotes: ["At this stage, we believe the type of information accessed includes names, addresses and telephone numbers, however our investigations are ongoing."],
    who_affected: "Origin customers. Origin says it is still investigating how many customers are affected and the scope of data accessed.",
    contact_rule: { text: "Origin encourages customers to remain alert to suspicious emails, text messages and phone calls." },
    data_notes: "Origin says it found unauthorised access to its online customer portal during security testing, and that it has secured the system. It says this is not related to the 1Bill incident announced on 14 December, and that customers can keep using the portal as normal."
  },
  "meaa": {
    quote_source: PRESS17("MEAA email to members, as reported by Cyber Daily, 16 December 2026", "https://www.cyberdaily.au/security/14601-exclusive-meaa-confirms-cyber-incident-impacting-technology-provider-some-member-details-impacted"),
    quotes: ["MEAA is investigating a cyber incident involving a technology provider which connects some information systems used by MEAA,", "this appears to include some member details."],
    who_affected: "MEAA members. The union has not said how many.",
    notification: "MEAA emailed members on 16 December. It says it has disabled access to the technology provider's systems.",
    contact_rule: { text: "MEAA urges members to be wary of unexpected emails or text messages and suspicious links." },
    data_notes: "This is a news report quoting the union's member email. MEAA says, on the provider's advice, that its membership database, member portals and ongoing payment systems were not affected. It has not named the provider. Cyber Daily's own inference about the cause is not confirmed by MEAA."
  },
  "corrective-services-nsw": {
    quote_source: PRESS17("NSW Minister for Corrections, as reported by Cyber Daily, 17 December 2026", "https://www.cyberdaily.au/security/14608-corrective-services-nsw-visitor-system-impacted-by-data-breach-major-incident-declared"),
    quotes: ["no visitor, victim or staff information has been compromised as part of this breach."],
    who_affected: "Current and former offenders, including people since released. Not everyone's record is necessarily a separate person.",
    notification: "The minister has not said whether those affected have been contacted. Cyber Security NSW has declared a major cyber incident.",
    data_notes: "This is a news report quoting a ministerial statement of 16 December. The report does not list the data types. It says there is no indication that residential addresses were accessed. The affected system was taken offline and restored with the affected parts disabled."
  }
});
/* Updates to incidents already tracked */
Object.assign(NOTICE["woolworths"], {
  notice_link: Object.assign({}, NOTICE["woolworths"].notice_link, { verified_at: "2026-12-17" }),
  quotes: ["Credit card information was not accessed.", "our online services will not be restored until the new year."],
  notes: "Woolworths is investigating a further attack after the first incident announced on 4 December, and shut its online retail operations as a precaution. In its 16 December letter it says online services will not be restored until the new year."
});
NOTICE["woolworths"].service_impact = Object.assign({}, NOTICE["woolworths"].service_impact, { as_of: "2026-12-17",
  note: NOTICE["woolworths"].service_impact.note + " Woolworths says some Woolworths and Big W products can be delivered through DoorDash in the meantime." });
NOTICE["woolworths"].data_notes += " Woolworths' 16 December letter says it is unable to give more information about the data while its systems are offline and the criminal investigation continues.";
NOTICE["david-jones"].data_notes += " On 16 December SmartCompany reported David Jones as also named in the Yotpo breach, listing names, email addresses and product purchases, and says it is separate from the earlier breach. David Jones says it has contacted affected customers directly.";
NOTICE["legal-aid-nsw"] = Object.assign(NOTICE["legal-aid-nsw"], {
  quote_source: PRESS17("Legal Aid NSW chief executive, as quoted by ABC News, 16 December 2026", ABC_NSW16),
  quotes: ["The incident has resulted in unauthorised access to documents located on Legal Aid NSW computers,"],
  data_notes: "This is a news report quoting the chief executive. ABC reports a staff member took a phone call from someone posing as an IT helpdesk worker, who gained remote access, and that documents on Legal Aid NSW computers were accessed. The chief executive could not say what types of documents were accessed. She said Legal Aid NSW would contact people who had been affected. The NSW Government has said the breach was declared a major incident."
});
NOTICE["nsw-police-website"] = Object.assign(NOTICE["nsw-police-website"], {
  data_notes: "This is a news report quoting a NSW Police spokesperson. On 16 December ABC News reported that a third-party provider linked to the force's website was breached and a small number of documents were exported. The NSW Police Community Portal and GunSafe Portal were taken offline, so some online reporting and permit services are unavailable. Police have not said whose details were accessed."
});
/* Sweep 18 December 2026 */
const PRESS18 = (label, url) => Object.assign(PRESS(label, url), { verified_at: "2026-12-18" });
const ABC_JOBS17 = "https://www.abc.net.au/news/2026-12-17/jobs-report-test-asx-woolworths-boss-speaks/107509740";
const ABC_VIC17 = "https://www.abc.net.au/news/2026-12-17/health-service-hacks-victoria-inevitable-cybersecurity-experts/107509898";
const SC_CRISIS = "https://www.smartcompany.com.au/information-technology/australia-cyber-crisis-albanese-national-cabinet-latest-updates-woolworths-yotpo-more/";
for (const [id, company, aliases, line] of [
  ["bonds", "Bonds", ["Bonds Australia", "Hanes Australasia"], "Bonds says names, email addresses and phone numbers may be involved."],
  ["billini", "Billini", [], "Billini is named as affected."],
  ["bras-n-things", "Bras n Things", ["Bras N Things"], "Bras n Things is named as affected."]
]) {
  EVENTS.push(ev(id, company, "2026-12-17", "retail", C, X, ["names", "email_addresses", "phone_numbers", "purchase_history"], {
    aliases, via_vendor: "Yotpo", sources: [],
    summary: "The retailer is one of several named as affected by a breach at Yotpo, an outside company that runs product reviews and loyalty programs. Yotpo says shopper names, email addresses, phone numbers and order details may be involved, depending on the retailer. Its own systems are not reported as breached." }));
  NOTICE[id] = {
    quote_source: PRESS18("Yotpo CEO, as quoted by ABC News, 17 December 2026", ABC_YOTPO),
    quotes: ["Depending on the merchant, it may include shopper names, email addresses, phone numbers, and order and product details."],
    who_affected: "Shoppers who placed orders with " + company + " through a site that uses Yotpo. " + company + " has not said how many.",
    not_exposed: ["credit_cards", "bank_account_numbers", "passwords"],
    data_notes: "This is a news report quoting Yotpo, not a notice from " + company + ". " + line + " The data types are Yotpo's general list and may differ for this retailer. ABC reports Yotpo says no credit card details, bank details or passwords were stolen. The date shown is when " + company + " was first named in the reports we read. SmartCompany (18 December) also lists it among retailers that told customers."
  };
}
NOTICE["bonds"].quotes = ["Bonds' internal systems, including its website and payment systems, have not been affected."];
NOTICE["bonds"].quote_source = PRESS18("Bonds, as quoted by ABC News, 17 December 2026", ABC_YOTPO);
NOTICE["bonds"].data_notes += " ABC reports Bonds has disabled product reviews while it reviews Yotpo's security.";
EVENTS.push(
  ev("klevo-flywallet", "Klevo Group (Fly Wallet)", "2026-12-17", "finance", C, X, [], { aliases: ["Klevo", "FlyWallet", "Fly Wallet", "KLV"], data_types_unspecified: true, sources: [],
    affected_count_text: "About 1,800 Australian users",
    summary: "Klevo told the ASX of a potential breach at a company that supplies its subsidiary Fly Wallet, which provides white-label virtual Mastercards. About 1,800 Australian users may be affected. It says contact details and card tokens may have been exposed, and that the tokens were replaced." }),
  ev("surf-life-saving", "Surf Life Saving", "2026-12-15", "sport", C, "none_reported", [], { aliases: ["Surf Life Saving Australia", "SLSA", "Surfguard"], sources: [],
    summary: "The organisation says it detected irregular login activity on its membership and admin website on 15 December and asked members to change their passwords. It says no personal information was accessed." })
);
Object.assign(NOTICE, {
  "klevo-flywallet": {
    notice_link: Object.assign(NL("Klevo Group ASX announcement: Notification of potential data breach, 17 December 2026", "https://announcements.asx.com.au/asxpdf/20261217/pdf/077zb8s4fbchtb.pdf"), { verified_at: "2026-12-18" }),
    quotes: ["No card numbers, PINs, passwords or identity documents were involved, and the systems of Klevo and Fly Wallet were not affected."],
    who_affected: "About 1,800 Fly Wallet customers in Australia.",
    notification: "Klevo says affected customers and the relevant regulator have been notified.",
    not_exposed: ["credit_cards", "passwords", "government_ids"],
    data_notes: "Klevo says the incident was at a third-party service provider to Fly Wallet and may have exposed contact details and card tokens. It says the affected card tokens have been replaced and card programs operate as normal. It does not name the provider or list which contact details."
  },
  "surf-life-saving": {
    quote_source: PRESS18("Surf Life Saving, as quoted by ABC News, 17 December 2026", ABC_JOBS17),
    quotes: ["irregular login activity"],
    who_affected: "Members with a login to the membership and admin website. Surf Life Saving says no personal information was accessed.",
    notification: "Members were asked to change their passwords.",
    data_notes: "This is a news report in an ABC live blog quoting the organisation. ABC reports the activity was detected on Tuesday 15 December. The organisation's own notice has not been read."
  },
  "cabrini-health": {
    quote_source: PRESS18("Cabrini Health, as quoted by ABC News, 17 December 2026", ABC_VIC17),
    quotes: ["We are aware that data associated with this incident has been published online"],
    data_notes: "Limited patient information was potentially taken, along with business data. ABC reports on 17 December that Cabrini says administrative information may have been accessed, that no core records were compromised, and that data from the incident has been published online. This is a news report quoting Cabrini; its own notice has not been read."
  }
});
/* Sweep 21 December 2026 (Sydney). Pages were read on 21 December. Where a company's own page could not be reached, the source is a news report quoting the company and is labelled so. */
const PRESS21 = (label, url) => Object.assign(PRESS(label, url), { verified_at: "2026-12-21" });
const ABC_AMP = "https://www.abc.net.au/news/2026-12-18/amp-confirms-cyber-attack-affecting-nearly-5000-people/107518942";
const ABC_KMART = "https://www.abc.net.au/news/2026-12-19/kmart-yotpo-data-breach/107519640";
const ABC_HOMEAFFAIRS = "https://www.abc.net.au/news/2026-12-20/australias-home-affairs-hit-by-cyber-attack-on-online-services/107521296";
const IA_LATEST = "https://ia.acs.org.au/article/2026/latest-attacks--home-affairs--kmart--officeworks--aldi--amp-bank.html";
const CD_ALLIANCE = "https://www.cyberdaily.au/security/14616-alliance-airlines-staff-and-commercial-data-stolen-in-cyber-attack";
const SC_IKEA = "https://www.smartcompany.com.au/information-technology/ikea-australia-kmart-david-jones-yotpo-cyber-breach/";
const ABC_COUNCIL = "https://www.abc.net.au/news/2026-12-20/sunshine-coast-council-cyber-vishing-scam/107519864";
EVENTS.push(
  ev("amp-bank", "AMP Bank", "2026-12-18", "finance", C, X, ["government_ids"], { aliases: ["AMP", "Simpology", "Loanapp"], via_vendor: "Simpology", sources: [],
    affected_count_text: "About 4,950 individuals (preliminary)",
    summary: "AMP says an outside mortgage technology provider, Simpology, had a breach that exposed some AMP Bank home loan customer information, including identity documents, personal details and mortgage application records. Its savings and transaction accounts are not affected." }),
  ev("aldi-australia", "Aldi Australia", "2026-12-19", "retail", C, "none_reported", [], { aliases: ["Aldi", "ALDI"], sources: [],
    summary: "Aldi says a security incident affected some internal applications and limited supplier systems. It says no customer data is affected and supply chains are not disrupted. It has not said how the incident happened." }),
  ev("kmart", "Kmart", "2026-12-19", "retail", C, X, ["names", "email_addresses", "purchase_history"], { aliases: ["Kmart Australia"], via_vendor: "Yotpo", sources: [],
    summary: "Kmart told customers an unauthorised party accessed some of their information through Yotpo, an outside company that runs its product reviews. It says no phone numbers, addresses, passwords or payment details were accessed. It has not said how many customers." }),
  ev("officeworks", "Officeworks", "2026-12-19", "retail", C, X, ["names", "email_addresses", "drivers_licences", "passport_numbers", "purchase_history"], { aliases: ["Moorup", "Bazaarvoice"], via_vendor: "Bazaarvoice", sources: [],
    summary: "Officeworks reported two separate incidents. At review provider Bazaarvoice, email addresses, order IDs and nicknames were accessed. A week earlier, a trade-in service supplier, Moorup Technology, had an incident affecting about 10,000 customers, including names, contact details and driver licence or passport numbers." }),
  ev("alliance-airlines", "Alliance Airlines", "2026-12-18", "transport", C, X, [], { aliases: ["Alliance"], data_types_unspecified: true, sources: [],
    summary: "The airline told the ASX it is investigating a cyber incident in which a small amount of employee, former employee and contractor personal information and commercial data was accessed. It says no passenger or client data has been identified as accessed." }),
  ev("home-affairs", "Department of Home Affairs", "2026-12-20", "government", C, "unknown", [], { aliases: ["Home Affairs", "Department of Home Affairs"], data_types_unspecified: true, sources: [],
    summary: "The department says it is responding to a cyber incident affecting a limited number of non-core online services and has taken some online forms and portals offline. It has not said whether any data was accessed." }),
  ev("ikea-australia", "IKEA Australia", "2026-12-21", "retail", C, X, [], { aliases: ["IKEA"], via_vendor: "Yotpo", data_types_unspecified: true, sources: [],
    summary: "IKEA told customers who left a product review in 2024 or earlier that their data was exposed in the Yotpo breach. It says its own systems were not affected and has not said which details were involved." }),
  ev("sunshine-coast-council", "Sunshine Coast Council", "2026-12-20", "government", C, "none", [], { aliases: ["Sunshine Coast Regional Council"], sources: [],
    summary: "A caller posing as the council's IT help desk persuaded a staff member to grant access, and about 3,000 files were viewed. The council says they held internal process instructions, not sensitive or personal information." })
);
Object.assign(NOTICE, {
  "amp-bank": {
    quote_source: PRESS21("AMP Bank statement, as quoted by ABC News, 18 December 2026", ABC_AMP),
    quotes: ["unauthorised access to a subset of AMP Bank home loan customer information", "no impact to AMP Bank savings and transaction accounts or account information"],
    who_affected: "A subset of AMP Bank home loan customers. A preliminary investigation indicates information relating to about 4,950 individuals was accessed, and it is continuing.",
    notification: "AMP says it is working with Simpology to identify and directly contact affected people and give them information, protective advice and support.",
    data_notes: "This is a news report quoting AMP, not AMP's own notice (listed under needs a browser read). ABC lists the data as identity documents, personal details and mortgage application records. Simpology says it found unauthorised activity on its Loanapp lending platform and its CEO said data relating to one lender's customer was extracted and it had not found evidence that other customers' data was retrieved. The two accounts are not reconciled in the reports we read."
  },
  "aldi-australia": {
    quote_source: PRESS21("Aldi spokesperson, as quoted by Information Age, 21 December 2026", IA_LATEST),
    quotes: ["We can confirm no customer data is affected.", "Our supply chains are not disrupted."],
    who_affected: "Aldi says no customers. It says internal applications and limited supplier systems were affected.",
    data_notes: "This is a news report quoting Aldi. Aldi reported the incident on Saturday 19 December and did not say what was targeted, how it happened or how long restoration will take. This is the company's statement, not a finding we can confirm."
  },
  "kmart": {
    quote_source: PRESS21("Kmart notice to customers, as quoted by ABC News, 19 December 2026", ABC_KMART),
    quotes: ["no Kmart customer phone numbers, addresses, passwords, payment details or Kmart account information were accessed"],
    who_affected: "Kmart customers whose details are held by Yotpo. Kmart has not said how many.",
    not_exposed: ["phone_numbers", "physical_addresses", "passwords", "credit_cards"],
    notification: "Kmart has told customers by email and warned of emails impersonating Kmart or Yotpo.",
    data_notes: "This is a news report quoting Kmart, not Kmart's own notice. ABC lists the accessed data as names, email addresses, order numbers and products purchased. Yotpo says it first became aware of the access on 10 December. Other Yotpo retailers' notices list phone numbers; Kmart's does not."
  },
  "officeworks": {
    quote_source: PRESS21("Officeworks, as quoted by ABC News, 19 December 2026", ABC_KMART),
    quotes: ["no passwords, credit card details or other payment information were accessed"],
    who_affected: "Reviewers whose details sit with Bazaarvoice (number not disclosed), and about 10,000 customers in the separate Moorup Technology incident.",
    not_exposed: ["passwords", "credit_cards"],
    data_notes: "This is a news report quoting Officeworks, not its own notice. ABC reports the Bazaarvoice incident exposed email addresses, order IDs and customer-nominated nicknames. Information Age (21 December) reports a separate incident the week before, linked to supplier Moorup Technology, affecting about 10,000 customers, with data including names, contact details and driver licence or passport numbers. The ID types in this card come from the Moorup incident and not every customer had them taken. We have not read Officeworks' own notices."
  },
  "alliance-airlines": {
    quote_source: PRESS21("Alliance Airlines ASX statement, as reported by Cyber Daily, 18 December 2026", CD_ALLIANCE),
    quotes: ["No passenger or client data has been identified as having been accessed or exfiltrated in the incident."],
    who_affected: "Employees, former employees and contractors. Alliance has not said how many.",
    notification: "Alliance says it has notified the Australian Cyber Security Centre and engaged forensic experts.",
    data_notes: "This is a news report quoting Alliance's ASX statement. Cyber Daily reports Alliance became aware of the incident on 14 December and that a small amount of employee, former employee and contractor personal information, and commercial data, was involved. It says its flight safety systems and aircraft operations are unaffected. The data types were not listed. The ASX filing itself has not been read."
  },
  "home-affairs": {
    quote_source: PRESS21("Department of Home Affairs, as quoted by ABC News, 20 December 2026", ABC_HOMEAFFAIRS),
    quotes: ["responding to a cyber incident affecting a limited number of non-core online services"],
    who_affected: "Not stated. The department has not said which services were affected or whether any data was accessed.",
    data_notes: "This is a news report quoting the department. It says it took some online forms and portals offline as a precaution, that the affected system is public-facing and supports a discrete business function, and that it found the incident through its own monitoring. It has not named the attacker, and an expert's guesses in the report are not findings."
  },
  "ikea-australia": {
    quote_source: PRESS21("IKEA Australia, as reported by SmartCompany", SC_IKEA),
    who_affected: "Customers who submitted a product review for IKEA in 2024 or earlier.",
    notification: "IKEA told customers, and urged them to stay alert to unexpected emails that may be impersonating IKEA.",
    data_notes: "This is a news report on IKEA's customer message, not IKEA's own notice. SmartCompany says IKEA has not said which data was affected, and that other retailers in the Yotpo breach reported names, email addresses, phone numbers and purchase details. SmartCompany says IKEA told customers 'on Monday' without giving the date; we have shown 21 December. IKEA says its own systems were not affected."
  },
  "sunshine-coast-council": {
    quote_source: PRESS21("Sunshine Coast Council, as quoted by ABC News, 20 December 2026", ABC_COUNCIL),
    quotes: ["isolated attack"],
    who_affected: "The council says no one's personal information was involved.",
    data_notes: "This is a news report quoting the council's chief executive. ABC reports a scammer viewed about 3,000 files and the council says they held internal process instructions only. Police were called."
  }
});
/* Updates to incidents already tracked, 21 December */
Object.assign(NOTICE["queensland-department-of-justice"], {
  quote_source: PRESS21("Queensland Attorney-General, as quoted by ABC News, 18 December 2026", "https://www.abc.net.au/news/2026-12-18/hundreds-of-beenleigh-court-details-leaked-in-hack/107516980"),
  quotes: ["At this stage there is no evidence that this information that has been accessed has been released."],
  affected_count_text: "More than 11,600 files; 199 victims of crime so far",
  who_affected: "ABC reports 199 victims of crime in cases at Beenleigh Magistrates Court have so far been found to have confidential data accessed. Further people cannot be ruled out while the files are reviewed.",
  data_notes: "This is a news report quoting the Queensland Government (18 December). It says an initial review found more than 11,600 files accessed, up from the 11,200 first reported, including confidential victim information and judgments from closed and children's courts. ABC says the access began with a Microsoft Teams call from someone posing as IT support, who got a staff member to share their screen and log-on details. The Attorney-General says there is no evidence the information has been released. The report gives 'more than 11,600' accessed and 'about 11,600' downloaded, so the exact figure is not settled."
});
NOTICE["coles"].data_notes += " On 18 December ABC News reported, from anonymous sources, that the November attack caused wider disruption than Coles first said (some supermarkets taken off the network, the refunds system and distribution centres affected) and may have used AI tools. Coles has not confirmed the AI claim, and the report found no confirmed data theft.";
Object.assign(NOTICE["woolworths"], {
  notice_link: Object.assign({}, NOTICE["woolworths"].notice_link, { verified_at: "2026-12-21" })
});
NOTICE["woolworths"].service_impact = Object.assign({}, NOTICE["woolworths"].service_impact, { as_of: "2026-12-21",
  note: NOTICE["woolworths"].service_impact.note + " As of 21 December Woolworths says its online services will not be restored until the new year, the Everyday Rewards app and website and the Everyday Mobile app and website are offline, and Everyday Insurance's website is shut down." });
NOTICE["nestle"] = {
  quote_source: PRESS21("Have I Been Pwned: Nestlé breach, added 20 December 2026", "https://haveibeenpwned.com/api/v3/breaches"),
  data_types: ["names", "email_addresses", "phone_numbers", "employment_details", "geographic_locations"], data_types_unspecified: false,
  affected_count_text: "About 1.05 million accounts, per Have I Been Pwned",
  quotes: ["information on employees as well as certain consumer and partner data"],
  data_notes: "Have I Been Pwned (public breach list, added 20 December) lists about 1.05 million accounts with email addresses, names, job titles, phone numbers, employers and geographic locations, and quotes Nestlé's statement as saying the breach contained 'information on employees as well as certain consumer and partner data'. Whether Australians are among them is still not known. The 'two ransomware groups' claims shown above remain claims."
};
for (const e of EVENTS) { const k = e.id.replace(/^[a-z]{2}-\d{4}-\d{2}-\d{2}-/, ""); if (NOTICE[k]) { Object.assign(e, NOTICE[k]); e.updated_at = (src0 => src0 && src0.verified_at || "2026-12-11")(e.quote_source || e.notice_link); const src = e.quote_source || e.notice_link; if (src) e.sources = [src].concat(e.sources); } }
const NOTICE_UNUSED = Object.keys(NOTICE).filter(k => !EVENTS.some(e => e.id.endsWith("-" + k)));

const PATTERNS = [
  { id: "points-expiring", name: "Fake 'points expiring' messages", triggered_by: ["loyalty_numbers", "email_addresses", "phone_numbers"], requires_all: ["loyalty_numbers"], channel: "sms", severity: 2, sectors: ["retail", "hospitality"],
    description: "A text or email says your rewards points are about to expire and links to a copy of the loyalty site that collects your login or card details.",
    red_flags: ["A deadline of hours or days to keep your points", "A link in the message, not a prompt to open the app", "Asks for card details to 'redeem' or 'verify'"],
    example_lure_summary: "A short message using the loyalty program's name, quoting a points balance and a same-day expiry, with a link.",
    keywords: ["points", "rewards", "reward", "expire", "expiring", "redeem"] },
  { id: "impersonation-call", name: "Calls from someone who already knows your details", triggered_by: ["names", "dates_of_birth", "phone_numbers"], requires_all: ["names", "dates_of_birth", "phone_numbers"], channel: "call", severity: 3,
    description: "A caller poses as the company, your bank or a government agency and quotes your name and date of birth to sound genuine, then asks you to move money or share a code.",
    red_flags: ["They 'verify' you by reading your own details back", "Pressure to act during the call", "Asks you to move money to a 'safe account' or read out a code"],
    example_lure_summary: "A phone call from a 'security team' that recites the victim's name and birth date before describing an urgent problem.",
    keywords: ["security team", "fraud team", "safe account", "call us", "call back"] },
  { id: "otp-theft", name: "One-time code theft", triggered_by: ["phone_numbers", "email_addresses"], channel: "sms", severity: 3,
    description: "Someone triggers a login or password reset on your account, then contacts you pretending to be support and asks for the code you were just sent.",
    red_flags: ["A code arrives that you did not request", "Anyone asking you to read out or forward a code", "A follow-up call or text straight after the code arrives"],
    example_lure_summary: "A message or call claiming a verification code was sent 'by mistake' and asking the victim to pass it on.",
    keywords: ["code", "otp", "one-time", "one time", "verification", "verify"] },
  { id: "fake-compensation", name: "Fake breach compensation or refunds", triggered_by: ["email_addresses", "names"], channel: "email", severity: 2, generic: true,
    description: "An email offers compensation, a refund or free identity protection because of the breach, and asks for bank details or an upfront fee to process it.",
    red_flags: ["Offers money you did not apply for", "Asks for bank or card details to 'pay you'", "Charges a fee to release the payment"],
    example_lure_summary: "An email styled as the breached company's apology, offering a payment that requires a claim form with bank details.",
    keywords: ["compensation", "refund", "claim", "eligible", "settlement", "payout"] },
  { id: "booking-change", name: "Booking 'confirm your payment' scams", triggered_by: ["booking_details"], channel: "messaging_app", severity: 3, sectors: ["travel"],
    description: "A message quotes your real booking dates or reference and says the payment failed or must be confirmed, with a link to a fake payment page.",
    red_flags: ["Quotes real booking details to seem genuine", "Says the booking will be cancelled unless you pay again", "Arrives by WhatsApp, SMS or a personal email address"],
    example_lure_summary: "A message citing a genuine booking reference and warning that the reservation will lapse unless card details are re-entered.",
    keywords: ["booking", "reservation", "check-in", "itinerary", "stay", "confirm payment", "payment details"] },
  { id: "parcel-redirect", name: "Fake parcel and delivery messages", triggered_by: ["physical_addresses", "phone_numbers"], channel: "sms", severity: 2, sectors: ["postal", "retail", "food delivery"],
    description: "A text says a parcel could not be delivered and asks you to confirm your address or pay a small redelivery fee through a link.",
    red_flags: ["A small fee to release or redeliver a parcel", "A link that is not the carrier's own site", "You were not expecting a delivery"],
    example_lure_summary: "A text naming a carrier, claiming a failed delivery to the victim's suburb and asking for a small card payment.",
    keywords: ["parcel", "delivery", "package", "redelivery", "courier", "tracking"] },
  { id: "travel-document", name: "Fake visa, passport or border messages", triggered_by: ["passport_numbers"], channel: "email", severity: 2, sectors: ["travel", "government"],
    description: "A message or website poses as a passport office, visa service or border agency. It says there is a problem with your passport or travel permission and asks for a fee or a copy of your documents.",
    red_flags: ["Asks you to pay a fee or fine through a link", "Asks for a photo of your passport or a selfie holding it", "A website that charges for a visa or travel permit you did not start applying for"],
    example_lure_summary: "A notice quoting part of a real passport number, saying the passport has been flagged and must be re-verified by uploading documents and paying a fee.",
    keywords: ["passport", "visa", "immigration", "border", "travel authority", "eta", "customs"] },
  { id: "identity-takeover", name: "Identity takeover using your ID numbers", triggered_by: ["government_ids", "passport_numbers", "drivers_licences", "medicare_numbers"], channel: "mail", severity: 3,
    description: "Stolen ID numbers are used to pass identity checks: opening accounts, applying for credit, or taking over your phone number and existing accounts.",
    red_flags: ["Letters or emails about accounts or loans you did not apply for", "Your phone suddenly loses service", "Credit checks you do not recognise"],
    example_lure_summary: "Often no message at all: the first sign is a welcome letter, a debt notice or a phone that stops working.",
    keywords: ["identity", "verify your identity", "licence", "license", "passport", "medicare"] },
  { id: "tax-refund", name: "Tax office and refund impersonation", triggered_by: ["tax_file_numbers", "abns"], channel: "email", severity: 3, sectors: ["finance"],
    description: "A message poses as the tax office, quoting your tax file number or ABN, and offers a refund or threatens a penalty to get your bank or myGov login details.",
    red_flags: ["A refund or debt you were not expecting", "A link to log in to myGov", "Threats of arrest or immediate penalties"],
    example_lure_summary: "An email or text in tax office styling that quotes part of the victim's TFN and links to a fake login page.",
    keywords: ["ato", "tax", "mygov", "tfn", "refund", "bas"] },
  { id: "investment-scam", name: "Investment and trading account scams", triggered_by: ["trading_account_numbers", "financial_transactions"], channel: "call", severity: 3, sectors: ["finance"],
    description: "A caller posing as your broker or transfer provider quotes your account number or recent transactions, then asks you to approve a transfer or move funds.",
    red_flags: ["Quotes your account number or a recent trade", "Asks you to approve a transaction you did not start", "Pushes an 'urgent' opportunity or account move"],
    example_lure_summary: "A call from an 'account manager' who cites a genuine account number and recommends moving funds to a new platform.",
    keywords: ["trading", "broker", "portfolio", "investment", "shares", "transfer"] },
  { id: "card-fraud", name: "Card fraud and fake bank fraud-team calls", triggered_by: ["credit_cards", "bank_account_numbers"], channel: "call", severity: 3,
    description: "Your card is used for purchases you did not make, or a caller posing as your bank's fraud team asks you to confirm card details or move money to stop a 'suspicious' payment.",
    red_flags: ["Small test charges you do not recognise", "A 'bank' caller asking for your full card number, PIN or a code", "Being told to move money to protect it"],
    example_lure_summary: "A call describing a suspicious transaction on the victim's real card and asking them to confirm details to block it.",
    keywords: ["card", "transaction", "fraud", "suspicious payment", "bank", "account suspended"] },
  { id: "credential-stuffing", name: "Logins tried on your other accounts", triggered_by: ["passwords", "security_questions", "usernames"], channel: "email", severity: 3,
    description: "Stolen logins, passwords or security answers are tried on other sites, especially email, banking and shopping accounts where you reused them.",
    red_flags: ["Password reset emails you did not request", "Login alerts from unfamiliar places", "Being locked out of an account"],
    example_lure_summary: "Usually silent. The signs are unexpected reset emails or new-device login alerts.",
    keywords: ["password", "reset", "login", "sign in", "locked"] },
  { id: "health-impersonation", name: "Clinic and health provider impersonation", triggered_by: ["health_information"], channel: "call", severity: 3, sectors: ["health"],
    description: "A caller or email poses as your clinic or health fund and uses knowledge of your treatment or condition to request payment, or threatens to release the information.",
    red_flags: ["Mentions private health details to gain trust", "Asks for payment for a test, refund or overdue bill", "Threatens to share your information"],
    example_lure_summary: "A call referring to a real appointment or treatment and asking for card details to settle an invoice.",
    keywords: ["clinic", "appointment", "patient", "medical", "health fund", "invoice"] },
  { id: "payroll-redirect", name: "Super and payroll redirection", triggered_by: ["salary_details", "superannuation_details", "employment_details"], channel: "email", severity: 3,
    description: "Scammers use your employer and pay details to pose as you to payroll or your super fund and redirect payments, or pose as HR to collect your bank details.",
    red_flags: ["An email from 'HR' or 'payroll' asking you to confirm bank details", "Notices of changes to your super account you did not make", "A payslip or super statement with unfamiliar details"],
    example_lure_summary: "An email to staff, styled as the payroll team, asking them to re-confirm their bank account before the next pay run.",
    keywords: ["payroll", "salary", "super", "superannuation", "hr", "payslip"] },
  { id: "ticket-reissue", name: "Fake ticket and pass reissue offers", triggered_by: ["ticket_barcodes"], channel: "email", severity: 2, sectors: ["entertainment"],
    description: "Copied barcodes are resold or used before you arrive, and follow-up messages offer to 'reissue' your pass through a fake site that takes your payment or login.",
    red_flags: ["Your pass is refused as already used", "A reissue offer that asks for payment", "Tickets or passes offered cheaply on social media"],
    example_lure_summary: "An email saying annual passes must be re-validated after the breach, linking to a look-alike login page.",
    keywords: ["ticket", "pass", "barcode", "reissue", "annual pass", "entry"] },
  { id: "tech-support", name: "Remote-access 'tech support' follow-ups", triggered_by: ["device_information", "ip_addresses"], channel: "call", severity: 3,
    description: "A caller says your device was compromised in the breach, names your device or internet provider, and asks you to install software that gives them control of it.",
    red_flags: ["Unexpected call about a problem with your device", "Asks you to install remote-access software", "Asks you to log in to banking while they are connected"],
    example_lure_summary: "A call from a 'security technician' who names the victim's device type and offers to clean it remotely.",
    keywords: ["remote", "anydesk", "teamviewer", "technician", "virus", "device"] },
  { id: "company-phishing", name: "Phishing that uses the company's name", triggered_by: [], channel: "email", severity: 2, generic: true, any: true,
    description: "Scammers send messages in the breached company's name to anyone, because the news makes people expect contact. They ask you to log in, confirm details or reset a password through a link.",
    red_flags: ["Refers to the breach and asks you to 'secure your account' via a link", "Sender address or number is not the company's usual one", "Asks for details the company already has"],
    example_lure_summary: "A message styled as the company's breach notice that asks recipients to verify their account on a look-alike site.",
    keywords: ["secure your account", "verify your account", "update your details", "confirm your details", "breach"] }
];
const CHANNEL_LABELS = { sms: "Text message", email: "Email", call: "Phone call", social: "Social media", mail: "Letters and accounts", messaging_app: "WhatsApp or SMS" };

const L = (label, url) => ({ label, url, official: true, verify_status: "verified", verified_at: "2026-12-12" });
const LINKS = {
  scamwatch: L("Scamwatch", "https://www.scamwatch.gov.au/"),
  cyber: L("cyber.gov.au", "https://www.cyber.gov.au/"),
  idcare: L("IDCARE", "https://www.idcare.org/"),
  sa: L("Services Australia", "https://www.servicesaustralia.gov.au/"),
  ato: L("Australian Taxation Office", "https://www.ato.gov.au/"),
  passports: L("Australian Passport Office", "https://www.passports.gov.au/"),
  moneysmart: L("Moneysmart", "https://moneysmart.gov.au/"),
  oaic: L("Office of the Australian Information Commissioner", "https://www.oaic.gov.au/"),
  abr: L("Australian Business Register", "https://www.abr.gov.au/"),
  hibp: L("Have I Been Pwned", "https://haveibeenpwned.com/")
};
const S = (id, priority, text, link) => ({ id, priority, text, link: link ? LINKS[link] : undefined });
const PLAYBOOK = {
  country: "AU",
  general_steps: [
    S("g-notice", 1, "Read the company's own notice and follow its instructions. It will say what applies to you."),
    S("g-suspect", 1, "Treat unexpected calls, texts and emails that mention the company as suspect. Contact it only through its official app or website."),
    S("g-mfa", 2, "Turn on multi-factor authentication for your email and banking.", "cyber"),
    S("g-report", 3, "Report any scam attempt you receive.", "scamwatch")
  ],
  by_data_type: {
    passwords: [S("pw-change", 1, "Change your password with this company, and on every other account where you used the same one.", "cyber")],
    usernames: [S("pw-change", 1, "Change your password with this company, and on every other account where you used the same one.", "cyber")],
    security_questions: [S("sq-change", 1, "Change your security questions here and anywhere else you used the same answers.")],
    credit_cards: [S("card-bank", 1, "Call your bank using the number on your card. Ask for a replacement card and check recent transactions.")],
    bank_account_numbers: [S("bank-watch", 1, "Tell your bank your account details were exposed and ask what extra protection it can add. Check for debits you do not recognise.")],
    financial_transactions: [S("fin-review", 2, "Review recent activity with the provider and be wary of callers who quote your transactions.")],
    trading_account_numbers: [S("trade-contact", 1, "Contact your broker through its official site. Turn on multi-factor authentication and review recent account activity.")],
    drivers_licences: [
      S("dl-state", 1, "Contact your state or territory licensing authority about replacing your licence. The rules differ in each state.", "idcare"),
      S("credit-report", 2, "Get a free copy of your credit report and consider a temporary credit ban.", "moneysmart")],
    passport_numbers: [
      S("pp-office", 1, "Check the Australian Passport Office guidance on whether you need to replace your passport.", "passports"),
      S("credit-report", 2, "Get a free copy of your credit report and consider a temporary credit ban.", "moneysmart")],
    government_ids: [
      S("gid-ask", 1, "Ask the company which of your ID documents was exposed, then get advice on replacing it.", "idcare"),
      S("credit-report", 2, "Get a free copy of your credit report and consider a temporary credit ban.", "moneysmart")],
    medicare_numbers: [S("mc-replace", 1, "Ask Services Australia about replacing your Medicare card.", "sa")],
    tax_file_numbers: [S("tfn-ato", 1, "Contact the ATO and tell it your tax file number was exposed. It can add protection to your tax record.", "ato")],
    abns: [S("abn-check", 2, "Check that your ABN details are still correct.", "abr")],
    superannuation_details: [S("super-fund", 1, "Contact your super fund, check your account and turn on any extra security it offers.")],
    salary_details: [S("payroll-verify", 2, "If you get an email asking you to change or confirm your pay details, check with payroll by phone before doing anything.")],
    employment_details: [S("payroll-verify", 2, "If you get an email asking you to change or confirm your pay details, check with payroll by phone before doing anything.")],
    health_information: [S("health-direct", 2, "If someone contacts you about your health details, hang up and call your clinic on its published number.", "oaic")],
    booking_details: [S("booking-app", 1, "Ignore messages asking you to confirm or repeat a payment for a booking. Check the booking in the company's official app or site.")],
    loyalty_numbers: [S("loyalty-pw", 2, "Change your loyalty account password and check your points balance in the official app.")],
    ticket_barcodes: [S("ticket-reissue", 2, "Ask the venue through its official site to cancel and reissue your tickets or passes.")],
    phone_numbers: [S("phone-codes", 1, "Never share a one-time code with anyone who contacts you. Ask your mobile provider what protection it offers against number transfers.")],
    email_addresses: [S("email-hibp", 3, "Check whether your email address appears in other known breaches.", "hibp")],
    physical_addresses: [S("addr-parcel", 3, "Be wary of delivery messages asking you to confirm your address or pay a fee. Track parcels in the carrier's app.")],
    dates_of_birth: [S("dob-pin", 2, "Your date of birth is often used to verify you. Ask your bank and mobile provider to add a PIN or extra check to your account.")]
  },
  report_channels: [LINKS.scamwatch, L("ReportCyber", "https://www.cyber.gov.au/"), LINKS.idcare]
};

/* ---------- logic ---------- */
function norm(s) { return (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/['’]/g, "").replace(/[^a-z0-9]+/g, " ").trim(); }
// One entry per country. To add a country: add an entry here with its own playbook, links and source,
// and give its incidents that country code. The page shows one country at a time.
const COUNTRIES = {
  AU: { code: "AU", name: "Australia", adjective: "Australian", people: "people in Australia", playbook: PLAYBOOK, links: LINKS, source: SRC,
    search_placeholder: "Search, for example Woolies or Adina", sender_placeholder: "For example, Australia Post", default_selected: ["au-2026-12-04-woolworths"] }
};
let ACTIVE_COUNTRY = "AU";
const country = () => COUNTRIES[ACTIVE_COUNTRY];
const setCountry = code => { if (!COUNTRIES[code]) throw new Error("Unknown country: " + code); ACTIVE_COUNTRY = code; return country(); };
const published = () => EVENTS.filter(e => e.published && e.country === ACTIVE_COUNTRY).slice().sort((a, b) => b.date.localeCompare(a.date) || a.company.localeCompare(b.company));
function terms(e) { return [e.company].concat(e.aliases || []).map(norm).filter(Boolean); }

// Spelling slips: one wrong, missing, extra or swapped letter, in a name of six letters or more with the same first letter.
// Five-letter names are left out on purpose: "boots" is one swap away from "boost".
function oneSlip(a, b) {
  if (a === b) return true;
  const la = a.length, lb = b.length;
  if (Math.abs(la - lb) > 1 || Math.min(la, lb) < 6 || a[0] !== b[0]) return false;
  let i = 0; while (i < la && i < lb && a[i] === b[i]) i++;
  if (la === lb) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  return la > lb ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}
const squash = s => s.replace(/ /g, "");
// Used only when the plain search finds nothing: ignore spaces, then allow one spelling slip.
function looseEvents(q, evs) {
  const sq = squash(q);
  const spaced = evs.filter(e => terms(e).some(t => squash(t) === sq));
  if (spaced.length) return spaced;
  return evs.filter(e => terms(e).some(t => oneSlip(squash(t), sq)));
}
function matchCompany(query) {
  const q = norm(query);
  if (!q) return { kind: "none", events: [] };
  const evs = published();
  const vendor = evs.filter(e => e.via_vendor && norm(e.via_vendor) === q);
  if (vendor.length) return { kind: "vendor", events: vendor };
  const exact = evs.filter(e => terms(e).includes(q));
  if (exact.length === 1) return { kind: "match", events: exact };
  if (exact.length > 1) return { kind: "ambiguous", events: exact };
  const partial = evs.filter(e => terms(e).some(t => t.includes(q) || (q.length > 3 && q.includes(t))) || (e.via_vendor && norm(e.via_vendor).includes(q)));
  if (partial.length === 1) return { kind: "match", events: partial };
  if (partial.length > 1) return { kind: "ambiguous", events: partial };
  const loose = looseEvents(q, evs);
  if (loose.length === 1) return { kind: "match", events: loose, loose: true };
  if (loose.length > 1) return { kind: "ambiguous", events: loose, loose: true };
  return { kind: "none", events: [] };
}
function searchEvents(query) {
  const q = norm(query);
  if (!q) return published();
  const evs = published();
  const hits = evs.filter(e => terms(e).some(t => t.includes(q) || (q.length > 3 && q.includes(t))) || (e.via_vendor && norm(e.via_vendor).includes(q)));
  return hits.length ? hits : looseEvents(q, evs);
}

function scorePattern(p, types, sector) {
  if (p.any) return { score: p.severity, matched: [] };
  if (p.requires_all && !p.requires_all.every(t => types.has(t))) return null;
  const matched = p.triggered_by.filter(t => types.has(t));
  if (!matched.length) return null;
  let w = matched.reduce((n, t) => n + (HEAVY.has(t) ? 2 : 1), 0);
  let score = p.severity * w * (p.sectors && sector && p.sectors.includes(sector) ? 1.25 : 1);
  return { score, matched };
}
function rank(list) {
  return list.sort((a, b) => b.score - a.score || b.pattern.severity - a.pattern.severity ||
    a.pattern.triggered_by.length - b.pattern.triggered_by.length || a.pattern.id.localeCompare(b.pattern.id));
}
function forecastTypes(confirmed, claimed, sector) {
  const c = new Set(confirmed), all = new Set(confirmed.concat(claimed || []));
  const out = [], seen = new Set();
  for (const p of PATTERNS) {
    const r = scorePattern(p, c, sector);
    if (r) { out.push({ pattern: p, score: r.score, matched: r.matched, basis: p.any ? "generic" : "confirmed" }); seen.add(p.id); }
  }
  const claimedOut = [];
  for (const p of PATTERNS) {
    if (seen.has(p.id) || p.any) continue;
    const r = scorePattern(p, all, sector);
    if (r) claimedOut.push({ pattern: p, score: r.score, matched: r.matched, basis: "claimed" });
  }
  return rank(out).concat(rank(claimedOut));
}
function forecastEvent(e) {
  const generic = () => PATTERNS.filter(p => p.generic).map(p => ({ pattern: p, score: p.severity, matched: [], basis: "generic" }));
  const onlyCompany = () => PATTERNS.filter(p => p.any).map(p => ({ pattern: p, score: p.severity, matched: [], basis: "generic" }));
  if (e.data_impact === "none" || e.data_impact === "none_reported")
    return { note: "No data exposure has been reported, so there is no data-based forecast. Scammers still use the news, so expect messages that borrow the company's name.", items: onlyCompany() };
  if (e.data_impact === "not_known_taken") {
    const r = forecastTypes(e.data_types, [], e.sector);
    return { note: "This data was left exposed and has since been secured. There is no evidence it was taken, so treat these as precautions.", items: r };
  }
  const claimed = e.claimed_data_types || [];
  if (!e.data_types.length) {
    const cl = forecastTypes([], claimed, e.sector).filter(i => i.basis === "claimed");
    const note = e.data_impact === "unknown"
      ? "The company has not yet said what data was involved. These are the scams that follow most breaches."
      : "The company has not said exactly what was taken. These are the scams that follow most breaches.";
    return { note, items: rank(generic()).concat(cl) };
  }
  const items = forecastTypes(e.data_types, claimed, e.sector);
  return { note: e.data_types_unspecified ? "Some of the exposed information has not been itemised, so this forecast may be incomplete." : "", items };
}
const CUSTOM_GROUPS = [
  ["Contact details", ["names", "email_addresses", "phone_numbers", "physical_addresses", "dates_of_birth"]],
  ["Logins", ["passwords", "usernames", "security_questions"]],
  ["Money", ["credit_cards", "bank_account_numbers", "financial_transactions", "tax_file_numbers", "superannuation_details", "salary_details"]],
  ["Identity documents", ["passport_numbers", "drivers_licences", "medicare_numbers", "government_ids"]],
  ["Other", ["health_information", "booking_details", "loyalty_numbers", "purchase_history", "employment_details"]]
];
function customForecast(types) {
  const keys = mapDataTypes(types).keys;
  if (!keys.length) return null;
  const e = { id: "custom", company: "your notice", sector: null, status: "confirmed", data_impact: "exposed", data_types: keys, claimed_data_types: [] };
  return { event: e, forecast: forecastEvent(e), steps: stepsFor([e]), tier: tierOf(e) };
}
function mapDataTypes(input) {
  const keys = [], unmapped = [];
  for (const raw of input || []) {
    const k = String(raw).trim();
    if (TYPE_LABELS[k]) keys.push(k);
    else if (HIBP_MAP[k.toLowerCase()]) keys.push(HIBP_MAP[k.toLowerCase()]);
    else unmapped.push(k);
  }
  return { keys: Array.from(new Set(keys)), unmapped };
}
function stepsFor(events) {
  const by = new Map();
  const add = (s, why, precaution) => {
    const cur = by.get(s.id);
    if (!cur) by.set(s.id, { step: s, why: new Set(why ? [why] : []), precaution });
    else { if (why) cur.why.add(why); cur.precaution = cur.precaution && precaution; }
  };
  let any = false;
  for (const e of events) {
    for (const t of e.data_types) for (const s of country().playbook.by_data_type[t] || []) { add(s, e.company, false); any = true; }
    for (const t of e.claimed_data_types || []) for (const s of country().playbook.by_data_type[t] || []) { add(s, e.company, true); any = true; }
  }
  for (const s of country().playbook.general_steps) add(s, "", false);
  return Array.from(by.values()).sort((a, b) => a.step.priority - b.step.priority || (a.precaution - b.precaution) || a.step.id.localeCompare(b.step.id));
}

const FIN_ID = ["credit_cards", "bank_account_numbers", "government_ids", "passport_numbers", "drivers_licences", "medicare_numbers", "tax_file_numbers", "trading_account_numbers"];
const TIERS = {
  fin: { label: "IDs, cards or bank details", rank: 4 },
  health: { label: "Health information", rank: 3 },
  personal: { label: "Personal details", rank: 2 },
  limited: { label: "Details not specified", rank: 1 },
  none: { label: "No data exposure reported", rank: 0 }
};
function tierOf(e) {
  if (e.data_impact === "none" || e.data_impact === "none_reported") return "none";
  if (e.data_types.some(t => FIN_ID.includes(t))) return "fin";
  if (e.data_types.includes("health_information")) return "health";
  if (e.data_types.length) return "personal";
  return "limited";
}
function combinedExposure(events) {
  const exposed = events.filter(e => e.data_types.length || (e.claimed_data_types || []).length);
  const by = new Map(), claimedBy = new Map();
  for (const e of exposed) {
    for (const t of e.data_types) by.set(t, (by.get(t) || []).concat(e.company));
    for (const t of e.claimed_data_types || []) if (!e.data_types.includes(t)) claimedBy.set(t, (claimedBy.get(t) || []).concat(e.company));
  }
  for (const t of by.keys()) claimedBy.delete(t);
  const order = t => (FIN_ID.includes(t) ? 0 : t === "health_information" ? 1 : HEAVY.has(t) ? 2 : 3);
  const types = Array.from(by, ([type, companies]) => ({ type, companies })).sort((a, b) => order(a.type) - order(b.type) || b.companies.length - a.companies.length || a.type.localeCompare(b.type));
  const claimed = Array.from(claimedBy, ([type, companies]) => ({ type, companies }));
  const single = new Set();
  for (const e of events) for (const i of forecastEvent(e).items) if (i.basis === "confirmed") single.add(i.pattern.id);
  const items = forecastTypes(Array.from(by.keys()), Array.from(claimedBy.keys()), null).filter(i => i.basis !== "generic")
    .map(i => Object.assign({}, i, { isNew: i.basis === "confirmed" && !single.has(i.pattern.id) }));
  const contributing = exposed.map(e => e.company), without = events.filter(e => !exposed.includes(e)).map(e => e.company);
  return { types, claimed, items, newItems: items.filter(i => i.isNew), contributing, without };
}

const MAX_MESSAGE = 5000;
const SIGNAL_RULES = [
  { id: "urgency", label: "Pushes you to act quickly", re: /\b(urgent|urgently|immediately|asap|within \d+ ?(hours?|hrs?|days?|minutes?)|expir(e|es|ed|ing)|suspend(ed)?|final (notice|warning|reminder)|last chance|act now|today only|will be (cancelled|canceled|closed|locked|deactivated)|locked)\b/i },
  { id: "link", label: "Contains a link", re: /(https?:\/\/|www\.)\S+|\b[a-z0-9-]+\.(com|net|org|info|xyz|top|co|au|ly|me|io|app|link|click|site|online|shop)(\/\S*)?(?=\s|$|[.,!?])/i },
  { id: "credentials", label: "Asks for a code, password or PIN", re: /\b(verification code|security code|one[- ]time (code|password|pin)|otp|passcode|password|pin\b|share (the|your) code|enter (the|your) code)/i },
  { id: "payment", label: "Asks for payment or card or bank details", re: /\b(card (details|number)|credit card|bank (details|account)|account (details|number)|payment (details|method|failed|declined|required)|pay (a|the|now)|fee|outstanding (balance|amount)|invoice)\b/i },
  { id: "confirm", label: "Asks you to confirm or update your details", re: /\b(confirm|update|verify|validate|re-?enter|re-?confirm)\b[^.!?\n]{0,40}\b(details|account|identity|information|address|payment|booking|membership)\b/i },
  { id: "reward", label: "Offers a refund, reward or compensation", re: /\b(refund|compensation|reward|rewards|points|prize|gift card|voucher|you (have|ve) won|eligible (for|to))\b/i }
];
function checkMessage(text, sender) {
  const raw = String(text || "");
  if (raw.length > MAX_MESSAGE) return { error: "That message is over 5,000 characters. Paste only the suspicious part." };
  if (!raw.trim()) return { error: "Paste the message text first." };
  const signals = SIGNAL_RULES.filter(r => r.re.test(raw)).map(r => ({ id: r.id, label: r.label }));
  const hay = " " + norm(raw + " " + (sender || "")) + " ";
  const related = published().filter(e => terms(e).some(t => hay.includes(" " + t + " ")));
  if (related.length) signals.push({ id: "brand", label: "Names a company in a recent incident: " + related.map(e => e.company).join(", ") });
  const lower = " " + norm(raw) + " ";
  const relatedPatternIds = new Set();
  for (const e of related) for (const i of forecastEvent(e).items) relatedPatternIds.add(i.pattern.id);
  const matched = PATTERNS.map(p => ({ p, hits: p.keywords.filter(k => lower.includes(" " + norm(k) + " ") || lower.includes(norm(k) + "s ")).length }))
    .filter(x => x.hits >= 2 || (x.hits >= 1 && relatedPatternIds.has(x.p.id)))
    .sort((a, b) => (relatedPatternIds.has(b.p.id) - relatedPatternIds.has(a.p.id)) || b.hits - a.hits)
    .slice(0, 3).map(x => x.p);
  const n = signals.length;
  const verdict = n === 0
    ? "No common scam signals were detected. That does not mean the message is genuine."
    : "This message has " + n + " signal" + (n === 1 ? "" : "s") + " common in scams.";
  return {
    signal_count: n, verdict, risk_signals: signals, matched_patterns: matched, related_events: related,
    advice: ["Do not tap links in the message.", "Contact the company through its official app or website, not through details in the message.", "Report it to Scamwatch."]
  };
}

const CORE = { CUSTOM_GROUPS, customForecast, NOTICE_UNUSED, TIERS, tierOf, combinedExposure, WHO_UNUSED, UPDATED, SRC, TYPE_LABELS, EVENTS, PATTERNS, PLAYBOOK, LINKS, CHANNEL_LABELS, MAX_MESSAGE,
  norm, ev, COUNTRIES, country, setCountry, published, matchCompany, searchEvents, forecastEvent, forecastTypes, mapDataTypes, stepsFor, checkMessage };
if (typeof module !== "undefined") module.exports = CORE;
