// Test set for company search: what people actually type. [query, expected companies ([] = should find nothing), kind]
// Expected names are the `company` field in preview/core.js. Update this file when incidents are added or renamed.
const AGD = "Attorney-General's Department", TFE = "TFE Hotels", VR = "Village Roadshow Theme Parks", SL = "Sea Life Aquariums",
  QNP = "Queensland National Parks", QDJ = "Queensland Department of Justice", NAB = "National Australia Bank", RAB = "Regional Australia Bank",
  BELL = "Bell Financial", MCP = "McPherson's Limited", QUEST = "Quest Apartment Hotels", SNOW = "Snowys Camping Goods", WGAC = "Who Gives a Crap";
module.exports = [
  // exact names
  ["Woolworths", ["Woolworths"], "exact"], ["Bunnings", ["Bunnings"], "exact"], ["Nestlé", ["Nestlé"], "exact"], ["Australia Post", ["Australia Post"], "exact"],
  ["DoorDash", ["DoorDash"], "exact"], ["Monash IVF", ["Monash IVF"], "exact"], ["Flight Centre", ["Flight Centre"], "exact"], ["Coles", ["Coles"], "exact"],
  ["Origin Energy", ["Origin Energy"], "exact"], ["OFX", ["OFX"], "exact"], ["Megaport", ["Megaport"], "exact"], ["Cabcharge", ["Cabcharge"], "exact"],
  // casual typing: case, spacing, punctuation
  ["woolworths ", ["Woolworths"], "casual"], ["BUNNINGS", ["Bunnings"], "casual"], ["nestle", ["Nestlé"], "casual"], ["auspost", ["Australia Post"], "casual"],
  ["aus post", ["Australia Post"], "casual"], ["door dash", ["DoorDash"], "casual"], ["dan murphys", ["Dan Murphy's"], "casual"], ["dan murphy's", ["Dan Murphy's"], "casual"],
  ["who gives a crap", [WGAC], "casual"], ["whogivesacrap", [WGAC], "casual"], ["flightcentre", ["Flight Centre"], "casual"], ["nab", [NAB], "casual"],
  ["4wd supacentre", ["4WD Supacentre"], "casual"], ["mcphersons", [MCP], "casual"], ["attorney general", [AGD], "casual"],
  // brands, loyalty programs and nicknames
  ["woolies", ["Woolworths"], "brand"], ["everyday rewards", ["Woolworths"], "brand"], ["flybuys", ["Coles"], "brand"], ["adina", [TFE], "brand"],
  ["travelodge", [TFE], "brand"], ["vibe hotels", [TFE], "brand"], ["boost", ["Boost Juice"], "brand"], ["vibe rewards", ["Boost Juice"], "brand"],
  ["crown casino", ["Crown Resorts"], "brand"], ["crown", ["Crown Resorts"], "brand"], ["movie world", [VR], "brand"], ["sea world", [VR], "brand"],
  ["wet n wild", [VR], "brand"], ["sea life", [SL], "brand"], ["bell potter", [BELL], "brand"], ["bell direct", [BELL], "brand"],
  ["cvcheck", ["Kinatico"], "brand"], ["13cabs", ["Cabcharge"], "brand"], ["manicare", [MCP], "brand"], ["swisspers", [MCP], "brand"],
  ["quest", [QUEST], "brand"], ["dans", ["Dan Murphy's"], "brand"], ["powerpass", ["Bunnings"], "brand"], ["13 cabs", ["Cabcharge"], "brand"],
  // misspellings
  ["woolworhts", ["Woolworths"], "typo"], ["wollworths", ["Woolworths"], "typo"], ["bunings", ["Bunnings"], "typo"], ["bunnigs", ["Bunnings"], "typo"],
  ["austrlia post", ["Australia Post"], "typo"], ["doordahs", ["DoorDash"], "typo"], ["flight center", ["Flight Centre"], "typo"], ["colse", ["Coles"], "typo"],
  ["orgin energy", ["Origin Energy"], "typo"], ["megaprt", ["Megaport"], "typo"], ["lorna jayne", ["Lorna Jane"], "typo"], ["snowies", [SNOW], "typo"],
  ["kinatco", ["Kinatico"], "typo"], ["estia helth", ["Estia Health"], "typo"], ["regis health care", ["Regis Healthcare"], "typo"],
  ["quest appartments", [QUEST], "typo"], ["cabrini hospital", ["Cabrini Health"], "typo"], ["monash ivf clinic", ["Monash IVF"], "typo"],
  // the vendor behind the breach
  ["accesso", [VR, SL], "vendor"], ["Accesso", [VR, SL], "vendor"], ["bookeasy", [QNP], "vendor"],
  // part of a name, as typed into the search box
  ["wool", ["Woolworths"], "partial"], ["bunn", ["Bunnings"], "partial"], ["monash", ["Monash IVF"], "partial"], ["regis", ["Regis Healthcare"], "partial"],
  ["tfe", [TFE], "partial"], ["origin energy", ["Origin Energy"], "partial"], ["crown resort", ["Crown Resorts"], "partial"], ["snowys", [SNOW], "partial"],
  // more than one right answer
  ["vibe", [TFE, "Boost Juice"], "several"], ["queensland", [QDJ, QNP, "Queensland Parliament", "QRIDA", "Energy Queensland (Yurika Metering)"], "several"], ["rewards", ["Woolworths", "Boost Juice", "Crown Resorts", "David Jones"], "several"], ["origin", ["Origin Energy", "1Bill (Origin Energy)", "Origin Energy (online customer portal)"], "several"],
  ["australia bank", [NAB, RAB], "several"],
  // extra words around the name
  ["woolworths rewards", ["Woolworths"], "extra words"], ["bunnings warehouse", ["Bunnings"], "extra words"], ["nab bank", [NAB], "extra words"],
  ["coles supermarket", ["Coles"], "extra words"], ["the attorney general's department", [AGD], "extra words"], ["qld parks", [QNP], "extra words"],
  ["australia post parcel", ["Australia Post"], "extra words"], ["quest hotel", [QUEST], "extra words"],
  // companies we do not list: must find nothing
  ["qantas", [], "unlisted"], ["optus", [], "unlisted"], ["medibank", [], "unlisted"], ["telstra", [], "unlisted"], ["kmart", [], "unlisted"],
  ["commbank", [], "unlisted"], ["commonwealth bank", [], "unlisted"], ["anz", [], "unlisted"], ["westpac", [], "unlisted"], ["jb hi-fi", [], "unlisted"],
  ["target", [], "unlisted"], ["aldi", [], "unlisted"], ["myer", [], "unlisted"], ["ticketmaster", [], "unlisted"], ["latitude", [], "unlisted"],
  ["netflix", [], "unlisted"], ["amazon", [], "unlisted"], ["ebay", [], "unlisted"], ["uber", [], "unlisted"], ["afterpay", [], "unlisted"],
  ["harvey norman", [], "unlisted"], ["vodafone", [], "unlisted"]
];
