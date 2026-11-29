// Smartphone guides (mobile phone expansion 1.0, questions 1-100).
// Ten consolidated guides under /phones/. Prices and stock come from the live
// catalogue; nothing model-specific is claimed unless the maker documents it.
import { storageOf, phoneRamOf, phoneWarrantyOf, phoneNameFromSlug } from "./pseo.js";

const PHONE = /^(iphone|google-pixel|honor|oneplus|nothing-phone|xiaomi-no|vivo-|samsung-(s2|ea-s|ea-fold|without-warranty-(s2|fold))|s2\d-)/;
const phones = (x) => {
  const seen = new Set();
  return (x.P || []).filter((p) => PHONE.test(p.slug) && !seen.has(p.slug) && seen.add(p.slug)).sort((a, b) => a.price - b.price);
};
const gb = (g) => (g >= 1024 ? `${g / 1024} TB` : `${g} GB`);
const name = (r) => phoneNameFromSlug(r.slug);
const line = (x, r) => {
  const st = storageOf(r.slug), ram = phoneRamOf(r.slug);
  return `- ${x.link(name(r) || r.short, `${x.SITE}/item/${r.slug}`)}: ${x.ksh(r.price)}${st ? ` (${gb(st)}${ram ? `, ${ram} GB RAM` : ""})` : ""}; ${phoneWarrantyOf(r.slug).toLowerCase()}`;
};
const list = (x, rows, n = 5) => rows.slice(0, n).map((r) => line(x, r)).join("\n");
const L = (x, path, text) => x.link(text, `${x.SITE}${path}`);
const enough = (x) => phones(x).length >= 10;

export const PHONE_ARTICLES = [];

PHONE_ARTICLES.push({
  slug: "phone-buying-guide",
  money: ["/phones/smartphone-price-kenya", "All smartphone prices, live"],
  path: "/phones/smartphone-buying-guide-kenya",
  kw: "smartphone buying guide Kenya",
  secondary: ["how much does a good smartphone cost in kenya", "best phone under 50000 kenya", "best value phone kenya", "cheap new phone or older flagship", "where to buy genuine phones in kenya", "what to check before buying a phone", "phone that lasts five years"],
  h1: "Smartphone buying guide for Kenya: prices, value and what to check before you buy",
  title: "Smartphone Buying Guide Kenya: Prices, Value and Checks",
  related: ["/phones/smartphone-price-kenya", "/phones/phone-brands-compared-kenya", "/phones/used-and-refurbished-phones-kenya"],
  write(x) {
    if (!enough(x)) return null;
    const ph = phones(x), mid = ph.filter((r) => r.price < 80000), hi = ph.filter((r) => r.price >= 80000 && r.price < 130000);
    return {
      intro: `In Kenya, a good smartphone for most people costs about KSh 25,000–60,000 new. That buys a reliable mid-range Android with a decent camera, at least 8 GB RAM and 128–256 GB storage. Flagships cost KSh 100,000–230,000. At ECB Technologies, phones currently start at ${x.ksh(ph[0].price)} and focus on mid-range and flagship models. This guide covers each budget, whether a cheap new phone or an older flagship is better value, where to buy genuine phones, and a checklist to use before you pay. Prices as of ${x.asOf}.`,
      description: "How much a good smartphone costs in Kenya, what each budget buys, new budget phone vs older flagship, buying genuine phones, and a checklist before you pay.",
      sections: [
        { heading: "What each budget buys in Kenya", body: x.tableMd(["Budget", "What to expect"], [["Under KSh 10,000", "Basic Android (2–4 GB RAM, 32–64 GB eMMC storage): calls, WhatsApp, M-Pesa, light social media; slow with heavy apps"], ["KSh 10,000–20,000", "Entry-level (4–6 GB RAM, 128 GB): fine for most apps, average cameras, large batteries"], ["KSh 20,000–30,000", "Budget mid-range: better screens (often AMOLED, 90–120 Hz), faster charging, 8 GB RAM"], ["KSh 30,000–60,000", "Mid-range: good cameras, faster processors, longer updates on some brands"], ["KSh 60,000–100,000", "Upper mid-range and previous flagships"], ["KSh 100,000+", "Current flagships: best cameras, zoom, screens and longest updates"]]) + `\n\nThese ranges describe the market generally; we stock from about ${x.ksh(Math.floor(ph[0].price / 1000) * 1000)} up. For phones under KSh 30,000 we don't currently have stock, so use the checklist below wherever you buy.` },
        { heading: "Best value at ECB Technologies now", body: `Up to KSh 80,000:\n\n${list(x, mid, 6)}\n\nKSh 80,000–130,000:\n\n${list(x, hi, 6)}\n\nFull list with storage, RAM and warranty: ${L(x, "/phones/smartphone-price-kenya", "smartphone prices in Kenya")}.` },
        { heading: "Cheap new phone or an older flagship?", body: "An older flagship (one or two years old) usually has a better camera, screen, build and processor than a new phone at the same price, but check two things: **how many years of software updates it has left** (a phone without security updates is risky for M-Pesa and banking apps) and **battery health** if it's used. A new budget phone gives you a fresh battery, a full warranty and its whole update period. Rule of thumb: an older flagship with at least three years of updates left and a healthy battery is usually better value; otherwise buy new." },
        { heading: "Where to buy a genuine phone in Kenya", body: `Buy from a shop with a physical address you can visit, a receipt showing the IMEI, and clear warranty terms. Check the IMEI (dial *#06#) matches the box and receipt; the Communications Authority of Kenya runs an IMEI check (SMS the IMEI to 1555) to confirm a device is genuine and type-approved. Be wary of prices far below the market and of sellers who won't let you inspect the phone. Our shop: Techmart Iconic Business Plaza, 3rd floor, room T12, Moi Avenue, Nairobi CBD; or WhatsApp ${x.PHONE}.` },
        { heading: "Checklist before you buy a smartphone", body: "1. **IMEI** matches box and receipt; CA IMEI check passes.\n2. **Software support:** years of Android/iOS and security updates left for that exact model.\n3. **Warranty:** what it covers, for how long, and who honours it in Kenya.\n4. **RAM and storage:** 8 GB RAM and 128 GB storage or more for most people; 256 GB if you keep lots of photos and video.\n5. **Network:** 4G bands for your network; 5G and eSIM if you want them.\n6. **Battery:** capacity (around 5,000 mAh is common on Android) and, on used phones, battery health.\n7. **Condition:** screen, buttons, cameras, speakers, charging port, Face/fingerprint unlock.\n8. **Accounts:** a used phone must be signed out of the previous owner's Google, Samsung or Apple account." },
        { heading: "Choosing a phone that lasts five years", body: `Pick a model with **at least five years of updates left** (Pixel 8 and newer, recent Galaxy S and Z models with up to seven years from launch, and iPhones, which Apple typically supports for six years or more), 8 GB RAM or more, 256 GB storage, good water resistance (IP67/IP68) and a battery that can be replaced by a technician. Use a case and screen protector, and replace the battery once its health drops below about 80%. More: ${L(x, "/phones/android-vs-iphone-updates-and-data-transfer", "software updates by brand")}.` },
      ],
      faq: [
        { question: "How much does a good smartphone cost in Kenya?", answer: "About KSh 25,000–60,000 for a reliable mid-range phone; flagships cost KSh 100,000 or more." },
        { question: "Is it better to buy a cheap new phone or an older flagship?", answer: "An older flagship is usually better value if it has three or more years of updates left and a healthy battery; otherwise buy new." },
        { question: "Where can I buy genuine smartphones in Kenya?", answer: "From a shop with a physical address, a receipt with the IMEI and clear warranty terms; check the IMEI with the Communications Authority (SMS it to 1555)." },
        { question: "What should I check before buying a smartphone?", answer: "IMEI, software updates left, warranty, RAM and storage, network bands, battery health and that it's signed out of the previous owner's accounts." },
        { question: "What is the best phone under KSh 50,000 at ECB Technologies?", answer: `Our lowest-priced phones start at ${x.ksh(ph[0].price)}; see the live price list for current models under KSh 50,000.` },
      ],
    };
  },
});

PHONE_ARTICLES.push({
  slug: "phone-brands",
  money: ["/phones/smartphone-price-kenya", "Phones in stock by brand, live prices"],
  path: "/phones/phone-brands-compared-kenya",
  kw: "best phone brand in Kenya",
  secondary: ["samsung vs tecno", "infinix vs tecno", "redmi vs samsung", "is oppo worth buying", "samsung galaxy a vs s", "pixel vs samsung", "oneplus vs xiaomi", "phone brand after sales support kenya"],
  h1: "Phone brands compared for Kenyan buyers: Samsung, Tecno, Infinix, Xiaomi, Pixel, iPhone and more",
  title: "Best Phone Brand in Kenya: Samsung, Tecno, Pixel Compared",
  related: ["/phones/smartphone-buying-guide-kenya", "/phones/samsung-price-kenya", "/phones/google-pixel-price-kenya"],
  write(x) {
    if (!enough(x)) return null;
    const ph = phones(x);
    const count = (re) => ph.filter((r) => re.test(r.slug)).length;
    const stocked = [["iPhone", /iphone/], ["Samsung", /samsung|^s2\d-/], ["Google Pixel", /pixel/], ["OnePlus", /oneplus/], ["Honor", /honor/], ["Nothing", /nothing/], ["Xiaomi", /xiaomi/], ["Vivo", /vivo/]].map(([n, re]) => [n, count(re)]).filter((r) => r[1]);
    return {
      intro: "No phone brand is best for everyone. Samsung, Apple and Google lead on software updates and resale value. Tecno, Infinix and Xiaomi's Redmi line give the most phone for the money at budget prices and are widely serviced in Kenya. OnePlus, Honor, Nothing and Vivo offer strong mid-range and flagship hardware with thinner local support. Below: the brands compared, Samsung vs Tecno, Infinix vs Tecno, Redmi vs Samsung, Galaxy A vs S, Pixel vs Samsung, OnePlus vs Xiaomi, and after-sales support in Kenya.",
      description: "Phone brands compared for Kenya: Samsung, Tecno, Infinix, Redmi, Oppo, Pixel, OnePlus and iPhone on price, updates, cameras, reliability and after-sales support.",
      sections: [
        { heading: "Brands at a glance", body: x.tableMd(["Brand", "Strengths", "Watch for"], [["Samsung", "Widest range, long updates on S/Z (up to 7 years), service centres in Kenya", "Galaxy A updates vary by model; flagships expensive"], ["Apple iPhone", "Long iOS support, resale value, strong video", "High price; repairs costly"], ["Google Pixel", "Clean Android, 7 years of updates (Pixel 8+), excellent photos", "Not sold officially in Kenya: no local warranty"], ["Tecno / Infinix (Transsion)", "Big batteries and screens for the money, widespread local service (Carlcare)", "Slower processors and shorter updates at the low end"], ["Xiaomi / Redmi / Poco", "Strong specs per shilling", "Updates vary; HyperOS has ads in some regions"], ["Oppo / Vivo / Honor / OnePlus", "Good cameras and fast charging", "After-sales coverage varies by brand"]]) + `\n\nBrands we stock now: ${stocked.map(([n, c]) => `${n} (${c})`).join(", ")}. We don't currently stock Tecno, Infinix, Redmi or Oppo.` },
        { heading: "Samsung vs Tecno, Infinix vs Tecno", body: "**Samsung vs Tecno:** at the same budget price, Tecno usually gives a bigger battery, more storage and faster charging; Samsung's Galaxy A phones tend to get longer and more regular software updates and hold resale value better. **Infinix vs Tecno:** both belong to Transsion and share service through Carlcare; Infinix leans towards performance and gaming features, Tecno towards cameras and design. Compare exact models rather than brands." },
        { heading: "Redmi vs Samsung, and is Oppo worth it?", body: "Redmi (Xiaomi) phones often have faster processors or better screens than Galaxy A phones at the same price; Samsung usually wins on update length and resale. Oppo makes well-built phones with good cameras and fast charging; check how long the exact model gets updates and where it can be serviced before buying." },
        { heading: "Samsung Galaxy A vs S series", body: `The **A series** is mid-range and budget: good screens and batteries, slower processors and cameras. The **S series** is the flagship: faster Snapdragon chips, better cameras with zoom on Ultra models, premium build and the longest updates. The **S FE** sits between. Best Samsung value is usually an S FE or a previous-generation S model. Our Samsung list: ${L(x, "/phones/samsung-price-kenya", "Samsung prices")}.` },
        { heading: "Google Pixel vs Samsung", body: `Pixels have clean Android, Google's best camera processing and seven years of updates (Pixel 8 and newer); Samsung adds more features, S Pen on Ultras, local service centres and an official warranty in Kenya. If local warranty matters, Samsung is the safer choice; if you want the purest Android and photos, Pixel. ${L(x, "/phones/google-pixel-price-kenya", "Pixel prices")}.` },
        { heading: "OnePlus vs Xiaomi", body: "Both offer flagship hardware for less than Samsung or Apple. OnePlus phones are known for fast charging, smooth software (OxygenOS) and few pre-installed apps; Xiaomi flagships for camera hardware and value. Neither has the same official service presence in Kenya as Samsung, so ask about warranty before buying." },
        { heading: "Reliability and after-sales support in Kenya", body: "Reliability depends more on the model and how it's used than on the brand. For after-sales, Samsung and Transsion (Tecno, Infinix, itel via Carlcare) have the widest service networks in Kenya; Apple service goes through authorised providers; Pixel, OnePlus and Nothing have little or no official service here. Ask the seller who honours the warranty locally before buying." },
        { heading: "Phones in stock by brand", body: `${list(x, ph.filter((r) => /oneplus|honor|nothing|xiaomi|vivo/.test(r.slug)), 8)}\n\nAll models: ${L(x, "/phones/smartphone-price-kenya", "smartphone prices")}.` },
      ],
      faq: [
        { question: "Which phone brand is most reliable in Kenya?", answer: "Reliability depends on the model; Samsung, Apple and Google lead on updates and resale, and Samsung and Tecno/Infinix have the widest service networks." },
        { question: "Is Samsung better than Tecno?", answer: "Samsung usually offers longer updates and resale value; Tecno often gives bigger batteries and more storage for the money." },
        { question: "What is the difference between Samsung Galaxy A and S series?", answer: "A is mid-range and budget; S is the flagship line with faster chips, better cameras and the longest updates." },
        { question: "Are Google Pixel phones better than Samsung phones?", answer: "Pixels have cleaner software and excellent photos; Samsung has more features and official warranty and service in Kenya." },
        { question: "Which smartphone brands have the best after-sales support in Kenya?", answer: "Samsung and Transsion brands (Tecno, Infinix via Carlcare) have the widest service networks; Apple uses authorised providers." },
      ],
    };
  },
});

PHONE_ARTICLES.push({
  slug: "iphone-guide",
  money: ["/phones/iphone-price-kenya", "iPhone prices in Kenya, live"],
  path: "/phones/iphone-buying-guide-kenya",
  kw: "iPhone buying guide Kenya",
  secondary: ["cheapest iphone worth buying kenya", "is iphone 13 worth it", "iphone 14 vs 13", "iphone pro vs pro max", "new or refurbished iphone", "check if iphone is genuine", "iphone battery health", "second hand iphone checks", "iphone vs android for business"],
  h1: "iPhone buying guide for Kenya: models, Pro vs Pro Max, genuine checks and battery health",
  title: "iPhone Buying Guide Kenya: Models, Checks and Battery",
  related: ["/phones/iphone-price-kenya", "/phones/used-and-refurbished-phones-kenya", "/phones/android-vs-iphone-updates-and-data-transfer"],
  write(x) {
    if (!enough(x)) return null;
    const ip = phones(x).filter((r) => /iphone/.test(r.slug));
    if (ip.length < 3) return null;
    return {
      intro: `The cheapest iPhone worth buying is the newest model you can afford that still has at least three to four years of iOS updates ahead. Apple typically supports iPhones for six years or more after launch, so an iPhone 13 bought in 2026 has limited years left. At ECB Technologies, iPhones currently cost ${x.ksh(ip[0].price)} to ${x.ksh(ip[ip.length - 1].price)}. Our stock covers the iPhone 16 Pro Max and the iPhone 17, 17 Pro and 17 Pro Max. Below: which model to choose, Pro vs Pro Max, new vs refurbished, and how to check that an iPhone is genuine, its battery health and its activation status.`,
      description: "iPhone buying guide for Kenya: prices, older vs newer models, Pro vs Pro Max, new vs refurbished, genuine checks, battery health and second-hand iPhone checks.",
      sections: [
        { heading: "iPhones in stock", body: `${list(x, ip, 12)}\n\nLabels explained on the ${L(x, "/phones/iphone-price-kenya", "iPhone price page")}: Apple vs local warranty, and physical SIM + eSIM vs eSIM-only.` },
        { heading: "Is an iPhone 13 or 14 still worth buying?", body: "Both still run current iOS and are good phones, but they launched in 2021 and 2022: buy one only at a clear discount, with battery health of 85% or more, and expect fewer years of iOS updates than a newer model. The iPhone 14 is a small step over the 13 (slightly better camera low-light performance, Crash Detection and Emergency SOS via satellite in supported countries); both use Lightning, while iPhone 15 and later use USB-C. For long-term value, an iPhone 16 or 17 is the safer buy." },
        { heading: "Pro vs Pro Max", body: x.tableMd(["", "Pro", "Pro Max"], [["Screen", "6.3-inch (iPhone 16/17 Pro)", "6.9-inch"], ["Cameras", "Same main, ultra-wide and telephoto as Pro Max", "Same as Pro"], ["Battery", "Long", "Longest of the line-up"], ["Weight and size", "Easier one-handed", "Heavier, bigger"]]) + "\n\nChoose Pro Max for the biggest screen and battery; Pro if you want the same cameras in a smaller phone. The standard iPhone 17 skips the telephoto camera but is the best value." },
        { heading: "New, refurbished or second-hand?", body: "**New:** full Apple warranty and battery. **Apple Certified Refurbished** (sold by Apple, not in Kenya) gets a new battery and outer shell. **Refurbished by a shop:** quality depends on the shop; ask what was replaced and the battery health. **Second-hand:** cheapest but riskiest. Whatever you buy, run the checks below." },
        { heading: "How to check an iPhone is genuine", body: "1. Settings → General → About: model name and number, serial number and IMEI should match the box (and *#06#).\n2. Enter the serial on Apple's coverage page (checkcoverage.apple.com) to see the model and warranty status.\n3. **Parts and Service History** (Settings → General → About, on iPhone XS/XR and later with current iOS) shows whether the battery, display or camera was replaced with a genuine or unknown part.\n4. Settings → General → Software Update should work normally; fake phones can't update iOS.\n\nNo single check proves a phone is genuine: a matching serial can be copied onto a fake box, so use all of them." },
        { heading: "iPhone battery health and activation", body: "Settings → Battery → Battery Health (& Charging): **Maximum Capacity** of 80% or more is considered normal; iPhone 15 and later also show the cycle count (Settings → General → About). Above 90% is good for a used phone.\n\n**Activation Lock:** if the phone is still linked to someone's Apple Account (Find My), it can't be set up after a reset. Make sure the seller signs out of their Apple Account and erases the phone in front of you; never buy a phone that asks for someone else's Apple Account password." },
        { heading: "Checklist for a second-hand iPhone", body: "- Battery Maximum Capacity and Parts and Service History.\n- Face ID works (a common fault after drops or poor repairs).\n- All cameras, speakers, microphones, buttons and the charging port.\n- No green or pink lines, dead pixels or touch problems on the screen.\n- Signed out of Apple Account; Find My off.\n- IMEI not blacklisted (CA IMEI check)." },
        { heading: "iPhone or Android for business?", body: `Both are suitable. iPhones get long, simultaneous iOS updates and are easy for companies to manage with Apple Business Manager; Android offers more choice and price points, and Samsung adds Knox security. Choose by the apps your business needs and your budget. More: ${L(x, "/phones/business-smartphones-kenya", "business smartphones")}.` },
      ],
      faq: [
        { question: "How much does an iPhone cost in Kenya?", answer: `At ECB Technologies, from ${x.ksh(ip[0].price)} to ${x.ksh(ip[ip.length - 1].price)} for the iPhone 16 and 17 models we stock (${x.asOf}).` },
        { question: "Is the iPhone 13 still worth buying in 2026?", answer: "Only at a clear discount with good battery health; it has fewer years of iOS updates left than newer models." },
        { question: "What is the difference between iPhone Pro and Pro Max?", answer: "Same cameras; the Pro Max has a larger 6.9-inch screen and longer battery life." },
        { question: "How do I check an iPhone's battery health?", answer: "Settings → Battery → Battery Health: Maximum Capacity of 80% or more is normal; above 90% is good for a used phone." },
        { question: "How do I check whether an iPhone is genuine?", answer: "Match the serial and IMEI in Settings with the box, check the serial on Apple's coverage page, and review Parts and Service History." },
        { question: "Should I buy a new or refurbished iPhone?", answer: "New for full warranty and battery; refurbished saves money if the shop states what was replaced and the battery health." },
      ],
    };
  },
});

PHONE_ARTICLES.push({
  slug: "phone-specs",
  money: ["/phones/smartphone-price-kenya", "Phones by storage and RAM, live prices"],
  path: "/phones/smartphone-specs-explained",
  kw: "how much RAM does a phone need",
  secondary: ["is 4gb ram enough android", "8gb vs 6gb ram phone", "how much phone storage do i need", "is 128gb enough", "ufs vs emmc", "best smartphone processor", "snapdragon vs mediatek dimensity", "what makes a phone fast", "check phone specs", "amoled vs lcd"],
  h1: "Smartphone specs explained: RAM, storage, UFS vs eMMC, processors and displays",
  title: "How Much RAM Does a Phone Need? Phone Specs Explained",
  related: ["/phones/smartphone-buying-guide-kenya", "/phones/phone-camera-guide-kenya", "/phones/smartphone-price-kenya"],
  write(x) {
    if (!enough(x)) return null;
    const ph = phones(x);
    const r12 = ph.filter((r) => (phoneRamOf(r.slug) || 0) >= 12);
    return {
      intro: "In 2026, 8 GB of RAM is the sweet spot for an Android phone: smooth multitasking and room for future updates. 6 GB is fine for everyday use, 4 GB only for basic use, and 12 GB or more helps heavy gamers and creators. iPhones manage memory differently and feel fast with less. For storage, 128 GB suits light users and 256 GB is safer if you shoot a lot of photos and video. RAM alone doesn't make a phone fast: the processor, the storage type (UFS vs eMMC) and software optimisation matter as much. Below: each spec explained, Snapdragon vs MediaTek Dimensity, AMOLED vs LCD, and how to check a phone's specs.",
      description: "Phone specs explained: how much RAM and storage you need, 4 vs 6 vs 8 GB RAM, UFS vs eMMC, Snapdragon vs MediaTek Dimensity, AMOLED vs LCD and checking specs.",
      sections: [
        { heading: "How much RAM does a phone need?", body: x.tableMd(["RAM (Android)", "Good for"], [["4 GB", "Calls, WhatsApp, M-Pesa, browsing; apps reload often when switching"], ["6 GB", "Most people: social media, YouTube, light games"], ["8 GB", "Smooth multitasking, heavier games, several years of updates"], ["12–16 GB", "Heavy gaming, video editing, on-device AI features, keeping many apps open"]]) + "\n\n**8 GB vs 6 GB:** the difference shows when switching between many apps (fewer reloads) and over time as apps grow. Beware \"virtual RAM\" or \"extended RAM\" figures (e.g. \"8 GB + 8 GB\"): that is storage used as overflow and is much slower than real RAM." },
        { heading: "How much storage do you need? Is 128 GB enough?", body: "Android and its apps take 20–40 GB before you add anything. **64 GB** fills quickly; **128 GB** suits light users who back up photos to the cloud; **256 GB** suits most people who keep photos, videos and WhatsApp media on the phone; **512 GB–1 TB** for 4K video creators. Many flagships (including iPhones and recent Galaxy S models) have no memory-card slot, so buy enough at the start." },
        { heading: "UFS vs eMMC storage", body: "**eMMC** is slower storage used in budget phones; **UFS** (Universal Flash Storage, e.g. UFS 2.2, 3.1, 4.0) is several times faster, which makes apps open faster, photos save quicker and the phone feel snappier. Mid-range and flagship phones use UFS; check the spec sheet on budget models." },
        { heading: "Phone processors: Snapdragon vs MediaTek Dimensity", body: "Both Qualcomm (Snapdragon) and MediaTek (Dimensity, Helio) make chips from budget to flagship, so compare **exact model numbers**, not brands. Flagship tiers (Snapdragon 8-series, Dimensity 9000-series, Apple A-series, Google Tensor) are fastest; mid-range tiers (Snapdragon 6/7-series, Dimensity 6000–8000) are fine for everyday use. Snapdragon has historically had an edge in some games and modem performance; recent Dimensity flagships are competitive and efficient. Use reputable reviews and benchmarks for the specific chip; scores vary between phones using the same chip because of cooling and tuning." },
        { heading: "What makes a smartphone fast?", body: "- A recent processor tier (more than its brand name).\n- UFS storage rather than eMMC.\n- Enough RAM (8 GB on Android).\n- Clean, well-optimised software with few pre-installed apps.\n- A high refresh rate screen (90–120 Hz) that makes scrolling feel smoother.\n- Free storage: a nearly full phone slows down." },
        { heading: "AMOLED vs LCD displays", body: "**AMOLED/OLED** screens light each pixel individually: true blacks, vivid colours, better outdoor brightness on good panels, and an always-on display; most mid-range and flagship phones use them. **LCD** panels are cheaper, common on budget phones, with greyer blacks but no risk of burn-in. For most buyers, an AMOLED screen at 90–120 Hz is one of the most noticeable upgrades." },
        { heading: "How to check a phone's specs", body: "- **Android:** Settings → About phone shows the model, Android version, RAM and storage; apps such as CPU-Z or Device Info HW show the exact processor.\n- **iPhone:** Settings → General → About shows the model and storage; Apple's site lists the chip for each model.\n- Look the exact model number up on the maker's website or GSMArena to confirm the processor, screen and storage type before buying." },
        ...(r12.length ? [{ heading: "Phones with 12 GB RAM or more in stock", body: list(x, r12, 6) }] : []),
      ],
      faq: [
        { question: "How much RAM should a smartphone have in 2026?", answer: "8 GB on Android for most people; 6 GB is fine for everyday use and 12 GB+ for heavy gaming or creation." },
        { question: "Is 4GB RAM enough for an Android phone?", answer: "For calls, WhatsApp, M-Pesa and browsing yes, but apps reload often; 6–8 GB is better." },
        { question: "Is 128GB storage enough for a smartphone?", answer: "For light users who back up photos to the cloud; 256 GB is safer if you keep lots of photos and videos." },
        { question: "What is the difference between UFS and eMMC storage?", answer: "UFS is several times faster than eMMC, so apps open and files save quicker; budget phones often use eMMC." },
        { question: "Is Snapdragon better than MediaTek Dimensity?", answer: "Neither always: both have budget to flagship chips. Compare the exact model numbers and reviews." },
        { question: "What is the difference between AMOLED and LCD phone displays?", answer: "AMOLED has true blacks and vivid colours; LCD is cheaper with greyer blacks." },
      ],
    };
  },
});

PHONE_ARTICLES.push({
  slug: "phone-camera",
  money: ["/phones/smartphone-price-kenya", "Camera phones in stock, live prices"],
  path: "/phones/phone-camera-guide-kenya",
  kw: "best camera phone in Kenya",
  secondary: ["108mp vs 50mp", "optical vs digital zoom", "phone for professional photos", "best phone for video recording", "iphone vs samsung video", "optical image stabilisation", "best phone for selfies", "what to look for in a phone camera"],
  h1: "Phone cameras explained: megapixels, zoom, stabilisation, video and selfies",
  title: "Best Camera Phone in Kenya: Megapixels, Zoom and Video",
  related: ["/phones/smartphone-specs-explained", "/phones/business-smartphones-kenya", "/phones/iphone-buying-guide-kenya"],
  write(x) {
    if (!enough(x)) return null;
    const ph = phones(x);
    const zoom = ph.filter((r) => /ultra|pro(?!-?max)|pro-max|fold|x300/.test(r.slug) && !/nothing|nord/.test(r.slug));
    return {
      intro: "The best camera phones in Kenya right now are flagships with large main sensors and a telephoto (zoom) camera: Galaxy S Ultra, iPhone Pro and Pro Max, Pixel Pro, Vivo X Ultra and Xiaomi Pro Max models. Megapixels alone don't decide quality. Sensor size, the lens, optical image stabilisation (OIS) and the phone's processing matter more. A 50 MP phone with a big sensor often beats a 108 MP phone with a small one. Below: megapixels, optical vs digital zoom, stabilisation, video, selfies and what to check before you buy. Camera quality is judged from reputable reviews, not by us; we don't rank cameras.",
      description: "Phone cameras explained: megapixels vs sensor size, optical vs digital zoom, OIS, video recording, selfies, and which phones in stock suit photography.",
      sections: [
        { heading: "Is 108 MP better than 50 MP?", body: "Not necessarily. High-megapixel sensors combine groups of pixels (\"pixel binning\") into 12–25 MP photos for better low-light results; you only use the full resolution in bright light for cropping. A larger sensor gathers more light, which means cleaner night photos and natural background blur. Compare sensor size (e.g. 1/1.3-inch is larger than 1/2-inch), aperture and reviews, not just megapixels." },
        { heading: "Optical vs digital zoom", body: "**Optical zoom** uses a dedicated telephoto lens (e.g. 3x or 5x) and keeps full detail. **Digital zoom** crops and enlarges the image, losing detail; phones combine both into \"hybrid zoom\" figures such as 10x or 30x, where quality drops beyond the optical range. If you photograph events, wildlife or sport, look for a phone with an optical telephoto camera (usually Pro and Ultra models)." },
        { heading: "Image stabilisation: OIS and EIS", body: "**Optical image stabilisation (OIS)** physically moves the lens or sensor to cancel hand shake: sharper night photos and steadier video. **Electronic stabilisation (EIS)** crops and shifts the video digitally. The best phones use both. OIS on the main camera is worth having at any budget." },
        { heading: "Phones for video recording, and iPhone vs Samsung", body: "For video, look for 4K at 60 fps on all cameras, OIS, good microphones and consistent colour between lenses. iPhones are widely regarded as the most consistent for video (colour, stabilisation, editing apps and ProRes/Log on Pro models); recent Galaxy S Ultra and Pixel Pro models are close and offer more zoom flexibility or AI editing. Choose by the features you'll use, and check recent reviews of the exact models." },
        { heading: "Selfie cameras", body: "Look for autofocus on the front camera (many budget phones are fixed-focus), 4K front video, and good skin-tone processing. Flagships from Apple, Samsung and Google have autofocus selfie cameras; check the spec sheet on mid-range phones." },
        { heading: "What to look for before buying a camera phone", body: "1. Main sensor size and OIS.\n2. An ultra-wide camera for groups and landscapes.\n3. An optical telephoto if you zoom often.\n4. Video: 4K60, stabilisation, microphones.\n5. Front camera autofocus for selfies and video calls.\n6. Storage: 256 GB or more for lots of video.\n7. Reviews with sample photos from the exact model." },
        { heading: "Camera phones with telephoto lenses in stock", body: `${list(x, zoom.sort((a, b) => a.price - b.price), 8)}\n\nAll phones: ${L(x, "/phones/smartphone-price-kenya", "smartphone prices")}. For creators: ${L(x, "/phones/business-smartphones-kenya", "phones for content creators and business")}.` },
      ],
      faq: [
        { question: "Which smartphone has the best camera in Kenya?", answer: "Flagships with large sensors and telephoto lenses, such as Galaxy S Ultra, iPhone Pro/Pro Max and Pixel Pro; compare reputable reviews of the exact models." },
        { question: "Is a 108MP phone camera better than a 50MP camera?", answer: "Not necessarily: sensor size, lens, stabilisation and processing matter more than megapixels." },
        { question: "What is the difference between optical and digital zoom?", answer: "Optical zoom uses a telephoto lens and keeps detail; digital zoom crops the image and loses detail." },
        { question: "What is optical image stabilisation in smartphones?", answer: "Hardware that moves the lens or sensor to cancel hand shake, for sharper night photos and steadier video." },
        { question: "Is an iPhone better than Samsung for video recording?", answer: "iPhones are known for consistent video; recent Galaxy S Ultras are close and offer more zoom. Check reviews of the exact models." },
      ],
    };
  },
});

PHONE_ARTICLES.push({
  slug: "phone-battery",
  money: ["/category/Mobile-Accessories", "Chargers and mobile accessories"],
  path: "/phones/phone-battery-and-charging-guide",
  kw: "phone battery life",
  secondary: ["is 5000mah good", "longest battery life phone", "how fast should a phone charge", "is 33w fast charging enough", "does fast charging damage battery", "check phone battery health", "phone battery draining fast", "is wireless charging worth it", "usb-c vs lightning"],
  h1: "Phone battery life and charging: capacity, fast charging, battery health and wireless charging",
  title: "Phone Battery Life and Fast Charging: A Practical Guide",
  related: ["/phones/smartphone-specs-explained", "/phones/used-and-refurbished-phones-kenya", "/phones/smartphone-buying-guide-kenya"],
  write(x) {
    if (!enough(x)) return null;
    return {
      intro: "A good smartphone should last a full day of normal use, about 6–8 hours of screen-on time. Many Android phones with 5,000 mAh or larger batteries last into a second day. Capacity (mAh) is only part of the story: the processor's efficiency, screen size and brightness, signal strength and your apps decide real battery life. Charging speed depends on the phone, the charger, the cable and temperature. Below: how long batteries should last, fast charging and whether it harms the battery, checking battery health, fixing fast drain, wireless charging, and USB-C vs Lightning.",
      description: "Phone battery life and charging explained: 5,000 mAh, fast charging and battery wear, checking battery health, fixing fast drain, wireless charging and USB-C vs Lightning.",
      sections: [
        { heading: "How long should a phone battery last?", body: "Per charge: a full day of mixed use (6–8 hours screen-on) for most current phones. Over its life: lithium-ion batteries gradually lose capacity; makers typically rate them to keep about 80% of their original capacity after a set number of full charge cycles (Apple states 80% at 1,000 cycles for iPhone 15 and later, and 500 cycles for earlier models). In practice that's about 2–4 years of daily use before a replacement is worth considering." },
        { heading: "Is a 5,000 mAh battery good?", body: "Yes, 5,000 mAh is the common size for Android phones and usually gives a full day or more. Newer silicon-carbon batteries fit 5,500–7,000 mAh into slim phones. iPhones have smaller mAh numbers but very efficient chips, so compare **reviewed battery test results**, not capacity across brands." },
        { heading: "Fast charging: how fast is enough, and does it damage the battery?", body: "Most people are happy with a phone that charges from low to about 50% in 20–30 minutes; **25–45 W** does that on many phones, and **33 W** is enough for most users. Higher figures (65–120 W) are faster but need the maker's own charger and cable. Fast charging is designed into the battery's management system: the phone slows charging as it fills and when it's hot. **Heat** is what wears batteries, so avoid charging in direct sun or under pillows, and use the phone's battery-protection setting (e.g. limit to 80%) if you charge overnight. Use the maker's charger or a certified USB-C PD charger." },
        { heading: "Checking battery health", body: "- **iPhone:** Settings → Battery → Battery Health (Maximum Capacity; cycle count on iPhone 15+ in Settings → General → About).\n- **Samsung:** Samsung Members app → Diagnostics → Battery status; recent One UI versions also show it in Settings → Battery.\n- **Pixel:** Settings → Battery → Battery health (on recent Pixels).\n- **Other Android:** maker diagnostics; codes and third-party apps give estimates only.\n\nBelow about 80% capacity, or if the phone shuts down at 20–30%, plan a battery replacement." },
        { heading: "Why does my phone battery drain quickly?", body: "1. Screen brightness and refresh rate: use auto-brightness.\n2. Weak signal: the radio works harder in poor coverage (common in buildings and rural areas).\n3. Apps running in the background: check Settings → Battery for the top users and restrict them.\n4. Location, Bluetooth and hotspot left on.\n5. An old battery (check health).\n6. A recent update still indexing: give it a day.\n7. Heat: a hot phone drains faster (see overheating in the used and refurbished phones guide)." },
        { heading: "Is wireless charging worth it?", body: "It's convenient (place the phone on a pad, no cable wear) but slower and less efficient than cable charging, and produces more heat. Qi2 and MagSafe chargers align magnetically for better speeds. Worth having on flagships; not a reason to pay more on a budget phone." },
        { heading: "USB-C vs Lightning", body: "USB-C is the universal connector on Android phones and on iPhone 15 and later: one cable for phone, laptop and accessories, faster data and USB Power Delivery charging. iPhone 14 and earlier use Apple's Lightning port, which needs Lightning cables. A USB-C PD charger works for both with the right cable." },
        { heading: "Phones for power cuts", body: `Choose a phone with a large battery and a good battery health reading, carry a power bank (10,000–20,000 mAh, with USB-C PD), and turn on battery saver when power goes. For laptops and routers, see ${L(x, "/learn/laptop-charger-and-battery-guide", "laptop batteries and power cuts")}.` },
      ],
      faq: [
        { question: "How long should a smartphone battery last?", answer: "A full day of mixed use per charge; about 2–4 years of daily use before capacity drops below about 80%." },
        { question: "Is a 5,000mAh phone battery good?", answer: "Yes, it usually gives a full day or more; compare reviewed battery tests across brands." },
        { question: "Is 33W fast charging enough?", answer: "For most people yes; it charges many phones to about 50% in roughly half an hour." },
        { question: "Does fast charging damage phone batteries?", answer: "Phones manage fast charging to protect the battery; heat is the main cause of wear, so avoid charging hot phones." },
        { question: "How do I check smartphone battery health?", answer: "iPhone: Settings → Battery → Battery Health. Samsung: Samsung Members diagnostics. Pixel: Settings → Battery → Battery health." },
        { question: "What is the difference between USB-C and Lightning charging?", answer: "USB-C is the universal connector (Android and iPhone 15+); Lightning is Apple's older port on iPhone 14 and earlier." },
      ],
    };
  },
});

PHONE_ARTICLES.push({
  slug: "phone-software",
  money: ["/phones/smartphone-price-kenya", "Phones with long update support, live prices"],
  path: "/phones/android-vs-iphone-updates-and-data-transfer",
  kw: "Android vs iOS",
  secondary: ["how long do phones get updates", "longest android updates", "stock android vs custom android", "one ui vs hyperos", "update android phone safely", "transfer data to new android phone", "move whatsapp to new phone", "before resetting phone"],
  h1: "Android vs iOS, software updates by brand, and moving your data and WhatsApp to a new phone",
  title: "Android vs iOS: Updates, Data Transfer and WhatsApp Moves",
  related: ["/phones/iphone-buying-guide-kenya", "/phones/phone-brands-compared-kenya", "/phones/smartphone-buying-guide-kenya"],
  write(x) {
    if (!enough(x)) return null;
    return {
      intro: "Android (Samsung, Pixel, Tecno, Xiaomi and others) offers more choice of phones and prices and more customisation. iOS (iPhone only) offers a consistent experience, long updates on every model, and tight integration with Apple devices. For security, what matters most is how many years of updates your exact phone gets: up to seven years on Pixel 8 and newer and recent Galaxy S and Z models, typically six or more for iPhones, and less on many budget phones. Below: Android vs iOS, update policies by brand, stock vs customised Android, updating safely, moving data and WhatsApp to a new phone, and what to do before a reset.",
      description: "Android vs iOS, how long phones get updates by brand, stock vs customised Android, One UI vs HyperOS, updating safely, moving data and WhatsApp, and resetting safely.",
      sections: [
        { heading: "Android vs iOS", body: x.tableMd(["", "Android", "iOS"], [["Phones", "Many brands, every price", "iPhone only, mid to high price"], ["Updates", "Depends on brand and model", "Same day for all supported iPhones"], ["Customisation", "High (launchers, defaults, file access)", "More limited"], ["Apps", "Google Play (and others)", "App Store"], ["Ecosystem", "Works with Windows and Chromebooks", "Mac, iPad, Apple Watch, AirPods"]]) + "\n\nBoth run WhatsApp, M-Pesa, banking apps and Microsoft 365. The \"best Android version\" is simply the latest one your phone supports, with current security patches." },
        { heading: "How long do phones get updates?", body: x.tableMd(["Brand / line", "Stated support (from the model's launch)"], [["Google Pixel 8 and newer", "7 years of Android and security updates"], ["Samsung Galaxy S24/S25 and newer, recent Z Fold/Flip", "Up to 7 years of OS and security updates"], ["Samsung Galaxy A (recent models)", "Varies by model (some get 6 years); check Samsung's site"], ["Apple iPhone", "No fixed promise; typically six or more years of iOS"], ["OnePlus, Xiaomi, Honor, Nothing, Tecno, Infinix", "Varies by model and region; check the maker's policy for the exact model"]]) + "\n\nPolicies count from the model's launch, not your purchase date, and can differ by market. Before buying an older model, check how many years it has left." },
        { heading: "Stock vs customised Android; One UI vs HyperOS", body: "**Stock Android** (Pixel, and close to it on Motorola and Nothing) has Google's design with few extra apps. **Customised Android** adds the maker's own interface and features: Samsung **One UI** (polished, feature-rich, Samsung DeX, Good Lock, long updates), Xiaomi **HyperOS** (highly customisable, many features, some pre-installed apps and recommendations in some regions), Tecno HiOS, Infinix XOS. None is universally better: One UI is often praised for polish and update length, HyperOS for features and customisation." },
        { heading: "Updating your phone safely", body: "1. Back up first (Google One backup or iCloud).\n2. Charge to 50% or more, or keep it plugged in.\n3. Use Wi-Fi: updates can be several GB.\n4. Install only official updates from Settings (Android: Settings → System/Software update; iPhone: Settings → General → Software Update).\n5. Never install firmware from unknown websites or \"update apps\"." },
        { heading: "Moving data to a new phone", body: "- **Android to Android:** sign in with the same Google account and choose \"Copy apps & data\" during setup (cable or wireless); Samsung phones can use **Smart Switch**.\n- **Android to iPhone:** Apple's **Move to iOS** app during iPhone setup moves contacts, messages, photos and WhatsApp.\n- **iPhone to Android:** during Android setup, use the cable transfer (Pixel and Samsung Smart Switch support iPhone), after turning off iMessage.\n- Photos: Google Photos or iCloud also keep a copy." },
        { heading: "Moving WhatsApp chats to a new phone", body: "- **Same type of phone (Android to Android or iPhone to iPhone):** WhatsApp → Settings → Chats → **Transfer chats**, then scan the QR code from the new phone; or back up (Google Drive on Android, iCloud on iPhone) and restore when you set up WhatsApp with the **same phone number**.\n- **Android to iPhone:** use Move to iOS during iPhone setup.\n- **iPhone to Android:** transfer during Android setup with the cable method on supported phones.\n\nKeep the same number active to receive the verification SMS, and check backups finished before wiping the old phone." },
        { heading: "Before resetting a smartphone", body: "1. Back up photos, contacts, WhatsApp and files; check the backup.\n2. Move **authenticator apps** (Google Authenticator, Microsoft Authenticator) to the new phone or save recovery codes: resetting loses them.\n3. Note banking and M-Pesa app logins; you'll re-register on the new phone.\n4. If selling: remove your **Google account** (Settings → Accounts) to avoid Factory Reset Protection locking the next owner, sign out of Samsung account, or turn off **Find My** and sign out of your Apple Account on an iPhone.\n5. Remove the SIM and memory card, then reset (Settings → System → Reset, or iPhone: Settings → General → Transfer or Reset iPhone)." },
      ],
      faq: [
        { question: "What is the difference between Android and iOS?", answer: "Android runs on many brands at every price with more customisation; iOS runs only on iPhones with consistent, long updates." },
        { question: "Which phone brands offer the longest Android updates?", answer: "Google Pixel 8 and newer and recent Samsung Galaxy S and Z models, with up to seven years from launch." },
        { question: "How long should a smartphone receive software updates?", answer: "Look for at least four to five years left on the model you buy; flagships now get up to seven." },
        { question: "How do I move WhatsApp chats to a new phone?", answer: "Use WhatsApp's Transfer chats (same type of phone) or backup and restore with the same number; Move to iOS for Android to iPhone." },
        { question: "What should I do before resetting my smartphone?", answer: "Back up, move authenticator apps, note app logins, remove your Google/Apple account if selling, and remove the SIM." },
        { question: "Is Samsung One UI better than Xiaomi HyperOS?", answer: "One UI is often praised for polish and longer updates; HyperOS for features and customisation. It depends on preference." },
      ],
    };
  },
});

PHONE_ARTICLES.push({
  slug: "phone-connectivity",
  money: ["/phones/smartphone-price-kenya", "Phones in stock, live prices"],
  path: "/phones/5g-esim-and-phone-connectivity-kenya",
  kw: "5G phones in Kenya",
  secondary: ["4g vs 5g", "is 5g worth it kenya", "5g phones compatible with kenyan networks", "esim kenya", "dual sim vs esim", "connect two bluetooth devices phone", "nfc phone", "contactless payment phone kenya", "wifi 6 phone", "improve phone signal"],
  h1: "5G, eSIM, NFC and connectivity on phones in Kenya",
  title: "5G Phones in Kenya: eSIM, Dual SIM, NFC and Signal Tips",
  related: ["/phones/iphone-buying-guide-kenya", "/phones/smartphone-buying-guide-kenya", "/phones/smartphone-specs-explained"],
  write(x) {
    if (!enough(x)) return null;
    return {
      intro: "5G is faster than 4G with lower delay, and both Safaricom and Airtel run 5G in parts of Kenya's towns. A 5G phone only uses it where there's coverage, where your plan and SIM support it, and where the phone supports the bands your network uses. That last point matters most for imported phones. Below: 4G vs 5G, whether 5G is worth it, network compatibility, eSIM and dual SIM, Bluetooth, NFC and contactless payments, Wi-Fi 6 and improving reception. Coverage and services change, so confirm with your network.",
      description: "5G phones in Kenya: 4G vs 5G, network band compatibility, eSIM and dual SIM, Bluetooth multipoint, NFC and contactless payments, Wi-Fi 6 and better signal.",
      sections: [
        { heading: "4G vs 5G, and is 5G worth it in Kenya?", body: "4G handles video calls, streaming and M-Pesa well. 5G adds higher speeds and lower latency where coverage exists, mainly in major towns. Most mid-range and flagship phones now include 5G, so it's worth having if you're buying a phone to keep for several years, but it isn't a reason to pay much more on a budget phone, especially if you live or work outside 5G coverage. Check your network's coverage map for the places you use your phone." },
        { heading: "Which 5G phones work on Kenyan networks?", body: "A phone needs to support the **5G bands your network uses**, have the feature enabled in its software for your network, and be on a 5G-capable SIM and plan. Phones sold for other markets (for example US or some Asian variants) may lack bands or have 5G disabled outside their home market. Before buying an imported 5G phone, check the exact model number's band list (on the maker's site or GSMArena) against your network's requirements, or ask Safaricom or Airtel. 4G works on almost all modern phones." },
        { heading: "eSIM and dual SIM", body: "An **eSIM** is a digital SIM built into the phone: you get it from your network by scanning a QR code or through an app, with no plastic card. Safaricom offers eSIM; ask your network if you use another. **Dual SIM** phones run two numbers at once, using two physical SIMs, a physical SIM plus an eSIM, or two eSIMs. Some iPhones (including several iPhone 17 models) are **eSIM-only**: no SIM tray, so you need an eSIM from your network for each number. Our iPhone listings say whether a model takes a physical SIM." },
        { heading: "Two Bluetooth devices at once", body: "Most phones can connect to several Bluetooth devices at the same time (earbuds plus a watch or car). Playing audio to **two headphones at once** depends on the phone: Samsung's Dual Audio supports it, newer phones with Bluetooth LE Audio can use Auracast broadcast, and iPhones can share audio to two AirPods or compatible Beats. **Multipoint** is a headphone feature that lets earbuds connect to a phone and a laptop together." },
        { heading: "NFC and contactless payments", body: "NFC (near-field communication) is a short-range radio used for tap-to-pay, pairing accessories by tapping, reading NFC cards and tags, and some access and transit cards. Phone payments in Kenya are mostly M-Pesa and bank apps, which don't need NFC. Tap-to-pay with a phone (Google Wallet, Apple Pay or a bank's own app) depends on whether **your bank and card** are supported in Kenya. Check with your bank before buying a phone for this; don't assume it works." },
        { heading: "Wi-Fi 6 on phones", body: "Wi-Fi 6 (802.11ax) makes phones faster and more stable on busy networks and saves some battery, but only with a Wi-Fi 6 router. Most mid-range and flagship phones support Wi-Fi 6, and newer flagships support Wi-Fi 6E or 7." },
        { heading: "Improving mobile reception", body: "1. Update the phone and restart it; toggle airplane mode.\n2. Clean and reseat the SIM, or ask your network for a replacement SIM if it's old.\n3. Set the preferred network to 4G/5G (or 4G only if 5G keeps dropping).\n4. Use Wi-Fi calling where your network and phone support it.\n5. Indoors, move nearer a window; thick walls and basements block signal.\n6. Avoid unapproved signal boosters: they can interfere with networks and must be type-approved by the Communications Authority." },
      ],
      faq: [
        { question: "What is the difference between 4G and 5G smartphones?", answer: "5G phones can use faster, lower-latency 5G networks where available; 4G phones use 4G only." },
        { question: "Is it worth buying a 5G phone in Kenya?", answer: "Yes if you're keeping it for years and live or work in 5G coverage; not worth paying much extra on a budget phone." },
        { question: "What is eSIM and which smartphones support it?", answer: "A built-in digital SIM from your network; most recent iPhones, Pixels and Galaxy S/Z models support it, and some iPhones are eSIM-only." },
        { question: "What is the difference between dual SIM and eSIM?", answer: "Dual SIM means two numbers at once; eSIM is a digital SIM. A dual-SIM phone can use two physical SIMs, one of each, or two eSIMs." },
        { question: "What is NFC in smartphones?", answer: "A short-range radio for tap-to-pay, tapping to pair accessories and reading NFC cards and tags." },
        { question: "Can I use my phone to make contactless payments in Kenya?", answer: "Only if your bank and card support a wallet such as Google Wallet or Apple Pay, or the bank's own app; check with your bank." },
      ],
    };
  },
});

PHONE_ARTICLES.push({
  slug: "used-phones",
  money: ["/phones/smartphone-price-kenya", "Phones in stock with warranty shown per listing"],
  path: "/phones/used-and-refurbished-phones-kenya",
  kw: "refurbished phones Kenya",
  secondary: ["is refurbished phone safe", "refurbished vs second hand phone", "check if phone has been repaired", "check if phone screen replaced", "used samsung checks", "phone battery replacement signs", "why does my phone overheat", "phone charging port not working", "repair broken phone screen worth it", "protect phone from water damage"],
  h1: "Buying a refurbished or used phone in Kenya: checks, repairs, batteries and water damage",
  title: "Refurbished Phones Kenya: Checks Before Buying Used",
  related: ["/phones/iphone-buying-guide-kenya", "/phones/phone-battery-and-charging-guide", "/phones/smartphone-buying-guide-kenya"],
  write(x) {
    if (!enough(x)) return null;
    return {
      intro: "A refurbished phone can be a safe buy if the seller states what was tested and replaced, its battery health, and the warranty, and if you check it yourself before paying. A second-hand phone sold as-is by a previous owner carries more risk. Below: refurbished vs second-hand, how to tell whether a phone was repaired or had its screen replaced, checks for used Samsung phones and iPhones, battery replacement signs, overheating, charging-port faults, broken screens, and water resistance. ECB Technologies sells phones; we don't currently advertise phone repairs, so for repairs use the brand's authorised service centre.",
      description: "Refurbished and used phones in Kenya: refurbished vs second-hand, spotting repairs and replaced screens, used Samsung and iPhone checks, batteries, overheating and water damage.",
      sections: [
        { heading: "Refurbished vs second-hand", body: "**Refurbished:** inspected, repaired where needed (often battery, screen or housing), cleaned, reset and sold by a business, ideally with a warranty and a statement of what was replaced. **Second-hand (used):** sold as-is, usually by the previous owner, with no testing or warranty. **Ex-UK / ex-US** describes where the phone came from, not its condition. Ask for the condition grade, battery health and warranty in writing." },
        { heading: "Has the phone been repaired? Has the screen been replaced?", body: "- **iPhone:** Settings → General → About → **Parts and Service History** shows replaced batteries, displays and cameras and whether they are genuine Apple parts.\n- **Signs of a replaced screen:** colours or brightness different from normal, an LCD instead of AMOLED (greyish blacks, no always-on display), a thicker border, gaps or glue at the edges, touch or fingerprint-sensor problems, True Tone missing on iPhone.\n- **Other signs:** scratched or mismatched screws, a housing that doesn't sit flush, missing water-seal adhesive, non-working Face ID.\n\nNo inspection proves a phone was never repaired; treat these as clues and ask the seller directly." },
        { heading: "Checking a used Samsung phone", body: "1. IMEI (*#06#) matches the box and isn't blacklisted.\n2. Many Samsung phones open a hardware test menu with **\\*#0\\*#** (screen colours, touch, sensors, speakers, vibration); the Samsung Members app runs diagnostics including battery status.\n3. Look for **screen burn-in** on a white or grey background.\n4. Test the S Pen (Ultra models), cameras, fingerprint sensor, charging and wireless charging.\n5. The phone must be removed from the previous owner's **Google and Samsung accounts**; otherwise Factory Reset Protection locks it after a reset.\n6. Check how many years of updates the model has left." },
        { heading: "When does a phone battery need replacing?", body: "When battery health is below about 80%, the phone shuts down at 20–30%, it no longer lasts a day with normal use, it gets hot while charging, or the back or screen is lifting (a **swollen battery**: stop using and charging it and get it replaced promptly)." },
        { heading: "Why does my phone overheat?", body: "Common causes: heavy gaming, video recording or navigation for long periods; charging while using it; direct sun or a hot car; weak signal; a thick case; a faulty or ageing battery; or a misbehaving app (check Settings → Battery). Let it cool, remove the case, close heavy apps and update the software. Frequent overheating at light use needs a technician's check." },
        { heading: "Charging port not working", body: "Usually dust and lint packed in the port (clean gently with a wooden or plastic toothpick, phone off), a damaged cable or charger (try another), moisture (the phone may block charging until it's dry), or a worn or corroded port that needs replacing at a service centre." },
        { heading: "Is it worth repairing a broken screen?", body: "Usually yes on a phone less than three or four years old with good battery health and updates left; less so if the screen costs close to the phone's resale value. Flagship AMOLED screens are expensive; genuine parts from an authorised service centre keep features like fingerprint sensors, colour accuracy and water sealing working. Get a written quote first." },
        { heading: "Water resistance and water damage", body: "IP67 and IP68 ratings mean a phone resisted water under the maker's lab conditions; resistance **declines over time** with wear and drops, and often after repairs if seals aren't replaced. Most warranties don't cover liquid damage. If your phone gets wet: switch it off, don't charge it, dry the outside, let it air-dry with the SIM tray removed (Apple advises against using rice), and have it checked if it misbehaves. Use a case, and keep phones away from pools, the sea and the shower even if they're rated." },
      ],
      faq: [
        { question: "Is buying a refurbished smartphone in Kenya safe?", answer: "Yes if the seller states what was tested and replaced, the battery health and the warranty, and you check it before paying." },
        { question: "What is the difference between refurbished and second-hand phones?", answer: "Refurbished phones are inspected, repaired and reset by a business, ideally with warranty; second-hand phones are sold as-is." },
        { question: "How can I tell if a smartphone screen has been replaced?", answer: "Different colours or brightness, LCD instead of AMOLED, thicker borders, gaps or glue at the edges, and touch or fingerprint problems; on iPhone, check Parts and Service History." },
        { question: "How do I know if a smartphone battery needs replacement?", answer: "Battery health below about 80%, shutdowns at 20–30%, poor daily battery life, heat while charging, or a swollen battery." },
        { question: "How do I protect my smartphone from water damage?", answer: "Use a case, keep it away from water even if rated IP67/IP68, and if it gets wet, power off, don't charge it and let it dry." },
      ],
    };
  },
});

PHONE_ARTICLES.push({
  slug: "business-phones",
  money: ["/phones/smartphone-price-kenya", "Business-ready phones in stock, live prices"],
  path: "/phones/business-smartphones-kenya",
  kw: "best phone for business in Kenya",
  secondary: ["phone for mobile banking apps", "phone for content creators", "phone for social media management", "phone for video editing", "phone for online meetings", "phone for delivery drivers", "company phones for employees", "buy phones in bulk kenya"],
  h1: "Smartphones for business owners, creators, field staff and company fleets in Kenya",
  title: "Best Phone for Business in Kenya: Owners, Teams, Creators",
  related: ["/phones/smartphone-buying-guide-kenya", "/phones/phone-camera-guide-kenya", "/phones/android-vs-iphone-updates-and-data-transfer"],
  write(x) {
    if (!enough(x)) return null;
    const ph = phones(x);
    const mics = (x.P || []).filter((p) => /lark|wireless-mic|microphone/.test(p.slug)).sort((a, b) => a.price - b.price);
    const longUpdates = ph.filter((r) => /pixel-(8|9|10|11)|pixel-9a|pixel-10a|s2[56]|fold|iphone/.test(r.slug));
    return {
      intro: "The best phone for a Kenyan business owner is reliable rather than flashy. Look for a battery that lasts a full day, dual SIM (or SIM plus eSIM), 128–256 GB storage, and several years of security updates left for M-Pesa, banking and WhatsApp Business. A clean, well-supported model from Samsung, Google or Apple fits that brief. Below: phones for business owners, banking apps, content creators and social media managers, video editing, online meetings, delivery and field staff, and buying phones for employees. For bulk orders, ask us for a quote.",
      description: "Phones for business in Kenya: business owners, mobile banking, content creators, social media, video editing, online meetings, field staff and buying company phones.",
      sections: [
        { heading: "Business owners", body: "Priorities: a full day's battery, dual SIM (personal and business lines), 8 GB RAM, 256 GB storage, at least four years of updates left, a good camera for product photos, and a trusted unlock (fingerprint or face). Keep WhatsApp Business, M-Pesa (and M-Pesa for Business tools), email and banking apps updated." },
        { heading: "Phones for mobile banking apps", body: "Banking and M-Pesa apps require a supported, up-to-date Android or iOS version and may refuse to run on rooted or modified phones. Any recent phone with current security updates runs them; the risk is an old phone that no longer gets updates. Use a screen lock, keep apps updated from Google Play or the App Store, and turn on Google Play Protect." },
        { heading: "Content creators and social media managers", body: `Look for strong video (4K60 with stabilisation on main and front cameras), an ultra-wide lens, 256 GB+ storage, 8–12 GB RAM for editing apps (CapCut, VN, LumaFusion), a bright screen and fast charging. Managing several accounts needs mainly battery, storage and a reliable connection. Clear audio matters as much as video: a wireless clip-on microphone makes a big difference.${mics.length ? `\n\nWireless microphones in stock:\n\n${mics.slice(0, 3).map((r) => `- ${x.link(r.short, `${x.SITE}/item/${r.slug}`)}: ${x.ksh(r.price)}`).join("\n")}` : ""}\n\nCamera details: ${L(x, "/phones/phone-camera-guide-kenya", "phone camera guide")}.` },
        { heading: "Online meetings and remote work", body: "A front camera with autofocus, good microphones, Wi-Fi 6, a battery that survives back-to-back calls, and enough RAM to run Teams or Zoom with other apps. A headset with a microphone improves calls more than any phone upgrade. For long workdays, use a laptop: see our laptop guides." },
        { heading: "Delivery drivers and field workers", body: "Priorities: battery life (5,000 mAh+), accurate GPS, good 4G reception on your network, dual SIM, water and dust resistance (IP68 helps), a tough case and screen protector, and a car charger. Rugged phones exist for harsh sites; we don't currently stock them. Standardise on one model so cases, chargers and mounts are interchangeable." },
        { heading: "Buying phones for employees", body: "- **Standardise** on one or two models with long update support.\n- **Management:** Android Enterprise (with Samsung Knox on Galaxy phones) or Apple Business Manager with a mobile device management (MDM) tool lets a company set up phones, separate work and personal data, enforce screen locks and wipe lost phones. These need your IT team or provider to set up.\n- **Security policy:** screen locks, updates, approved apps, reporting lost phones, returning phones when staff leave.\n- **Costs:** phone price, cases and chargers, airtime and data plans, repairs and replacements over two to four years.\n- **Records:** keep IMEIs, users and purchase dates in an asset register." },
        { heading: "Phones with long update support in stock", body: `${list(x, longUpdates, 8)}\n\nBulk orders: ask on WhatsApp (${x.PHONE}) or visit the shop on Moi Avenue, Nairobi CBD with the models and quantities you need. Laptops for the same team: ${L(x, "/learn/business-laptop-procurement-kenya", "business laptop procurement")}.` },
      ],
      faq: [
        { question: "Which smartphone is best for business owners in Kenya?", answer: "A reliable model with all-day battery, dual SIM, 256 GB storage and several years of updates left, such as recent Samsung Galaxy, Google Pixel or iPhone models." },
        { question: "What is the best phone for running mobile banking applications?", answer: "Any recent phone with a supported, up-to-date Android or iOS version and current security updates; avoid old or rooted phones." },
        { question: "Which smartphone is best for content creators?", answer: "One with strong stabilised 4K video, an ultra-wide lens, 256 GB+ storage and 8–12 GB RAM, plus a wireless microphone." },
        { question: "Which smartphone is best for delivery drivers and field workers?", answer: "Long battery life, accurate GPS, good reception, dual SIM, water resistance and a tough case." },
        { question: "What should a company consider when buying phones for employees?", answer: "Standard models with long updates, device management, a security policy, total cost including data plans, and an asset register." },
        { question: "Where can businesses in Kenya buy smartphones in bulk?", answer: `From suppliers who can provide the same model in quantity with receipts listing IMEIs and clear warranty terms; ask ECB Technologies for a quote on WhatsApp (${x.PHONE}).` },
      ],
    };
  },
});

// ---- Mobile expansion 2.0 (questions 101-200) ----

PHONE_ARTICLES.push({
  slug: "phone-series",
  money: ["/phones/smartphone-price-kenya", "Phones in stock, live prices"],
  path: "/phones/phone-series-explained-kenya",
  kw: "Samsung Galaxy A series explained",
  secondary: ["best samsung a series kenya", "is samsung s series worth it", "galaxy a15 vs a25 vs a35", "samsung best battery life", "tecno camon vs spark", "is tecno spark good", "infinix hot vs note vs zero", "best infinix note", "which redmi note to buy", "is pixel 7 worth it 2026"],
  h1: "Phone series explained: Samsung Galaxy A and S, Tecno Camon and Spark, Infinix Hot, Note and Zero, Redmi Note and Pixel",
  title: "Samsung Galaxy A Series and Other Phone Series Explained",
  related: ["/phones/phone-brands-compared-kenya", "/phones/samsung-price-kenya", "/phones/smartphone-buying-guide-kenya"],
  write(x) {
    if (!enough(x)) return null;
    const ph = phones(x);
    const sams = ph.filter((r) => /samsung|^s2\d-/.test(r.slug));
    return {
      intro: "Phone makers use series names to signal price and purpose. Once you can read them, you can compare models quickly. In short: Samsung's **Galaxy A** is budget to mid-range and the **Galaxy S** is the flagship. Tecno's **Spark** is entry-level, **Camon** is camera-focused mid-range, **Pova** is battery- and gaming-focused, and **Phantom** is the flagship. Infinix's **Hot** is budget, **Note** is mid-range with fast charging and **Zero** is premium. Xiaomi's **Redmi Note** comes as standard, Pro and Pro+. Below: what each series offers, which to choose, and whether an older Pixel 7 is still worth it. We currently stock Samsung Galaxy S and Z models and Pixels; Galaxy A, Tecno, Infinix and Redmi phones are covered for guidance only.",
      description: "Phone series explained for Kenya: Galaxy A vs S, A15/A25/A35-style numbering, Tecno Spark, Camon and Pova, Infinix Hot, Note and Zero, Redmi Note tiers and Pixel 7 in 2026.",
      sections: [
        { heading: "Samsung Galaxy A: how the numbers work", body: "The first digit after \"A\" shows the tier and the second shows the year: **A0x/A1x** are budget, **A2x/A3x** mid-range and **A5x** upper mid-range, and the last digit rises each year (A15, A25 and A35 were the 2024 models; A16, A26, A36 and A56 followed in 2025). Moving up a tier usually brings a faster processor, a better screen and camera, and on A3x/A5x models water resistance and longer update support.\n\n**A15 vs A25 vs A35 (2024 generation):** the A15 is the budget model (a 4G version with MediaTek Helio G99 and a 5G version with Dimensity 6100+); the A25 steps up to an Exynos 1280 with OIS on the main camera; the A35 adds an Exynos 1380, a more premium glass build and IP67 water resistance. All three have 5,000 mAh batteries. Newer generations replace them, so compare the current models and check how many years of updates each has left." },
        { heading: "Which Galaxy A should you buy, and is the S series worth the extra?", body: `Best value in the A series is usually the **A3x or A5x** of the current year: good AMOLED screens, decent cameras, IP67 and long update support. The **S series** is worth the extra if you want the best cameras (zoom on Ultra models), faster processors, wireless charging and up to seven years of updates; an **S FE** or last year's S model is often the sweet spot. For the longest battery life, look at reviewed battery tests: Galaxy M models with 6,000 mAh batteries and the S Ultra models usually do well.${sams.length ? `\n\nSamsung phones we stock:\n\n${list(x, sams, 6)}` : ""}` },
        { heading: "Tecno Spark, Camon, Pova and Phantom", body: x.tableMd(["Series", "Aimed at", "Typical strengths"], [["Spark", "Entry-level, first smartphones", "Big screens and batteries, low price"], ["Camon", "Camera-focused mid-range", "Better cameras and screens, slimmer designs"], ["Pova", "Battery and gaming", "Very large batteries, gaming-tuned chips"], ["Phantom", "Flagship and foldables", "Premium design, best cameras"]]) + "\n\n**Is a Tecno Spark fine for everyday use?** Yes for calls, WhatsApp, M-Pesa, social media and video; heavier games and multitasking are slower than on mid-range phones, and update support is shorter. For photography, the newest **Camon** in your budget is the Tecno to look at; compare sample photos in reviews." },
        { heading: "Infinix Hot, Note and Zero", body: x.tableMd(["Series", "Aimed at", "Typical strengths"], [["Smart / Hot", "Budget", "Large batteries, high refresh-rate screens for the price"], ["Note", "Mid-range", "Fast charging, larger AMOLED screens, good value"], ["Zero", "Premium", "Best Infinix cameras and design"], ["GT", "Gaming", "Gaming-focused processors and cooling"]]) + "\n\nBest value is usually the **current Infinix Note** (or Note Pro) for most people; the Zero if you want the best camera Infinix makes. Tecno and Infinix share after-sales service through Carlcare." },
        { heading: "Which Redmi Note should you buy?", body: "Each Redmi Note generation usually has a standard Note (4G and 5G versions), a **Pro** and a **Pro+**. The standard model covers everyday use; the **Pro** typically adds a better camera and screen; the **Pro+** adds the fastest charging and the strongest build. For most buyers the Pro is the best balance. Buy the current generation, and check update support and where it can be serviced in Kenya." },
        { heading: "Is the Google Pixel 7 still worth buying in 2026?", body: `Only cheaply and with a healthy battery: Google lists the Pixel 7 series as supported until **October 2027**, so it has under a year of updates left. A Pixel 8 or newer gets seven years of updates from launch and is the better buy; the Pixel 9a and 10a are the value picks. See ${L(x, "/phones/google-pixel-price-kenya", "Google Pixel prices")}.` },
      ],
      faq: [
        { question: "Which Samsung Galaxy A series phone is best to buy in Kenya?", answer: "Usually the current year's A3x or A5x model: good screen and camera, water resistance and long updates." },
        { question: "Is the Samsung Galaxy S series worth the extra money?", answer: "Yes if you want the best cameras, speed and up to seven years of updates; an S FE or last year's S model is often the best value." },
        { question: "What is the difference between Samsung Galaxy A15, A25 and A35?", answer: "They are 2024 budget, mid and upper-mid models: the A25 adds a faster chip and OIS, the A35 adds a faster chip, glass build and IP67." },
        { question: "Is Tecno Spark suitable for everyday use?", answer: "Yes for calls, WhatsApp, M-Pesa and social media; heavier games and multitasking are slower and updates shorter." },
        { question: "What is the difference between Infinix Hot, Note and Zero series?", answer: "Hot is budget, Note is mid-range with fast charging, Zero is the premium camera-focused line." },
        { question: "Is Google Pixel 7 still worth buying in 2026?", answer: "Only cheaply: it's supported until October 2027. A Pixel 8 or newer gets seven years of updates from launch." },
      ],
    };
  },
});

PHONE_ARTICLES.push({
  slug: "phone-processors",
  money: ["/phones/smartphone-price-kenya", "Phones in stock, live prices"],
  path: "/phones/smartphone-processors-compared",
  kw: "Snapdragon 7 vs Snapdragon 8",
  secondary: ["best phone processor for gaming", "is helio g99 good", "dimensity vs helio", "compare phone processor performance", "does clock speed matter phone", "phone gpu", "ram for heavy multitasking phone", "does virtual ram help", "phone slow with enough storage"],
  h1: "Smartphone processors compared: Snapdragon 7 vs 8, Helio vs Dimensity, GPUs, clock speeds and virtual RAM",
  title: "Snapdragon 7 vs Snapdragon 8 and Other Phone Chips Explained",
  related: ["/phones/smartphone-specs-explained", "/phones/gaming-phones-kenya", "/phones/phone-problems-and-fixes"],
  write(x) {
    if (!enough(x)) return null;
    return {
      intro: "Snapdragon 8-series chips are Qualcomm's flagships: the fastest processors and graphics, the best camera processing and modems. Snapdragon 7-series chips are upper mid-range, quick for everyday use and most games, but slower at heavy gaming and video. Model numbers matter more than the family name: a Snapdragon 7+ Gen 3 is much faster than a 7s Gen 2. MediaTek's **Dimensity** chips are its 5G line (from budget 6000-series to flagship 9000-series); **Helio** chips are its 4G line. Below: how to compare chips, what GPU and clock speed mean, how much RAM heavy multitaskers need, why virtual RAM is no substitute for real RAM, and why phones slow down.",
      description: "Phone processors compared: Snapdragon 7 vs 8 series, Helio G99, Dimensity vs Helio, comparing benchmarks, clock speed, GPU, RAM for multitasking and virtual RAM.",
      sections: [
        { heading: "Snapdragon 7 vs Snapdragon 8 series", body: x.tableMd(["", "Snapdragon 7-series (e.g. 7 Gen 3, 7s Gen 3, 7+ Gen 3)", "Snapdragon 8-series (e.g. 8 Gen 3, 8 Elite and newer)"], [["Tier", "Upper mid-range", "Flagship"], ["Everyday speed", "Smooth", "Fastest"], ["Heavy games", "Good at medium settings", "Best, at high settings"], ["Camera and video processing", "Good", "Best (more advanced image processors)"], ["Found in", "Mid-range phones", "Flagships and some gaming phones"]]) + "\n\nNot all chips in a family perform alike: the \"+\" models sit near older flagships, the \"s\" models are lighter versions, and each generation (Gen 2, Gen 3, Elite) is faster than the last. Qualcomm also sells **8s** chips, a step below full 8-series flagships. Check the exact chip name in the phone's specifications." },
        { heading: "Helio vs Dimensity, and is the Helio G99 good?", body: "**Helio** chips are MediaTek's 4G processors (G-series for budget phones and gaming-tuned models); **Dimensity** chips add 5G and range from budget (Dimensity 6000-series) through mid-range (7000/8000) to flagship (9000-series). The **Helio G99** is a 6 nm 4G chip with two fast and six efficient cores: good for everyday use, social media, video and light-to-moderate gaming at lower settings, and efficient on battery. It has no 5G and isn't built for heavy games at high settings." },
        { heading: "How to compare phone processors", body: "1. Find the **exact chip** for the exact model and variant (some phones ship with different chips in different regions).\n2. Compare **reviews and benchmarks from the same tool and version**: Geekbench (CPU), 3DMark Wild Life (graphics) and its stress test (sustained performance), and AnTuTu as a rough overall guide.\n3. Look at **sustained** results, not just peak: phones with poor cooling slow down after a few minutes.\n4. Consider efficiency (battery life tests) as well as speed.\n\nWe don't publish our own benchmark scores; use reputable reviews of the exact phone." },
        { heading: "Does a higher clock speed mean a faster phone?", body: "Not on its own. A newer CPU design does more work per clock, so a 3.0 GHz chip of a new generation can beat an older 3.2 GHz chip. Performance also depends on how many fast cores there are, the GPU, memory speed, cache and cooling. Use clock speed only to compare chips of the same design." },
        { heading: "What is GPU performance in a phone?", body: "The GPU (graphics processor) draws games, animations and video effects: Qualcomm's is called **Adreno**, MediaTek uses **Mali** or **Immortalis**, and Apple designs its own. A strong GPU means higher game settings and frame rates, smoother high-refresh-rate screens and faster video editing. For gaming, the GPU and sustained cooling matter more than CPU clock speed." },
        { heading: "How much RAM for heavy multitasking? Does virtual RAM help?", body: "For heavy multitasking (many apps, games, editing apps, many browser tabs) look for **8–12 GB** of real RAM on Android; 16 GB helps with on-device AI and heavy creators. **Virtual RAM** (\"extended RAM\", \"RAM Plus\") uses part of the storage as overflow memory: it can keep a few more apps paused in the background, but storage is far slower than RAM, so it doesn't make the phone faster and can't replace physical RAM. Many reviewers suggest leaving it at the default." },
        { heading: "Why does my phone get slow even with enough storage?", body: `- Too many apps running or syncing in the background.\n- Outdated software or apps (update them).\n- **Heat:** a hot phone throttles its processor.\n- **Battery wear:** some phones reduce peak performance on worn batteries (iPhones show this under Battery Health).\n- Storage that is nearly full (keep at least 10–15% free) or slow eMMC storage on budget phones.\n- Malware or aggressive \"cleaner\" apps.\n\nSteps: restart, update, remove unused apps, clear large caches, check battery health. More: ${L(x, "/phones/phone-problems-and-fixes", "phone problems and fixes")}.` },
      ],
      faq: [
        { question: "What is the difference between Snapdragon 7 and Snapdragon 8 series?", answer: "8-series are flagship chips (fastest CPU, GPU, camera processing); 7-series are upper mid-range. Exact models within each family differ a lot." },
        { question: "Is MediaTek Helio G99 good for everyday smartphone use?", answer: "Yes: it handles everyday apps, video and light gaming efficiently, but it's 4G only and not for heavy games at high settings." },
        { question: "What is the difference between Dimensity and Helio processors?", answer: "Dimensity chips are MediaTek's 5G line from budget to flagship; Helio chips are its 4G line." },
        { question: "Does a higher processor clock speed mean a faster phone?", answer: "No, not on its own: newer designs do more per clock, and cores, GPU and cooling matter too." },
        { question: "Does virtual RAM improve smartphone performance?", answer: "Not really: it uses slower storage as overflow and can keep a few more apps paused, but it isn't a substitute for real RAM." },
        { question: "How much RAM does a smartphone need for heavy multitasking?", answer: "8–12 GB of real RAM on Android; 16 GB for heavy creators and on-device AI." },
      ],
    };
  },
});

PHONE_ARTICLES.push({
  slug: "gaming-phones",
  money: ["/phones/smartphone-price-kenya", "Flagship phones in stock, live prices"],
  path: "/phones/gaming-phones-kenya",
  kw: "best gaming phone in Kenya",
  secondary: ["best gaming phone under 20000", "best phone for pubg mobile", "phone for call of duty mobile", "ram for mobile gaming", "is 120hz important for gaming", "60hz vs 90hz vs 120hz", "phone overheats when gaming", "phones with best cooling", "gaming phone vs flagship"],
  h1: "Gaming phones in Kenya: processors, RAM, refresh rates, cooling, PUBG Mobile and Call of Duty Mobile",
  title: "Best Gaming Phone in Kenya: Chips, Cooling and Refresh Rates",
  related: ["/phones/smartphone-processors-compared", "/phones/phone-screens-and-durability", "/phones/phone-battery-and-charging-guide"],
  write(x) {
    if (!enough(x)) return null;
    const ph = phones(x);
    const top = ph.filter((r) => /oneplus-15|oneplus-no-warranty-15|s2[56]-ultra|ultra-(256|512)|iphone.*17-pro|xiaomi|x300|fold-8/.test(r.slug));
    return {
      intro: "The best gaming phone is one with a flagship processor and graphics chip, good sustained cooling, a 120 Hz or faster screen, at least 8 GB RAM and a big battery with fast charging. RAM or refresh rate alone don't make a gaming phone. At ECB Technologies the strongest options are current flagships such as the OnePlus 15, Galaxy S Ultra, iPhone 17 Pro and Xiaomi 17 Pro Max. We don't stock phones under about KSh 47,000, but this guide explains what to look for at any budget, including for PUBG Mobile and Call of Duty Mobile.",
      description: "Gaming phones in Kenya: processors and GPUs, RAM, 60 vs 90 vs 120 Hz, cooling and overheating, PUBG Mobile and Call of Duty Mobile, budget picks and gaming vs flagship phones.",
      sections: [
        { heading: "What makes a good gaming phone", body: "1. **Processor and GPU:** a current flagship chip (Snapdragon 8-series, Dimensity 9000-series, Apple A-series Pro) runs games at the highest settings; mid-range chips run them at medium.\n2. **Sustained performance:** how long it keeps that speed before heat slows it.\n3. **Screen:** 120 Hz or higher with a high touch-sampling rate.\n4. **RAM:** 8 GB minimum, 12 GB comfortable.\n5. **Battery and charging:** 5,000 mAh+ and fast charging.\n6. **Storage:** 256 GB, since big games take 5–20 GB each with updates." },
        { heading: "PUBG Mobile and Call of Duty Mobile", body: "Both run on most phones from the last few years, but the graphics and frame-rate options each game offers depend on the phone and are set by the game's developers, who update supported devices over time. For the highest settings and frame rates, a flagship chip and 8–12 GB RAM; for smooth play at medium settings, a recent mid-range chip with 6–8 GB. We don't promise frame rates: they depend on the exact device, game version and settings, so check recent tests of the exact model." },
        { heading: "Gaming on a budget (under KSh 20,000)", body: "At this budget, look for a chip at least at the level of a MediaTek Helio G99 or a Dimensity 6000-series, 6–8 GB of real RAM (ignore \"virtual RAM\" figures), a 90–120 Hz screen and a 5,000 mAh battery. Gaming-focused budget lines include Tecno Pova and Infinix's GT and Hot models; compare reviews of the current models. We don't currently stock phones at this price." },
        { heading: "60 Hz vs 90 Hz vs 120 Hz", body: "The refresh rate is how many times a second the screen redraws: 60 Hz is standard, 90 Hz is noticeably smoother, 120 Hz (and 144 Hz on some gaming phones) is smoothest for scrolling and fast games. A high refresh rate only helps in games that run at those frame rates and on chips that can deliver them; many games cap frame rates per device. It also uses more battery, which adaptive (LTPO) screens reduce. Touch-sampling rate (how often the screen checks for touches) affects responsiveness too." },
        { heading: "Why phones overheat when gaming, and which cool best", body: "Games push the processor and GPU to full power for long periods, and charging while playing adds battery heat. To reduce it: play without a thick case, don't charge while gaming, lower graphics or frame rate, keep the phone out of the sun, and close background apps. Many flagships use **vapour-chamber** cooling, and dedicated gaming phones add larger chambers or even built-in fans. If a phone overheats in light use, have it checked." },
        { heading: "Dedicated gaming phone or a normal flagship?", body: "Gaming phones (such as ASUS ROG and RedMagic models) add shoulder triggers, bigger cooling, very high refresh rates and gaming software, and often sustain performance longer. Normal flagships use the same top chips with better cameras, slimmer designs and usually longer software support. Unless gaming is your main use, a flagship is the better all-rounder." },
        { heading: "Flagship phones in stock for gaming", body: `${list(x, top, 8)}\n\nCompare processors: ${L(x, "/phones/smartphone-processors-compared", "phone processors explained")}. All phones: ${L(x, "/phones/smartphone-price-kenya", "smartphone prices")}.` },
      ],
      faq: [
        { question: "Which smartphone is best for gaming in Kenya?", answer: "A phone with a current flagship chip, good sustained cooling, a 120 Hz screen, 8–12 GB RAM and a 5,000 mAh battery; compare tests of the exact model." },
        { question: "What is the best gaming phone under KSh 20,000?", answer: "Look for a Helio G99 or Dimensity 6000-class chip, 6–8 GB real RAM, a 90–120 Hz screen and 5,000 mAh battery; compare current Tecno Pova and Infinix models." },
        { question: "How much RAM is needed for mobile gaming?", answer: "8 GB minimum for smooth play, 12 GB comfortable for heavy games and multitasking." },
        { question: "Is a 120Hz display important for gaming?", answer: "It makes fast games and scrolling smoother when the game and chip support high frame rates; it isn't enough on its own." },
        { question: "Why does my phone overheat when playing games?", answer: "Games run the chip at full power for long periods; charging while playing and thick cases add heat. Lower settings and play unplugged." },
        { question: "Is a dedicated gaming phone better than a normal flagship?", answer: "For long gaming sessions it can sustain performance better; for most people a flagship is the better all-rounder." },
      ],
    };
  },
});

PHONE_ARTICLES.push({
  slug: "phone-screens",
  money: ["/phones/samsung-price-kenya", "Samsung phones including foldables, live prices"],
  path: "/phones/phone-screens-and-durability",
  kw: "AMOLED vs Super AMOLED",
  secondary: ["oled vs amoled", "curved vs flat screen phone", "what is gorilla glass", "most durable phone screen", "hd+ vs fhd+ vs qhd+", "does resolution affect battery", "best phone display for videos", "are foldable phones worth it kenya", "ip67 vs ip68", "durable phone kenya"],
  h1: "Phone screens and durability: AMOLED vs Super AMOLED, resolution, Gorilla Glass, foldables and IP67 vs IP68",
  title: "AMOLED vs Super AMOLED, Gorilla Glass and IP68 Explained",
  related: ["/phones/smartphone-specs-explained", "/phones/used-and-refurbished-phones-kenya", "/phones/phone-accessories-and-chargers-guide"],
  write(x) {
    if (!enough(x)) return null;
    const folds = phones(x).filter((r) => /fold/.test(r.slug));
    return {
      intro: "OLED is the technology; AMOLED is the type used in phones; **Super AMOLED** is Samsung's name for AMOLED with the touch layer built into the screen, which makes it thinner and clearer outdoors. All three give true blacks and vivid colours compared with LCD. For durability, toughened glass (Corning Gorilla Glass, Apple's Ceramic Shield) and an IP67 or IP68 rating help, but no screen is unbreakable and water resistance isn't permanent. Below: display types and resolutions, curved vs flat, the best screens for video, whether foldables are worth it, and how to choose a durable phone.",
      description: "Phone screens and durability: OLED vs AMOLED vs Super AMOLED, curved vs flat, Gorilla Glass, HD+ vs FHD+ vs QHD+, video screens, foldables in Kenya and IP67 vs IP68.",
      sections: [
        { heading: "OLED, AMOLED and Super AMOLED", body: x.tableMd(["Term", "What it means"], [["OLED", "Each pixel makes its own light: true black, high contrast"], ["AMOLED", "Active-matrix OLED, the kind used in phones"], ["Super AMOLED", "Samsung's AMOLED with the touch layer built in: thinner, less glare"], ["LTPO", "An OLED that can vary its refresh rate (e.g. 1–120 Hz) to save battery"], ["LCD (IPS)", "Backlit panel: cheaper, greyer blacks, no burn-in"]]) + "\n\nOLED screens can show burn-in after years of static images (e.g. navigation bars at full brightness); modern phones reduce the risk." },
        { heading: "Curved or flat screen?", body: "Curved edges look sleek and make swipe gestures feel smooth, but they cause more accidental touches, reflect light at the edges, make screen protectors fit poorly, and cost more to replace. Most makers, including Samsung for its S Ultra, have moved back to flat or nearly flat screens. For most people, flat is the practical choice." },
        { heading: "Gorilla Glass and durable screens", body: "Corning's **Gorilla Glass** (versions such as Victus 2, and Gorilla Armor with an anti-reflective coating on recent Galaxy S Ultras) and Apple's **Ceramic Shield** are toughened glass designed to survive more drops and scratches than ordinary glass. They make cracks less likely, not impossible: a drop on a corner onto concrete can still break any screen, and sand and grit can still scratch. Use a case with raised edges and a screen protector, and check the maker's spec sheet for the exact glass on the exact model." },
        { heading: "HD+ vs Full HD+ vs QHD+", body: x.tableMd(["Name", "Typical resolution", "Found on"], [["HD+", "720 × 1600", "Budget phones"], ["Full HD+ (FHD+)", "1080 × 2400", "Most mid-range and many flagships"], ["QHD+", "1440 × 3120", "Top flagships (e.g. Galaxy S Ultra)"]]) + "\n\nOn a 6–7-inch screen, FHD+ already looks sharp; QHD+ is slightly crisper. Higher resolution uses a bit more battery, which is why many QHD+ phones run at FHD+ by default. Brightness, refresh rate and screen-on time affect battery more than resolution." },
        { heading: "Best phone screens for watching video", body: "Look for an OLED screen with **HDR support** (HDR10, HDR10+ or Dolby Vision), high peak brightness for outdoor viewing, a size of 6.5 inches or more, and good stereo speakers. Streaming apps also need the right DRM certification (Widevine L1 on Android) to play HD; imported or modified phones sometimes lack it, so check before buying." },
        { heading: "Are foldable phones worth buying in Kenya?", body: `A book-style foldable (like the Galaxy Z Fold) opens into a small tablet: great for documents, spreadsheets, multitasking and video. Downsides: high price, a visible crease, heavier weight, and expensive screen repairs. Recent Galaxy Z Folds are rated **IP48** (water resistant, but limited dust protection), so keep them away from sand and grit. Worth it if you'd otherwise carry a phone and a tablet.${folds.length ? `\n\nFoldables in stock:\n\n${list(x, folds, 3)}` : ""}` },
        { heading: "IP67 vs IP68", body: "The first digit is dust protection (6 = dust-tight); the second is water: **7** means the phone survived immersion to 1 metre for 30 minutes in lab tests; **8** means a deeper or longer test set by the maker (for example 1.5 m or more for 30 minutes; check the spec sheet). Ratings are tested with new phones in fresh water. Seals wear with age, drops and repairs, and most warranties exclude liquid damage. Treat the rating as protection against accidents, not permission to swim with the phone." },
        { heading: "Phones for people who need durability", body: `Field workers, riders and site staff should look for IP68, toughened glass, a flat screen, a large battery and a case with raised edges; rugged phones (often tested to military-style drop standards) and Samsung's Galaxy XCover line are built for harsh sites. We don't currently stock rugged phones. See also ${L(x, "/phones/business-smartphones-kenya", "phones for field workers")}.` },
      ],
      faq: [
        { question: "What is the difference between AMOLED, OLED and Super AMOLED?", answer: "OLED is the technology, AMOLED the type used in phones, and Super AMOLED Samsung's AMOLED with a built-in touch layer." },
        { question: "Is a curved smartphone screen better than a flat screen?", answer: "Curved looks sleek but causes accidental touches and costs more to repair; flat is more practical." },
        { question: "What is Gorilla Glass and does it protect a phone?", answer: "Corning's toughened glass, which makes cracks and scratches less likely, not impossible." },
        { question: "What is the difference between IP67 and IP68 water resistance?", answer: "IP67 survived 1 m for 30 minutes in tests; IP68 a deeper or longer test set by the maker. Neither is permanent waterproofing." },
        { question: "Are foldable smartphones worth buying in Kenya?", answer: "Yes if you'd use the tablet-size screen for work or video; they're costly to buy and repair and need care with dust." },
        { question: "Does screen resolution affect smartphone battery life?", answer: "A little; brightness, refresh rate and screen-on time matter more." },
      ],
    };
  },
});

PHONE_ARTICLES.push({
  slug: "phone-security",
  money: ["/phones/smartphone-price-kenya", "Phones with long security updates, live prices"],
  path: "/phones/phone-security-and-stolen-phone-kenya",
  kw: "what to do if your phone is stolen in Kenya",
  secondary: ["fingerprint vs face unlock", "is face unlock secure android", "remotely lock stolen android", "find hub google", "track lost iphone", "protect mpesa on phone", "identify malicious apps", "phone security for business", "erase phone before selling", "can data be recovered after factory reset"],
  h1: "Phone security in Kenya: stolen phones, remote lock and erase, M-Pesa protection, biometrics and safe resets",
  title: "Phone Stolen in Kenya? Lock, Erase and Protect M-Pesa",
  related: ["/phones/android-vs-iphone-updates-and-data-transfer", "/phones/business-smartphones-kenya", "/phones/used-and-refurbished-phones-kenya"],
  write(x) {
    if (!enough(x)) return null;
    return {
      intro: "If your phone is stolen in Kenya, act in this order. **First, block your SIM** by calling your network from another phone, so M-Pesa and SMS codes can't be used. **Then lock the phone remotely** with Google Find Hub (Android), Samsung Find or Apple's Find My. **Change your passwords** for email, banking and social media. **Report it to the police** for an OB number. Below are the steps in detail, followed by protecting M-Pesa, spotting malicious apps, fingerprint vs face unlock, and how to erase a phone safely before selling it. No one from a bank, Safaricom or ECB Technologies will ever ask for your PIN or one-time code.",
      description: "Phone security in Kenya: what to do if your phone is stolen, remote lock and erase (Find Hub, Find My), protecting M-Pesa, malicious apps, biometrics and safe factory resets.",
      sections: [
        { heading: "Your phone was stolen: step by step", body: "1. **Block the SIM:** call your network from another phone (Safaricom customer care: 100 from a Safaricom line, or 0722 000 100; Airtel: 100) and ask them to block the line; they can issue a replacement SIM with your ID.\n2. **Lock and locate:** Android at google.com/android/find (Find Hub), Samsung at samsungfind.samsung.com, iPhone at icloud.com/find (or the Find My app on another Apple device). Mark the phone lost and show a contact number on the lock screen.\n3. **Erase** if you won't get it back (after erasing you can no longer locate it).\n4. **Change passwords** for Google/Apple, email, banking and social media, and sign out of other sessions.\n5. **Report to the police** and get an OB number for insurance; ask your network about blocking the phone's IMEI.\n6. Warn contacts about scam messages sent in your name." },
        { heading: "Remote lock and erase on Android and iPhone", body: "- **Android (Google Find Hub, formerly Find My Device):** works when the phone is signed in to Google with location on; you can ring, lock with a message, or erase. Android also offers **Theft Detection Lock** and **Offline Device Lock** (Settings → Google → All services → Theft protection on supported phones), which lock the screen if the phone is snatched or taken offline.\n- **Samsung Find:** extra options on Galaxy phones, including locating it offline with nearby Galaxy devices.\n- **iPhone (Find My):** turn on Find My iPhone and \"Send Last Location\"; **Stolen Device Protection** (Settings → Face ID & Passcode) requires Face ID for sensitive changes when away from familiar places, so a thief who saw your passcode can't change your Apple Account.\n\nSet these up **now**, before anything happens." },
        { heading: "Protecting your M-Pesa account", body: "- Never share your **M-Pesa PIN** or any one-time code; Safaricom will never ask for them.\n- Use a strong phone lock (PIN plus fingerprint or face), and lock the M-PESA app with its own PIN or biometrics.\n- Be wary of \"wrong number, please send back\" messages and calls: check your M-Pesa statement, not the SMS.\n- Forward suspicious SMS to **333** (Safaricom's fraud reporting).\n- Only install the official M-PESA and bank apps from Google Play or the App Store.\n- If your phone or SIM is lost, block the line immediately so the SIM can't be used for M-Pesa or bank codes." },
        { heading: "Spotting malicious apps", body: "Warning signs: an app asks for **Accessibility**, SMS, device-admin or \"display over other apps\" permissions it doesn't need; new apps you didn't install; pop-up ads everywhere; battery or data use spikes; apps installed from links in SMS or WhatsApp (APK files). Use Google Play only, keep **Google Play Protect** on, review permissions in Settings → Security & privacy, and remove anything suspicious. For loan apps, check that the lender is on the Central Bank of Kenya's list of licensed digital credit providers." },
        { heading: "Fingerprint vs face unlock", body: "Both are secure when the phone treats them as **strong biometrics**. Fingerprint sensors (ultrasonic or optical under the screen, or in the power button) are strong on most phones. Face unlock varies: iPhone **Face ID** uses a 3D depth camera; Google Pixel 8 and newer meet Android's strongest biometric class with the front camera; on many other Android phones, face unlock uses only the camera and is classed as convenience, so it can't approve payments or banking apps and can be fooled more easily. If the phone lets a banking app use face unlock, it's using a strong method. Always set a strong PIN as the backup." },
        { heading: "Security features for business owners", body: `Look for at least four years of security updates left, a fingerprint or strong face unlock, encryption (standard on modern phones), Samsung Knox or Android Enterprise support, or Apple Business Manager for iPhones, and remote lock/wipe. See ${L(x, "/phones/business-smartphones-kenya", "business smartphones")}.` },
        { heading: "Erasing your phone before selling it", body: "1. Back up and transfer your data.\n2. Move authenticator apps and WhatsApp to the new phone.\n3. **Remove accounts:** Google account (Settings → Accounts), Samsung account, or sign out of your Apple Account and turn off Find My. Otherwise Factory Reset Protection or Activation Lock blocks the next owner.\n4. Remove the SIM and memory card.\n5. Factory reset: Android Settings → System → Reset options → Erase all data; iPhone Settings → General → Transfer or Reset iPhone → Erase All Content and Settings." },
        { heading: "Can anyone recover data after a factory reset?", body: "On modern phones (iPhones, and Android phones with encryption, which is standard on Android 10 and later), a factory reset destroys the encryption keys, so the old data becomes unreadable for practical purposes. Very old Android phones without encryption could leave recoverable traces: encrypt them first (if available) and then reset. Data you synced to cloud accounts stays in those accounts until you delete it there." },
      ],
      faq: [
        { question: "What should I do if my smartphone is stolen in Kenya?", answer: "Block the SIM with your network, lock or erase the phone remotely, change your passwords, report to the police for an OB number, and warn contacts." },
        { question: "How can I remotely lock or erase a stolen Android phone?", answer: "Use Google Find Hub at google.com/android/find (or Samsung Find on Galaxy phones) to lock with a message or erase." },
        { question: "How do I track a lost iPhone?", answer: "Use icloud.com/find or the Find My app on another Apple device; mark it as lost to lock it." },
        { question: "How can I protect my M-Pesa account on my smartphone?", answer: "Never share your PIN or codes, lock the phone and the M-PESA app, forward scam SMS to 333 and block your SIM immediately if the phone is lost." },
        { question: "Is fingerprint unlocking safer than face unlocking?", answer: "Fingerprint is strong on most phones; face unlock is strong on iPhone Face ID and recent Pixels but only convenience-level on many other Android phones." },
        { question: "Can someone access my information after I factory reset my phone?", answer: "On modern encrypted phones, no in practice: the reset destroys the keys. Remove your accounts first and delete cloud data separately." },
      ],
    };
  },
});

PHONE_ARTICLES.push({
  slug: "phone-storage",
  money: ["/phones/smartphone-price-kenya", "Phones by storage size, live prices"],
  path: "/phones/phone-storage-and-backup-guide",
  kw: "phone storage full",
  secondary: ["is 256gb worth it", "internal vs expandable storage", "phones with microsd", "increase phone storage", "storage full after deleting", "transfer photos phone to computer", "back up android google drive", "back up iphone icloud", "transfer android to iphone safely", "recover deleted photos phone"],
  h1: "Phone storage and backups: how much you need, fixing \"storage full\", microSD, and backing up Android and iPhone",
  title: "Phone Storage Full? Storage Sizes, microSD and Backups",
  related: ["/phones/smartphone-specs-explained", "/phones/android-vs-iphone-updates-and-data-transfer", "/phones/phone-security-and-stolen-phone-kenya"],
  write(x) {
    if (!enough(x)) return null;
    const ph = phones(x).filter((r) => (storageOf(r.slug) || 0) >= 512);
    return {
      intro: "If your phone says its storage is full even after you've deleted files, the usual causes are files sitting in a \"Recently deleted\" bin, app caches, WhatsApp media and offline downloads. Below: how to fix it, then how much storage to buy (256 GB is worth the extra for most people who keep photos and video), internal vs microSD storage, how to add storage without a new phone, and safe backups to Google Drive, iCloud or a computer. Deleted files aren't always recoverable, so a backup is the only reliable safety net.",
      description: "Phone storage guide: fixing 'storage full', 128 vs 256 vs 512 GB, microSD vs internal storage, adding storage, backing up Android and iPhone, moving photos and recovering deleted files.",
      sections: [
        { heading: "Storage full after deleting files?", body: "1. Empty **Recently deleted**: iPhone Photos → Albums → Recently Deleted (kept 30 days); Google Photos → Library → Bin; Samsung Gallery → Recycle bin; Files app bin.\n2. Clear **WhatsApp media**: WhatsApp → Settings → Storage and data → Manage storage (large files and forwarded media).\n3. Clear app **caches** (Android: Settings → Apps → app → Storage → Clear cache) and offline downloads (Netflix, Spotify, YouTube).\n4. iPhone: Settings → General → iPhone Storage → **Offload unused apps**.\n5. Restart the phone so the storage figure refreshes. \"System\" storage shrinks after updates finish." },
        { heading: "How much storage? Is 256 GB worth it?", body: x.tableMd(["User", "Storage"], [["Calls, WhatsApp, M-Pesa, light social media", "128 GB"], ["Most people (photos, video, many apps)", "256 GB"], ["Business owners keeping documents, catalogues and WhatsApp media", "256 GB"], ["Photographers and content creators (4K video)", "512 GB–1 TB"], ["Heavy gamers", "256–512 GB"]]) + "\n\nIf the phone has no memory-card slot (most flagships), 256 GB is usually worth the extra over 128 GB: you can't add more later." },
        { heading: "Internal storage vs microSD", body: "Internal storage is faster and holds apps and the system; a **microSD card** adds cheap space for photos, video, music and documents. Many budget and mid-range Android phones (often Galaxy A, Tecno, Infinix and Redmi models) have a card slot; most flagships (Galaxy S, Pixel, iPhone) don't. Check the exact model's spec sheet. Buy a genuine card from a known brand (fake cards report false capacity and lose data)." },
        { heading: "Adding storage without a new phone", body: "- Move photos and videos to **Google Photos or iCloud**, then free up space on the phone.\n- Use a **microSD card** if the phone has a slot.\n- Use a **USB-C flash drive** (or a Lightning drive for older iPhones) to move files off.\n- Copy files to a computer.\n- Remove apps you don't use and clear WhatsApp media regularly." },
        { heading: "Moving photos from phone to computer", body: "- **Android to Windows:** connect by USB, choose **File transfer** on the phone, open the phone in File Explorer (DCIM folder); or use Quick Share for Windows, or Google Photos on the web.\n- **iPhone to Windows:** connect by USB, unlock and tap Trust, then use the Windows **Photos** app's Import; or iCloud Photos for Windows.\n- **iPhone to Mac:** AirDrop or the Photos app; **Android to Mac:** Google Photos or a USB-C card reader workflow." },
        { heading: "Backing up Android and iPhone", body: "- **Android:** Settings → Google → All services → **Backup** (Google One backup): turn it on and tap Back up now; it saves apps, settings, call history, contacts and SMS. Turn on **Google Photos** backup for photos and videos. Free Google accounts include 15 GB shared across Gmail, Drive and Photos.\n- **iPhone:** Settings → your name → iCloud → **iCloud Backup** → Back Up Now (needs Wi-Fi). Free iCloud is 5 GB; most people need an iCloud+ plan or a computer backup (Apple Devices app on Windows, Finder on Mac).\n- **WhatsApp** backs up separately: WhatsApp → Settings → Chats → Chat backup.\n\nCloud backup is a copy off the phone; storage on the phone is not a backup." },
        { heading: "Safest way to move data between Android and iPhone", body: `Use the official tools during setup: **Move to iOS** (Android to iPhone) or the cable transfer offered when setting up a Samsung or Pixel (iPhone to Android). Keep both phones charged and on Wi-Fi, back up first, and keep the old phone until you've checked everything arrived. Details: ${L(x, "/phones/android-vs-iphone-updates-and-data-transfer", "moving data and WhatsApp")}.` },
        { heading: "Can deleted photos and files be recovered?", body: "Check the bins first (Google Photos keeps backed-up items for 60 days, items not backed up for 30; iPhone Recently Deleted keeps 30 days), then your cloud backups. Once removed from the bin and not backed up, files on modern encrypted phones are generally not recoverable; be wary of apps or services that promise otherwise. Back up regularly." },
        ...(ph.length ? [{ heading: "Phones with 512 GB or more in stock", body: list(x, ph, 6) }] : []),
      ],
      faq: [
        { question: "Why does my phone say storage is full when I have deleted files?", answer: "Deleted photos sit in a bin for 30–60 days, and WhatsApp media, caches and downloads take space; empty the bins and restart." },
        { question: "Is 256GB storage worth paying extra for?", answer: "For most people who keep photos and videos, yes, especially on phones without a memory-card slot." },
        { question: "Which smartphones support microSD cards?", answer: "Many budget and mid-range Android phones do; most flagships (Galaxy S, Pixel, iPhone) don't. Check the exact model." },
        { question: "How do I back up my Android phone to Google Drive?", answer: "Settings → Google → All services → Backup → Back up now, and turn on Google Photos backup." },
        { question: "How do I back up an iPhone to iCloud?", answer: "Settings → your name → iCloud → iCloud Backup → Back Up Now, on Wi-Fi." },
        { question: "How do I recover deleted photos from my smartphone?", answer: "Check the Recently deleted/Bin folders and your cloud backups; permanently deleted files on modern phones usually can't be recovered." },
      ],
    };
  },
});

PHONE_ARTICLES.push({
  slug: "phone-accessories",
  money: ["/category/Mobile-Accessories", "Mobile accessories in stock"],
  path: "/phones/phone-accessories-and-chargers-guide",
  kw: "which phone charger should I buy",
  secondary: ["fast charger compatible with my phone", "original vs third party charger", "best power bank for phone", "wireless earbuds buying guide", "are bluetooth earbuds compatible with all phones", "which phones support wireless charging", "is screen protector necessary", "tempered glass vs hydrogel", "choose a phone case"],
  h1: "Phone chargers and accessories: fast chargers, power banks, earbuds, wireless charging, screen protectors and cases",
  title: "Which Phone Charger Should I Buy? Chargers and Accessories",
  related: ["/phones/phone-battery-and-charging-guide", "/phones/phone-screens-and-durability", "/phones/business-smartphones-kenya"],
  write(x) {
    if (!enough(x)) return null;
    const P = x.P || [];
    const creator = P.filter((p) => /dji-mobile|dji-mic|lark|insta360|osmo/.test(p.slug)).sort((a, b) => a.price - b.price);
    const watches = P.filter((p) => /watch|^se3-|series-11|huawei-(gt|fit)/.test(p.slug)).sort((a, b) => a.price - b.price);
    return {
      intro: "Buy a charger that matches your phone's charging standard and wattage. For most Android phones and iPhone 15 or later, that's a **USB-C Power Delivery (PD)** charger of 20–45 W from the phone maker or a reputable brand, with a good USB-C cable. Samsung's fastest charging also needs **PPS** support, and brands like OnePlus and Xiaomi only reach their top speeds with their own chargers. Below: charger compatibility, original vs third-party, power banks, wireless earbuds, wireless charging, screen protectors and cases. We list some phone accessories online (gimbals, microphones, smartwatches); chargers, power banks, earbuds and cases aren't listed online at the moment, so ask us on WhatsApp.",
      description: "Phone accessories guide: choosing a compatible fast charger, original vs third-party, power banks, wireless earbuds, wireless charging, tempered glass vs hydrogel and phone cases.",
      sections: [
        { heading: "Which charger works with your phone?", body: x.tableMd(["Phone", "Charging standard for fast charging"], [["iPhone 15 and later (USB-C)", "USB-C PD, 20 W or more"], ["iPhone 14 and earlier (Lightning)", "USB-C PD 20 W with a USB-C-to-Lightning cable"], ["Samsung Galaxy (Super Fast Charging)", "USB-C PD with PPS (25 W or 45 W, depending on model)"], ["Google Pixel", "USB-C PD (with PPS on recent models)"], ["OnePlus, Xiaomi, Oppo, Tecno, Infinix", "Their own fast-charging systems; standard USB-C PD charges at a lower speed"]]) + "\n\nA higher-wattage charger is safe: the phone only draws what it supports. Not every USB-C charger is equal: speed depends on the charger's standards (PD, PPS), its wattage, the cable (e.g. 3 A or 5 A rated) and the phone. The phone's settings or charging screen usually says \"Fast charging\" when it's working." },
        { heading: "Original or third-party chargers?", body: "Original chargers are guaranteed to support your phone's fastest mode. Reputable third-party chargers (Anker, Belkin, Ugreen, Baseus and others) that state USB-C PD (and PPS for Samsung) work well and are often cheaper. Avoid unbranded and counterfeit chargers: poor insulation and missing protection circuits can overheat, damage the phone or start fires. Signs of a fake: very light weight, misspelt branding, missing certification marks, a price far below normal." },
        { heading: "Choosing a power bank", body: "- **Capacity:** 10,000 mAh charges most phones about twice (some energy is lost in conversion); 20,000 mAh about four times.\n- **Output:** USB-C PD of 20–45 W for fast charging phones, 65 W+ if you also want to charge a laptop.\n- **Airline rules:** carry power banks in hand luggage; up to 100 Wh (about 27,000 mAh) is generally allowed; check your airline.\n- Buy known brands; a swollen or very hot power bank should be replaced." },
        { heading: "Wireless earbuds: what to consider, and do they work with every phone?", body: "Bluetooth earbuds work with all smartphones for music and calls. Some features depend on the phone: AirPods' automatic switching and spatial audio work best with Apple devices, Galaxy Buds features need a Samsung phone or app, and high-quality codecs (LDAC, aptX) are Android features (iPhones use AAC). Consider fit and comfort, active noise cancellation (ANC), call microphones, battery life, IP rating for sweat, multipoint (connecting to phone and laptop) and the brand's app." },
        { heading: "Which phones support wireless charging?", body: "Most flagships do: iPhone 8 and later (MagSafe on iPhone 12 and later), Galaxy S and Z models, Pixel phones (most models), and many OnePlus and Xiaomi flagships. Most budget phones don't. Qi2 and MagSafe chargers align magnetically and charge faster than basic Qi pads. Check the exact model's spec sheet." },
        { heading: "Screen protectors: needed? Tempered glass or hydrogel?", body: "Modern toughened glass resists scratches and drops better than before, but a protector is cheap insurance against cracks and keeps resale value. **Tempered glass** is harder and absorbs impact, best for flat screens. **Hydrogel** (flexible film) wraps curved edges and self-heals light scratches but offers little impact protection. Choose glass for flat phones, hydrogel or a curved-glass protector for curved screens, and make sure it supports an under-screen fingerprint sensor." },
        { heading: "Choosing a phone case", body: "Look for raised edges around the screen and cameras, corner protection (air-cushion corners), a grippy material, and the right cut-outs. For wireless charging, the case must be thin enough or MagSafe/Qi2-compatible. Very thick rugged cases protect most but add heat during gaming and charging." },
        ...(creator.length ? [{ heading: "Phone accessories for creators in stock", body: `${creator.slice(0, 6).map((r) => `- ${x.link(r.short, `${x.SITE}/item/${r.slug}`)}: ${x.ksh(r.price)}`).join("\n")}${watches.length ? `\n\nSmartwatches (check compatibility with your phone):\n\n${watches.slice(0, 4).map((r) => `- ${x.link(r.short, `${x.SITE}/item/${r.slug}`)}: ${x.ksh(r.price)}`).join("\n")}` : ""}` }] : []),
      ],
      faq: [
        { question: "Which phone charger should I buy for my smartphone?", answer: "One that matches your phone's standard: USB-C PD (with PPS for Samsung) of 20–45 W from the maker or a reputable brand, or the maker's own charger for OnePlus and Xiaomi top speeds." },
        { question: "How do I know whether a fast charger is compatible with my phone?", answer: "Check that it supports your phone's charging standard (PD, PPS or the brand's own) and wattage; the phone shows 'Fast charging' when it works." },
        { question: "Are original phone chargers better than third-party chargers?", answer: "Originals guarantee top speed; reputable third-party PD chargers are fine. Avoid unbranded or counterfeit chargers." },
        { question: "Are Bluetooth earbuds compatible with all smartphones?", answer: "Yes for music and calls; some features (auto-switching, codecs, apps) depend on the phone brand." },
        { question: "Is a screen protector necessary for modern smartphones?", answer: "Not essential but cheap insurance against cracks and scratches." },
        { question: "What is the difference between tempered glass and hydrogel screen protectors?", answer: "Tempered glass is harder and absorbs impacts; hydrogel is a flexible film that fits curved screens but protects less against drops." },
      ],
    };
  },
});

PHONE_ARTICLES.push({
  slug: "phone-problems",
  money: ["/phones/smartphone-price-kenya", "Replacement phones in stock, live prices"],
  path: "/phones/phone-problems-and-fixes",
  kw: "phone restarts randomly",
  secondary: ["phone not charging", "phone hot while charging", "phone screen flickering", "ghost touch phone", "phone speaker distorted", "phone microphone not working", "phone keeps disconnecting from wifi", "when to replace phone battery", "repair old phone or buy new"],
  h1: "Common phone problems and fixes: random restarts, charging, heat, flicker, ghost touches, audio and Wi-Fi",
  title: "Phone Restarts Randomly? Fixes for Common Phone Problems",
  related: ["/phones/used-and-refurbished-phones-kenya", "/phones/phone-battery-and-charging-guide", "/phones/smartphone-processors-compared"],
  write(x) {
    if (!enough(x)) return null;
    return {
      intro: "Most phone problems come from software, apps, heat, a worn battery, or a dirty or damaged port. Start with the safe checks below, from simple to more involved. **Back up before trying a factory reset.** Stop and see a professional if the battery is swollen, the phone got wet, or the problem continues after the basic steps. Never open a phone or puncture a battery yourself. ECB Technologies sells phones; we don't currently advertise phone repairs, so use the brand's authorised service centre for repairs.",
      description: "Fixes for common phone problems: random restarts, not charging, heat while charging, screen flicker, ghost touches, distorted speakers, microphones, Wi-Fi drops and battery replacement.",
      sections: [
        { heading: "Phone restarts randomly", body: "**Common causes:** a buggy app or update, overheating, a worn battery that can't supply peak power, full storage, or a hardware fault.\n**Checks:** update the phone and apps; free up storage; note whether restarts happen when hot or at low battery; boot into **Safe mode** (third-party apps disabled) and see if it stops: if so, remove recently installed apps.\n**Next:** check battery health; back up and consider a reset. Frequent restarts with a healthy battery and no apps point to hardware: see a service centre." },
        { heading: "Phone won't charge", body: "1. Try another cable, charger and wall socket.\n2. Clean the port gently with a wooden or plastic toothpick (phone off) to remove lint.\n3. Check for a moisture warning: let the phone dry fully.\n4. Restart; try charging with the phone off.\n5. If it charges only at an angle or not at all, the port or charging circuit needs a technician." },
        { heading: "Phone gets hot while charging", body: "Some warmth is normal, especially with fast or wireless charging. Too hot: charging under a pillow, in the sun or a hot car, gaming while charging, a thick case, a damaged or counterfeit charger, or a worn battery. Charge on a hard surface, remove the case, and stop using the phone while it charges. **If the phone is very hot, smells or the battery is swelling, unplug it and stop using it.**" },
        { heading: "Screen flickering and ghost touches", body: "**Flicker:** turn off adaptive brightness and any power-saving refresh options, update the software, and check whether it happens in Safe mode. Flicker at low brightness can be normal on some OLED screens. Persistent flicker, lines or patches after a drop mean a damaged screen or connector.\n**Ghost touches** (the screen tapping by itself): remove the screen protector and case, clean the screen, use the original charger (poor chargers cause electrical noise), and update. If it continues, the touch layer is likely damaged, often after a drop or a low-quality replacement screen." },
        { heading: "Distorted speaker or a microphone that doesn't work", body: "**Speaker:** clean the grille gently with a soft dry brush, turn off sound effects and equalisers, test with different apps, and check for moisture. Crackling at all volumes after a drop or water exposure usually means the speaker needs replacing.\n**Microphone:** check app permissions (Settings → Privacy → Microphone), test with the voice recorder and a call, remove the case, clean the small mic holes gently, and disconnect Bluetooth headsets that may be taking over. If no app can record, it's a hardware fault." },
        { heading: "Phone keeps disconnecting from Wi-Fi", body: "Restart the phone and router; **forget the network** and reconnect; turn off battery-saver options that limit Wi-Fi; turn off \"switch to mobile data\" or \"adaptive Wi-Fi\" if the network is weak; update the phone; and try another network. If only one router causes problems, update its firmware or change its channel. Settings → System → Reset options → **Reset Wi-Fi, mobile & Bluetooth** (Android) or Reset Network Settings (iPhone) clears network settings without erasing your data." },
        { heading: "When to replace the battery", body: `Replace it when battery health is below about 80%, the phone shuts down at 20–30%, it no longer lasts a day, or it gets unusually hot. **Replace immediately** if the battery is swelling (screen lifting or back bulging). Use an authorised service centre and genuine parts. More: ${L(x, "/phones/phone-battery-and-charging-guide", "battery and charging guide")}.` },
        { heading: "Repair an old phone or buy a new one?", body: `Repair when the fix (battery, port, screen) costs well under half the price of a comparable replacement and the phone still gets security updates. Replace when the repair approaches half its value, it no longer receives security updates (risky for M-Pesa and banking apps), or several things are failing at once. Get a written quote first. Current phones: ${L(x, "/phones/smartphone-price-kenya", "smartphone prices")}.` },
      ],
      faq: [
        { question: "Why does my smartphone restart randomly?", answer: "Usually a buggy app or update, overheating, a worn battery or full storage; test in Safe mode and check battery health." },
        { question: "What should I do when my phone refuses to charge?", answer: "Try another cable, charger and socket, clean the port gently, let it dry if wet, and restart; then see a technician." },
        { question: "What causes ghost touches on smartphone screens?", answer: "Dirty screens or protectors, poor chargers, software bugs or a damaged touch layer, often after a drop or a poor screen replacement." },
        { question: "Why is my smartphone microphone not working?", answer: "Check app permissions, test the voice recorder, clean the mic holes and disconnect Bluetooth; if nothing records, it's hardware." },
        { question: "When should I replace my smartphone battery?", answer: "Below about 80% health, shutdowns at 20–30%, or immediately if it swells." },
        { question: "Is repairing an old smartphone cheaper than buying a new one?", answer: "Often, if the repair costs well under half a replacement and the phone still gets security updates." },
      ],
    };
  },
});

// ---- Mobile expansion 3.0 (questions 201-300) ----

PHONE_ARTICLES.push({
  slug: "flagship-phones",
  money: ["/phones/smartphone-price-kenya", "Flagship phones in stock, live prices"],
  path: "/phones/flagship-phones-kenya",
  kw: "best flagship phone in Kenya",
  secondary: ["what makes a phone a flagship", "best flagship android kenya", "is galaxy ultra worth it", "is iphone pro max worth it", "premium mid-range vs flagship", "flagship best battery", "flagship for photography", "older flagship vs new budget", "galaxy ultra vs iphone pro max"],
  h1: "Flagship phones in Kenya: what you get, Galaxy Ultra vs iPhone Pro Max, and which premium phone suits you",
  title: "Best Flagship Phone in Kenya: Galaxy Ultra vs iPhone Pro Max",
  related: ["/phones/phone-camera-guide-kenya", "/phones/iphone-buying-guide-kenya", "/phones/foldable-phones-kenya"],
  write(x) {
    if (!enough(x)) return null;
    const ph = phones(x);
    const ultra = ph.filter((r) => /s2[56]-ultra|ultra-(256|512)gb/.test(r.slug) && !/x300|fold/.test(r.slug));
    const pm = ph.filter((r) => /iphone.*pro-max/.test(r.slug));
    const android = ph.filter((r) => /oneplus-15|oneplus-no-warranty-15|xiaomi|x300|pixel-(10|11)-pro/.test(r.slug));
    return {
      intro: `A flagship is a maker's top phone. It has the fastest processor, the best cameras (usually with an optical telephoto lens), a bright high-refresh-rate OLED screen, premium materials with water resistance, wireless charging, and the longest software support. At ECB Technologies, flagships start at about ${x.ksh(Math.min(...ph.filter((r) => r.price >= 90000).map((r) => r.price)))}. No single phone is best for everyone: the Galaxy S Ultra suits people who want the most zoom, an S Pen and Android flexibility, the iPhone Pro Max suits video and the Apple ecosystem, and Android flagships from OnePlus, Xiaomi and Vivo give top hardware for less. Below: flagship vs premium mid-range, Ultra vs Pro Max, battery and photography, and whether spending over KSh 100,000 is worth it.`,
      description: "Flagship phones in Kenya: what makes a flagship, premium mid-range vs flagship, Galaxy S Ultra vs iPhone Pro Max, best for battery and photography, and older flagships.",
      sections: [
        { heading: "What makes a phone a flagship?", body: x.tableMd(["Feature", "Flagship", "Premium mid-range", "Budget"], [["Processor", "Top chip (Snapdragon 8-series, Apple A-series Pro, Dimensity 9000-series, Tensor)", "Upper mid-range (Snapdragon 7-series, Dimensity 8000)", "Entry chips"], ["Cameras", "Large main sensor, ultra-wide, optical telephoto", "Good main camera, maybe no telephoto", "Basic"], ["Screen", "Bright LTPO OLED, 120 Hz", "OLED, 120 Hz", "LCD or OLED, 60–90 Hz"], ["Build", "Glass/metal, IP68", "Glass or plastic, IP67/68 on some", "Plastic"], ["Software support", "Up to 7 years on recent models", "4–6 years on many", "Often 2–4"], ["Price in Kenya", "From about KSh 90,000", "About KSh 40,000–90,000", "Under KSh 30,000"]]) },
        { heading: "Is a phone over KSh 100,000 worth it?", body: "Yes if you use the extra: zoom photography, professional video, heavy gaming, a phone you'll keep five years or more (long updates make the cost per year reasonable), or business use where reliability and security matter. No if you mainly use WhatsApp, M-Pesa, social media and calls: a premium mid-range phone does all that well for half the price. Last year's flagship is often the sweet spot: most of the hardware, still years of updates, at a lower price." },
        { heading: "Galaxy S Ultra vs iPhone Pro Max", body: x.tableMd(["", "Samsung Galaxy S Ultra", "Apple iPhone Pro Max"], [["Best at", "Zoom range, S Pen, multitasking, customisation", "Video consistency, ecosystem, resale value"], ["Software", "Android with One UI; up to 7 years of updates on recent models", "iOS; typically six or more years"], ["Works best with", "Windows PCs (Phone Link), Galaxy tablets and watches, DeX", "Mac, iPad, Apple Watch, AirPods"], ["Extras", "Built-in S Pen, Samsung DeX desktop mode", "Action button, ProRes/Log video, MagSafe"]]) + `\n\nChoose the **Ultra** if you zoom a lot, want a stylus, or use Windows; choose the **Pro Max** if you shoot a lot of video, use a Mac or iPad, or want the simplest long-term ownership. Both have very good battery life; check recent battery tests for the exact generation.${ultra.length ? `\n\nGalaxy S Ultra in stock:\n\n${list(x, ultra, 4)}` : ""}${pm.length ? `\n\niPhone Pro Max in stock:\n\n${list(x, pm, 4)}` : ""}` },
        { heading: "Best flagship Android phones", body: `- **Samsung Galaxy S Ultra:** most complete package, local warranty options, long updates.\n- **Google Pixel Pro:** cleanest software, seven years of updates, excellent photo processing (no local Google warranty).\n- **OnePlus 15:** fast performance and very fast charging for the price.\n- **Xiaomi 17 Pro Max and Vivo X300 Ultra:** camera-focused flagships with large sensors.\n\nMany of these are listed \"no warranty\"; check each listing.${android.length ? `\n\nIn stock:\n\n${list(x, android, 6)}` : ""}` },
        { heading: "Best flagship for battery life and for photography", body: `**Battery:** Pro Max and Ultra models and the newest flagships with silicon-carbon batteries (some Android flagships now ship 6,000–7,000 mAh) last longest; compare independent battery tests of the exact models rather than mAh. **Photography:** camera-focused flagships with large 1-inch-type main sensors and periscope telephotos (such as Vivo's and Xiaomi's Ultra/Pro Max models), the Galaxy S Ultra for zoom and the iPhone Pro Max for video. More in our ${L(x, "/phones/phone-camera-guide-kenya", "camera guide")} and ${L(x, "/phones/phones-for-content-creators-kenya", "content creator guide")}.` },
        { heading: "Older flagship or new budget phone?", body: "An older flagship usually still beats a new budget phone on camera, screen, speed and build, as long as it has **at least three years of updates left** and a healthy battery (85%+). Avoid flagships near the end of support: without security updates they're risky for M-Pesa and banking apps." },
      ],
      faq: [
        { question: "What makes a smartphone a flagship phone?", answer: "The maker's top processor, best cameras with telephoto, a bright 120 Hz OLED, premium build with IP68, wireless charging and the longest updates." },
        { question: "Is the Samsung Galaxy Ultra series worth buying?", answer: "Yes if you use the zoom cameras, S Pen and long update support; otherwise an S, S FE or premium mid-range phone is better value." },
        { question: "Is the iPhone Pro Max worth the extra money?", answer: "If you want the biggest screen, longest battery and top video features; the iPhone 17 Pro has the same cameras in a smaller size." },
        { question: "How do I choose between Samsung Galaxy Ultra and iPhone Pro Max?", answer: "Ultra for zoom, S Pen and Windows/Android flexibility; Pro Max for video, Apple devices and resale value." },
        { question: "What is the difference between a premium mid-range phone and a flagship?", answer: "Flagships add the fastest chip, telephoto cameras, premium build, wireless charging and longer updates." },
        { question: "Are older flagship smartphones still better than new budget phones?", answer: "Usually, if they have three or more years of updates left and a healthy battery." },
      ],
    };
  },
});

PHONE_ARTICLES.push({
  slug: "foldables",
  money: ["/phones/samsung-price-kenya", "Galaxy Z Fold and Samsung prices, live"],
  path: "/phones/foldable-phones-kenya",
  kw: "foldable phones in Kenya",
  secondary: ["what is a foldable phone", "is galaxy z fold worth it kenya", "fold vs flip phone", "are foldable phones durable", "how long does a foldable screen last", "foldable phone for business", "disadvantages of foldable phones", "is a flip phone better", "reliable foldable phone brands", "foldable vs flagship"],
  h1: "Foldable phones in Kenya: Fold vs Flip, durability, business use and whether they're worth it",
  title: "Foldable Phones in Kenya: Galaxy Z Fold vs Flip, Worth It?",
  related: ["/phones/flagship-phones-kenya", "/phones/phone-screens-and-durability", "/phones/business-smartphones-kenya"],
  write(x) {
    if (!enough(x)) return null;
    const folds = phones(x).filter((r) => /fold/.test(r.slug));
    if (!folds.length) return null;
    return {
      intro: `A foldable phone has a flexible OLED screen that bends at a hinge. **Book-style** foldables such as the Samsung Galaxy Z Fold open into a small tablet, about 8 inches. **Flip** foldables such as the Galaxy Z Flip fold a normal-size phone in half to fit a pocket. Foldables are now reliable enough for daily use, but they cost more, the inner screen is softer than glass, they have limited dust protection, and screen repairs are expensive. We currently stock ${folds.length} Galaxy Z Fold listing${folds.length > 1 ? "s" : ""} and no Flip models. Below: Fold vs Flip, durability, business use, the downsides, and foldable vs traditional flagship.`,
      description: "Foldable phones in Kenya: book-style Fold vs Flip, how durable they are, screen care, business productivity, disadvantages, reliable makers and foldable vs flagship.",
      sections: [
        { heading: "Fold vs Flip", body: x.tableMd(["", "Book-style (Galaxy Z Fold and similar)", "Flip (Galaxy Z Flip and similar)"], [["Open", "Small tablet (about 7.6–8 inches)", "Normal phone size"], ["Closed", "Full-size phone with outer screen", "Small square with a cover screen"], ["Best for", "Documents, multitasking, reading, video", "Portability, style, hands-free selfies"], ["Price", "Flagship-plus", "Similar to a standard flagship"], ["Battery", "Similar to flagships", "Usually smaller than flagships"]]) },
        { heading: "Are foldables durable enough for everyday use?", body: "Recent models have stronger hinges and are tested by their makers for hundreds of thousands of folds, and recent Galaxy Z models are rated **IP48**: protection against water, but limited protection against dust and sand. Practical limits: the inner screen has a soft protective layer (don't remove the factory protector, avoid pressing with nails or pens other than approved styluses), the crease is visible at angles, and debris in the hinge can damage the screen. Makers don't promise a screen lifespan in years, and we don't either: care, dust and drops decide most of it." },
        { heading: "Foldables for business productivity", body: `The Fold's large inner screen runs two or three apps side by side (email, documents, Teams), shows spreadsheets and PDFs properly, and supports Samsung DeX and an S Pen on supported models. For executives and people who read and edit documents on the move, it can replace carrying a phone and a small tablet. Budget for a good case and keep a backup phone for days when the Fold is in for repair. See ${L(x, "/phones/business-smartphones-kenya", "business smartphones")}.` },
        { heading: "Disadvantages of foldable phones", body: "- High price, and expensive inner-screen repairs.\n- Thicker and heavier than standard flagships (book-style).\n- Visible crease; softer inner screen.\n- Limited dust resistance (IP48).\n- Fewer cases and screen protectors, and fewer repair shops with the right parts.\n- Some apps don't use the large screen well." },
        { heading: "Is a flip phone better than a normal smartphone?", body: "Better for portability and for people who want to check notifications on the cover screen without opening the phone; not better on battery, camera zoom or durability compared with a similar-price standard flagship. Choose it for size and style, not for specs." },
        { heading: "Who makes reliable foldables?", body: "Samsung has the longest track record (several generations of Galaxy Z Fold and Flip) and the widest service network in Kenya. Google (Pixel Fold), Honor, Vivo, Xiaomi, Oppo and Motorola also make foldables; availability and local service for those vary." },
        { heading: "Foldable or traditional flagship?", body: `Choose a **foldable** if you'll use the big screen daily for work, reading or video, and accept the cost and care. Choose a **traditional flagship** (Galaxy S Ultra, iPhone Pro Max) for the best cameras, battery and durability for the money. ${L(x, "/phones/flagship-phones-kenya", "Compare flagships")}.\n\nFoldables in stock:\n\n${list(x, folds, 4)}` },
      ],
      faq: [
        { question: "What is a foldable smartphone?", answer: "A phone with a flexible OLED screen that folds at a hinge: book-style models open into a small tablet, flip models fold in half." },
        { question: "Are Samsung Galaxy Z Fold phones worth buying in Kenya?", answer: "Yes if you'll use the tablet-size screen for work or video and accept the cost and care; otherwise a standard flagship is better value." },
        { question: "What is the difference between foldable and flip smartphones?", answer: "Book-style foldables open into a tablet; flips fold a normal-size phone in half for pocketability." },
        { question: "How long does a foldable smartphone screen last?", answer: "Makers test hinges for many thousands of folds but don't promise a lifespan in years; dust, drops and care decide most of it." },
        { question: "Are foldable phones suitable for business productivity?", answer: "Yes, book-style models are good for multitasking, documents and spreadsheets on the move." },
        { question: "What are the disadvantages of buying a foldable phone?", answer: "High price and repair costs, extra weight, a visible crease, a softer inner screen and limited dust resistance." },
      ],
    };
  },
});

PHONE_ARTICLES.push({
  slug: "creators",
  money: ["/phones/smartphone-price-kenya", "Camera flagships in stock, live prices"],
  path: "/phones/phones-for-content-creators-kenya",
  kw: "best phone for content creators in Kenya",
  secondary: ["phone for youtube videos", "phone for tiktok creators", "professional video smartphone", "can a phone replace a camera", "4k vs 8k phone video", "low light video phone", "creator phone features", "phone for business content teams"],
  h1: "Phones for content creators in Kenya: video, 4K vs 8K, low light, audio and creator kit",
  title: "Best Phone for Content Creators in Kenya: Video and Kit",
  related: ["/phones/phone-camera-guide-kenya", "/phones/flagship-phones-kenya", "/phones/phone-storage-and-backup-guide"],
  write(x) {
    if (!enough(x)) return null;
    const ph = phones(x);
    const cam = ph.filter((r) => /iphone.*17-pro|s2[56]-ultra|ultra-(256|512)gb|x300|xiaomi|pixel-(10|11)-pro/.test(r.slug) && !/fold/.test(r.slug));
    const P = x.P || [];
    const kit = P.filter((p) => /dji-mobile|dji-mic|lark|osmo-pocket|insta360-invisible/.test(p.slug)).sort((a, b) => a.price - b.price);
    return {
      intro: "For YouTube, TikTok and business content, the best phone shoots stable 4K at 60 fps on every camera, handles low light well, records good audio, and has enough storage (256 GB or more). Current Pro and Ultra flagships do this best: iPhone Pro models are widely regarded as the most consistent for video, while Galaxy S Ultra, Pixel Pro and camera-focused Android flagships offer more zoom or AI editing. Audio and light matter as much as the phone, so a wireless microphone and a gimbal often improve videos more than a pricier phone. Below: what to look for, 4K vs 8K, low light, whether a phone can replace a camera, and creator kit we stock.",
      description: "Phones for content creators in Kenya: video features for YouTube and TikTok, 4K vs 8K, low-light video, whether a phone can replace a camera, and creator kit in stock.",
      sections: [
        { heading: "Camera features creators should look for", body: "1. **4K at 60 fps on main, ultra-wide and front cameras**, with consistent colour between them.\n2. **Stabilisation:** OIS on the main camera plus good electronic stabilisation; an action or walking mode for vlogging.\n3. **Front camera with autofocus and 4K** for talking-head videos.\n4. **Log or pro video modes** (e.g. Apple Log on iPhone Pro, Log on recent Galaxy Ultras) if you colour-grade.\n5. **Good microphones and support for USB-C or wireless mics.**\n6. **256 GB–1 TB storage** and fast transfers (USB-C with USB 3 speeds on Pro models).\n7. **Bright screen** for filming outdoors." },
        { heading: "4K vs 8K video", body: "4K is the standard for YouTube and more than enough for TikTok and Instagram, which compress and usually display at 1080p. 8K (on some Galaxy Ultras and others) gives room to crop and pull still frames, but files are huge, heat builds faster, stabilisation and low light are weaker than in 4K, and few people can watch 8K. Most creators should shoot 4K at 30 or 60 fps." },
        { heading: "Phones for low-light video", body: "Look for a large main sensor, a wide aperture, OIS and strong night-video processing. Flagship main cameras handle evening events and indoor shoots far better than ultra-wide or telephoto lenses, which get noisy. Add light where you can: a small LED panel or window light helps more than any phone upgrade." },
        { heading: "Can a phone replace a professional camera?", body: "For social media, vlogs, interviews, product videos and most business content, yes: modern flagships produce excellent results and are far quicker to edit and post. A dedicated camera still wins for shallow depth of field with real lenses, long telephoto sports and wildlife, professional low light, interchangeable lenses and long recording without overheating. Many creators use both: the phone for speed, the camera for hero shots." },
        { heading: "YouTube, TikTok and business content teams", body: `- **TikTok/Reels:** front-camera quality, quick editing apps (CapCut, the built-in editors), a phone gimbal or tripod.\n- **YouTube:** 4K main camera, good audio (wireless mic), storage and a way to move files to a laptop.\n- **Business content teams:** one standard phone model so colours match across staff, shared cloud storage, and a simple kit (mic, light, gimbal). Laptops for editing: ${L(x, "/best/laptops-for-graphic-design-and-video-editing-kenya", "video editing laptops")}.` },
        { heading: "Phones for creators in stock", body: `${list(x, cam, 8)}${kit.length ? `\n\nCreator kit in stock:\n\n${kit.slice(0, 6).map((r) => `- ${x.link(r.short, `${x.SITE}/item/${r.slug}`)}: ${x.ksh(r.price)}`).join("\n")}` : ""}\n\nMore on cameras: ${L(x, "/phones/phone-camera-guide-kenya", "phone camera guide")}.` },
      ],
      faq: [
        { question: "What is the best phone for recording professional video content?", answer: "A Pro or Ultra flagship with stable 4K60 on all cameras, OIS, a 4K front camera, log video and good mic support." },
        { question: "Can a smartphone replace a professional camera for content creation?", answer: "For social media and most business content, yes; dedicated cameras still win for real shallow depth of field, long zoom and professional low light." },
        { question: "What is the difference between 4K and 8K smartphone video recording?", answer: "8K has four times the pixels for cropping but huge files, more heat and weaker stabilisation; 4K is enough for almost all creators." },
        { question: "Which smartphones are best for recording videos in low light?", answer: "Flagships with large main sensors, wide apertures, OIS and strong night-video processing; add light where possible." },
        { question: "What camera features should a YouTube or TikTok creator look for?", answer: "4K60 on all cameras, good stabilisation, a 4K autofocus front camera, mic support and 256 GB+ storage." },
      ],
    };
  },
});

PHONE_ARTICLES.push({
  slug: "ecosystem",
  money: ["/phones/smartphone-price-kenya", "Phones in stock, live prices"],
  path: "/phones/phone-and-laptop-ecosystem-guide",
  kw: "phone and laptop ecosystem",
  secondary: ["samsung phone with windows", "iphone with windows laptop", "apple ecosystem advantages", "android to windows file sharing", "phone link windows", "quick share windows", "choose phone that works with my devices"],
  h1: "Phones that work well with your laptop: Samsung and Windows, iPhone and Windows, the Apple ecosystem and file sharing",
  title: "Phone and Laptop Ecosystem: Samsung, iPhone and Windows",
  related: ["/phones/android-vs-iphone-updates-and-data-transfer", "/phones/phone-storage-and-backup-guide", "/phones/iphone-buying-guide-kenya"],
  write(x) {
    if (!enough(x)) return null;
    return {
      intro: "Choose a phone that fits the computer you already use. **Android phones, especially Samsung Galaxy, work best with Windows laptops**: Phone Link shows calls, texts, notifications and photos on the PC, and Quick Share sends files wirelessly. **iPhones work best with Macs and iPads**, where AirDrop, Handoff and iPhone Mirroring are seamless. An iPhone still works with Windows, with fewer features. Below: Samsung and Windows, iPhone and Windows, the Apple ecosystem, sharing files from Android to Windows, and how to choose.",
      description: "Phones that work with your laptop: Samsung and Windows (Phone Link, Quick Share), iPhone with Windows, Apple ecosystem benefits, Android-to-Windows file sharing and choosing.",
      sections: [
        { heading: "Samsung phones and Windows PCs", body: "Galaxy phones come with **Link to Windows** built in; on Windows 11 the **Phone Link** app connects to it. You can make and take calls from the PC, read and reply to messages, see notifications, view recent photos, copy and paste between phone and PC, and on supported Galaxy phones run phone apps in windows on the PC. **Quick Share** sends files between Galaxy phones and Windows PCs (and other Android phones). Galaxy Book laptops add extras such as using the phone as a webcam and continuing browsing across devices." },
        { heading: "Can an iPhone work with a Windows laptop?", body: "Yes, with fewer features than on a Mac. **Phone Link for iPhone** shows notifications and lets you make calls and send messages from the PC (with limits: no group messages or photos in messages). **iCloud for Windows** syncs iCloud Photos, iCloud Drive files and passwords; the **Apple Devices** app backs up and updates the iPhone over USB. There's no AirDrop to Windows: use iCloud Drive, OneDrive, email or a USB cable for files." },
        { heading: "Advantages of the Apple ecosystem", body: "With an iPhone, Mac, iPad, Apple Watch and AirPods on the same Apple Account: **AirDrop** file sharing, **Handoff** (start on one device, continue on another), **Universal Clipboard**, calls and iMessage on the Mac, **iPhone Mirroring** (use the iPhone from the Mac), Continuity Camera (iPhone as a webcam), automatic AirPods switching, and unlocking the Mac with the Watch. The downside: it works best when everything is Apple, and switching away later takes more effort." },
        { heading: "Sharing files from Android to Windows wirelessly", body: "- **Quick Share for Windows** (Google's app): send files between Android phones and Windows PCs nearby.\n- **Phone Link:** recent photos and screenshots appear on the PC; drag and drop on supported Samsung phones.\n- **Cloud:** Google Drive, OneDrive or Google Photos for larger or shared folders.\n- **USB cable:** fastest for big video files (choose File transfer mode)." },
        { heading: "How to choose a phone that works with your devices", body: `- Windows laptop + Galaxy phone: the smoothest Windows experience; consider ${L(x, "/phones/samsung-price-kenya", "Samsung phones")}.\n- Mac or iPad: an iPhone gets the most out of it: ${L(x, "/phones/iphone-price-kenya", "iPhone prices")}.\n- Mixed devices: Android with Google services (Gmail, Drive, Photos) works on any computer via the browser; iPhones work with Windows through iCloud and Phone Link.\n- Smartwatch and earbuds: Apple Watch needs an iPhone; Galaxy Watch works best with Galaxy phones.\n\nLaptops for either: ${L(x, "/learn/macbook-buying-guide-kenya", "MacBook buying guide")} and ${L(x, "/best/business-laptops-kenya", "business laptops")}.` },
      ],
      faq: [
        { question: "How do Samsung phones work with Windows computers?", answer: "Through Link to Windows and Phone Link: calls, messages, notifications, photos, copy/paste and app streaming on the PC, plus Quick Share for files." },
        { question: "Can an iPhone work seamlessly with a Windows laptop?", answer: "Partly: Phone Link handles calls, messages and notifications, and iCloud for Windows syncs photos and files, but there's no AirDrop or Handoff." },
        { question: "What are the advantages of using devices within the Apple ecosystem?", answer: "AirDrop, Handoff, Universal Clipboard, iPhone Mirroring, calls and messages on the Mac, and automatic AirPods switching." },
        { question: "Can Android phones share files with Windows computers wirelessly?", answer: "Yes, with Quick Share for Windows, Phone Link or cloud storage." },
        { question: "How do I choose a smartphone that works well with my other devices?", answer: "Galaxy or Android for Windows users; iPhone for Mac and iPad users; Apple Watch requires an iPhone." },
      ],
    };
  },
});

PHONE_ARTICLES.push({
  slug: "advanced-features",
  money: ["/phones/samsung-price-kenya", "Samsung phones with DeX, live prices"],
  path: "/phones/samsung-dex-otg-uwb-and-satellite-features",
  kw: "Samsung DeX",
  secondary: ["phone to external monitor", "phones with desktop mode", "usb otg phone", "ultra wideband phone", "bluetooth le audio", "bluetooth 5.2 vs 5.3 vs 5.4", "satellite phone features", "emergency sos via satellite kenya", "phone as hotspot vs mifi", "best phone for travellers"],
  h1: "Advanced phone features: Samsung DeX and external monitors, USB OTG, Ultra Wideband, Bluetooth LE Audio and satellite SOS",
  title: "Samsung DeX, USB OTG, UWB and Satellite Phone Features",
  related: ["/phones/5g-esim-and-phone-connectivity-kenya", "/phones/phone-and-laptop-ecosystem-guide", "/phones/business-smartphones-kenya"],
  write(x) {
    if (!enough(x)) return null;
    return {
      intro: "Many premium phones now go beyond calls and apps. **Samsung DeX** turns a supported Galaxy phone into a desktop computer on a monitor. **USB OTG** connects flash drives, keyboards and card readers. **Ultra Wideband (UWB)** finds tags and keys precisely. **Bluetooth LE Audio** improves wireless sound. Some phones can also send **emergency messages by satellite**. Having the hardware isn't the same as having the service: satellite features work only in countries where they've launched, and Kenya isn't on the main providers' lists at the time of writing. Below: each feature, which phones support it, and travel connectivity.",
      description: "Advanced phone features: Samsung DeX and external monitors, USB OTG, Ultra Wideband, Bluetooth LE Audio and versions, satellite SOS availability, hotspots and travel.",
      sections: [
        { heading: "Connecting a phone to an external monitor; Samsung DeX", body: "A phone can output video over USB-C only if its port supports **DisplayPort Alt Mode**: most Galaxy S, Z Fold and Galaxy Tab models, iPhone 15 and later, and many recent flagships do; many budget phones (USB 2.0 ports) don't. With a USB-C-to-HDMI adapter or a USB-C monitor you can mirror the screen (presentations, video).\n\n**Samsung DeX** goes further on supported Galaxy S and Z phones: a desktop layout with resizable windows, a taskbar, and keyboard and mouse support, so you can work in Office, browsers and email on a monitor. Check that your exact model supports DeX on Samsung's site. Motorola and some other makers offer similar desktop modes; recent Android versions are adding a desktop mode of their own." },
        { heading: "USB OTG: what you can connect", body: "USB On-The-Go lets a phone act as the host for USB devices through its USB-C port (or an adapter): **flash drives and card readers** (move photos and files), **keyboards and mice**, **USB microphones**, **game controllers**, **Ethernet adapters** and some printers. Most Android phones support it; iPhones with USB-C connect drives, keyboards and many accessories too. Power-hungry devices (external hard drives) may need their own power." },
        { heading: "What is Ultra Wideband (UWB)?", body: "UWB is a short-range radio that measures distance and direction very precisely: **Precision Finding** for AirTags and Galaxy SmartTags, digital car keys on supported cars, and quicker file sharing direction. It's on iPhone 11 and later (except the SE models) and on many Android flagships, often only the Plus, Ultra or Pro models: check the exact model. Some countries restrict UWB use, and features depend on both devices supporting it." },
        { heading: "Bluetooth LE Audio and Bluetooth versions", body: x.tableMd(["Version / feature", "What it adds"], [["Bluetooth 5.2", "The foundation for LE Audio (isochronous channels), better power control"], ["Bluetooth 5.3", "More efficient connections, better reliability with many devices"], ["Bluetooth 5.4", "Encrypted advertising and features for large networks of small devices (e.g. electronic shelf labels)"], ["LE Audio (LC3 codec)", "Better sound at lower bit rates, lower power, hearing-aid support"], ["Auracast", "Broadcast audio to many headphones at once"]]) + "\n\nHigher versions don't help unless your earbuds or speakers also support them; LE Audio needs both phone and earbuds to support it." },
        { heading: "Satellite messaging and emergency SOS", body: "Some phones (iPhone 14 and later, Pixel 9 and later, some Galaxy and Huawei models) have hardware to send emergency texts or messages via satellite when there's no mobile signal. These services only work in countries where Apple, Google, Samsung or their partners have launched them, and require the phone to be in a supported region. **At the time of writing, these services are not listed as available in Kenya** in the providers' country lists, so don't rely on them here; check the maker's current country list before travelling. In Kenya, a charged phone, a power bank and telling someone your route remain the practical safety steps." },
        { heading: "Phone hotspot vs a MiFi router, and travel connectivity", body: "A phone hotspot works well for a laptop or two for a few hours, but drains the battery and heats the phone. A **MiFi/portable router** suits all-day sharing, more devices and keeping your phone's battery free. For travellers: an **eSIM-capable dual-SIM phone** lets you keep your Kenyan line and add a local or travel eSIM abroad; check the phone supports the destination's bands; carry a USB-C PD charger with plug adapters; and enable Wi-Fi calling where your network supports it. More: " + L(x, "/phones/5g-esim-and-phone-connectivity-kenya", "5G, eSIM and dual SIM") + "." },
      ],
      faq: [
        { question: "Can a smartphone connect to an external monitor?", answer: "Yes if its USB-C port supports DisplayPort Alt Mode (most Galaxy S/Z, iPhone 15 and later, many flagships); many budget phones can't." },
        { question: "Which smartphones support desktop modes such as Samsung DeX?", answer: "Supported Galaxy S and Z models and Galaxy tablets; check your exact model on Samsung's site." },
        { question: "What is USB OTG and what can I connect to my phone?", answer: "It lets the phone host USB devices: flash drives, card readers, keyboards, mice, mics, controllers and Ethernet adapters." },
        { question: "What is Ultra Wideband technology in smartphones?", answer: "A precise short-range radio for finding tags, digital car keys and directional sharing, on iPhone 11+ and many Android flagships." },
        { question: "Which smartphones support emergency satellite communication?", answer: "iPhone 14+, Pixel 9+ and some others, but only where the service has launched; it isn't listed for Kenya at the time of writing." },
        { question: "What is the difference between Bluetooth 5.2, 5.3 and 5.4?", answer: "5.2 enabled LE Audio, 5.3 improved efficiency and reliability, 5.4 added encrypted advertising and large-network features." },
      ],
    };
  },
});

PHONE_ARTICLES.push({
  slug: "privacy",
  money: ["/phones/smartphone-price-kenya", "Phones with long security updates, live prices"],
  path: "/phones/phone-privacy-spyware-and-sim-swap-kenya",
  kw: "how to tell if your phone has spyware",
  secondary: ["end to end encryption phone", "stop phone tracking", "dangerous app permissions", "whatsapp account hacked", "sim swap fraud kenya", "secure folder android", "apple lockdown mode", "secure phone for business banking", "premium phone security features"],
  h1: "Phone privacy in Kenya: spyware signs, app permissions, WhatsApp takeovers, SIM swap fraud and secure folders",
  title: "Phone Spyware, WhatsApp Hacks and SIM Swap Fraud in Kenya",
  related: ["/phones/phone-security-and-stolen-phone-kenya", "/phones/business-smartphones-kenya", "/phones/android-vs-iphone-updates-and-data-transfer"],
  write(x) {
    if (!enough(x)) return null;
    return {
      intro: "No single symptom proves a phone has spyware: battery drain, heat or slowness usually have ordinary causes. The real warning signs are an app you didn't install, an app with Accessibility or device-admin rights it doesn't need, or an unknown management profile. Below: checking for spyware safely, permissions to refuse, limiting tracking, recovering a hijacked WhatsApp account, protecting yourself from SIM swap fraud in Kenya, secure folders and Apple's Lockdown Mode, and securing a phone used for business banking. Never share PINs, passwords or one-time codes with anyone, including people claiming to be from Safaricom, your bank or WhatsApp.",
      description: "Phone privacy in Kenya: spyware warning signs, app permissions to refuse, limiting tracking, WhatsApp takeovers, SIM swap fraud, Secure Folder, Lockdown Mode and business banking.",
      sections: [
        { heading: "Could my phone have spyware?", body: "**Signs worth checking** (not proof on their own): apps you don't recognise; apps with **Accessibility**, **device admin**, notification-access or \"install unknown apps\" rights; on iPhone, an unknown profile under Settings → General → **VPN & Device Management**; settings changing by themselves; your accounts showing logins you didn't make.\n\n**Safe steps:** update the phone; review Settings → Security & privacy (Android) and remove unknown apps and admin rights; run **Google Play Protect**; on iPhone remove unknown profiles; change your Google/Apple password from another device and sign out other sessions; turn on two-step verification. If you still suspect monitoring (for example by an abusive partner), back up your photos and contacts and factory reset, then restore only what you need. Be wary of \"spyware detector\" apps: many are themselves unreliable or abusive." },
        { heading: "App permissions to refuse", body: "- **Accessibility** (lets an app read and control your screen) for anything that isn't a genuine accessibility tool.\n- **Device admin** for apps other than work management or Find Hub.\n- **SMS and call logs** for apps that don't need them (loan apps are notorious).\n- **Contacts** for loan and lottery apps.\n- **Display over other apps** and **install unknown apps**.\n- **Precise location** for apps that only need your town.\n\nReview them in Settings → Security & privacy → Privacy → Permission manager (Android) or Settings → Privacy & Security (iPhone)." },
        { heading: "Limiting tracking", body: "Give apps **approximate** rather than precise location, and \"while using\" rather than always. On iPhone, turn off **Allow Apps to Request to Track**; on Android, delete your **advertising ID** (Settings → Privacy → Ads). Review Google's Timeline and web activity settings, turn off Bluetooth and Wi-Fi scanning if you don't need them, and check what's shared with family members in Find My or Google's location sharing. Privacy settings reduce tracking but can't stop all data collection by apps you use." },
        { heading: "End-to-end encryption", body: "End-to-end encryption (E2EE) means only the sender and recipient can read a message: WhatsApp chats and calls, iMessage and FaceTime, Signal and Google Messages (RCS between supported users) use it. It doesn't protect messages after they reach a compromised phone, and **backups** may not be E2EE unless you turn it on (WhatsApp → Settings → Chats → Chat backup → End-to-end encrypted backup; Apple's Advanced Data Protection for iCloud)." },
        { heading: "Someone took over my WhatsApp", body: "1. Open WhatsApp on your phone and verify your number again with the SMS code: this logs the other person out.\n2. If they set a two-step PIN you don't know, you may have to wait for the reset period WhatsApp shows.\n3. Check **Linked devices** and log out any you don't recognise.\n4. Turn on **two-step verification** (Settings → Account) and add an email.\n5. Warn your contacts not to send money to requests from your account.\n6. Contact WhatsApp support from Settings → Help if you can't get back in.\n\nTakeovers usually start with someone tricking you into sharing the 6-digit code; never share it." },
        { heading: "Protecting yourself from SIM swap fraud in Kenya", body: "SIM swap fraud is when someone gets a replacement SIM for your number to receive your M-Pesa and bank codes. Protect yourself: never share your ID number, M-Pesa PIN or personal details with callers; keep your M-Pesa PIN secret and different from other PINs; use bank apps with app-based or biometric approval rather than SMS codes where offered; and **if your phone suddenly shows \"No service\" or \"SIM not registered\" while others have signal, call your network immediately from another phone** (Safaricom: 0722 000 100) and your bank. Forward scam SMS to 333." },
        { heading: "Secure Folder, Private Space and Lockdown Mode", body: "- **Samsung Secure Folder** (Knox) is a separate encrypted space with its own lock for private apps, photos and files.\n- **Private Space** (Android 15 and later on many phones) hides apps in a locked area that doesn't show in notifications or recents when locked.\n- **Apple Lockdown Mode** (Settings → Privacy & Security → Lockdown Mode) is extreme protection for people who may be targeted by sophisticated spyware (journalists, activists, executives): it blocks most message attachments and link previews, unknown FaceTime calls, some web technologies and wired connections when locked. Most people don't need it; it makes some apps and sites work differently." },
        { heading: "A phone for business banking, and security features to prioritise", body: `For business banking: use an up-to-date phone with years of security updates left; install banking apps only from Google Play or the App Store; don't root, jailbreak or sideload; use strong biometrics plus a PIN; keep the banking app off shared phones; enable transaction alerts and limits; and consider a dedicated phone for finance staff managed by your IT (MDM). When buying a premium phone, prioritise: **years of security updates**, a hardware security chip (Apple Secure Enclave, Google Titan M2, Samsung Knox Vault), strong biometrics, theft protection features, and encryption (standard on modern phones). More: ${L(x, "/phones/phone-security-and-stolen-phone-kenya", "stolen phones and M-Pesa protection")}.` },
      ],
      faq: [
        { question: "How can I tell whether my smartphone has spyware?", answer: "Look for unknown apps, apps with Accessibility or device-admin rights, unknown iPhone profiles and unexplained logins; battery drain alone doesn't prove spyware." },
        { question: "What permissions should I avoid giving mobile applications?", answer: "Accessibility, device admin, SMS, contacts, display-over-apps and install-unknown-apps for apps that don't genuinely need them." },
        { question: "What should I do if someone gains access to my WhatsApp account?", answer: "Re-verify your number, log out unknown linked devices, turn on two-step verification and warn contacts." },
        { question: "How do I protect my smartphone against SIM swap fraud in Kenya?", answer: "Never share ID, PINs or codes; use app-based bank approvals; and if your phone suddenly loses service, call your network and bank immediately from another phone." },
        { question: "What is a secure folder on Android phones?", answer: "A separate encrypted space with its own lock (Samsung Secure Folder, Android Private Space) for private apps and files." },
        { question: "How does Apple's Lockdown Mode work?", answer: "It blocks most attachments, link previews, unknown FaceTime calls and some web features to protect people targeted by advanced spyware." },
      ],
    };
  },
});

PHONE_ARTICLES.push({
  slug: "enterprise-phones",
  money: ["/phones/business-smartphones-kenya", "Business phones and bulk quotes"],
  path: "/phones/company-phones-mdm-and-deployment-kenya",
  kw: "mobile device management for business",
  secondary: ["mdm kenya", "android enterprise zero touch", "apple business manager", "remotely configure employee phones", "phone replacement cycle budget", "phones for multiple branches", "phone for doctors", "phone for construction workers", "phone for warehouse inventory", "phone for executives", "phone for field sales team", "phone for travel photographers"],
  h1: "Company phones: mobile device management (MDM), deployment across branches, replacement budgets and phones by role",
  title: "Mobile Device Management for Business: Company Phones Guide",
  related: ["/phones/business-smartphones-kenya", "/phones/phone-privacy-spyware-and-sim-swap-kenya", "/learn/business-laptop-procurement-kenya"],
  write(x) {
    if (!enough(x)) return null;
    const ph = phones(x);
    const long = ph.filter((r) => /pixel-(9|10|11)|s2[56]|iphone/.test(r.slug));
    return {
      intro: "Mobile device management (MDM) lets a company set up, secure and control its phones centrally. You can enrol new phones automatically, push apps and Wi-Fi settings, enforce screen locks and updates, keep work data separate from personal data, track the inventory, and lock or wipe a lost phone. Any business with more than a handful of company phones, or staff using personal phones for work email, benefits from it. Below: what MDM does, how Android Enterprise and Apple Business Manager work, deploying across branches, budgeting replacements, and which phones suit doctors, site workers, warehouses, sales teams, executives and travelling photographers. ECB Technologies supplies the phones; MDM is set up by your IT team or an IT provider.",
      description: "Company phones in Kenya: what mobile device management does, Android Enterprise and Apple Business Manager, multi-branch deployment, replacement budgets and phones by role.",
      sections: [
        { heading: "What MDM does, and how it differs from consumer tools", body: x.tableMd(["Capability", "Consumer tools (Find Hub, Find My, Samsung Find)", "Enterprise MDM"], [["Enrolment", "Each user sets up their own phone", "Automatic enrolment on first boot (zero-touch, Knox Mobile Enrollment, Apple Automated Device Enrollment)"], ["Configuration", "Manual", "Wi-Fi, email, VPN, apps and restrictions pushed remotely"], ["Security policies", "User's choice", "Enforced PIN/biometrics, encryption, update deadlines, blocked sideloading"], ["App management", "User installs", "Approved apps pushed and updated; work apps in a work profile"], ["Tracking and inventory", "Locate one phone", "Fleet inventory, compliance reports"], ["Lost phones", "Lock, erase", "Lock, wipe work data only, or full wipe; Factory Reset Protection for company"], ["Compliance monitoring", "None", "Flags out-of-date or rooted phones and can block access to company email"]]) },
        { heading: "Android Enterprise and Samsung Knox", body: "Android Enterprise is Google's framework that MDM tools (Microsoft Intune, Google's endpoint management, Samsung Knox Manage, SOTI, ManageEngine and others) use. Main setups:\n\n- **Work profile (BYOD):** work apps in a separate, badge-marked profile on a personal phone; the company manages only that.\n- **Fully managed:** company-owned phones fully controlled by IT.\n- **Dedicated devices:** single-purpose phones (POS, delivery, kiosk) locked to a few apps.\n\n**Zero-touch enrolment** (through participating resellers) and **Samsung Knox Mobile Enrollment** make new phones enrol themselves on first boot. QR-code enrolment works for phones bought anywhere." },
        { heading: "Apple Business Manager for iPhones", body: "Apple Business Manager (ABM) is a free Apple portal that links company-owned iPhones to your MDM. Phones bought from Apple or participating resellers can be added automatically (Automated Device Enrollment); others can be added with Apple Configurator, with a provisional period during which the user can remove enrolment. ABM also handles buying app licences in volume and Managed Apple Accounts for staff. Supervised iPhones allow stronger controls." },
        { heading: "Deploying phones across several branches", body: "- **Standardise** on one or two models available for long enough to replace failures with the same model.\n- **Enrol everything in MDM** before phones leave head office, or use zero-touch/ADE so branches can unbox and go.\n- **Check coverage** for each branch's location and choose the network (or dual SIM) accordingly; agree a corporate data plan.\n- **Spares** at each branch (about 1 per 10–20 phones) and a process for swapping faulty ones.\n- **Asset register** with IMEI, user, branch, purchase date and warranty.\n- **Policies** for lost phones, leavers and personal use, in writing." },
        { heading: "Budgeting for replacement cycles", body: "Most companies replace phones every 2–4 years, ideally before security updates end. Budget per year = (number of phones × average price) ÷ years in the cycle, plus 10–15% for repairs, batteries, cases and losses. Phones with long update support (recent Galaxy S, Pixel, iPhone, and many recent Galaxy A models) can stay in service longer, lowering the yearly cost. Stagger purchases so about a third of phones are replaced each year." },
        { heading: "Phones by role", body: x.tableMd(["Role", "What matters"], [["Doctors and healthcare", "Strong security (patient data is sensitive under the Data Protection Act), long updates, good camera for documentation, easy cleaning; MDM with a work profile"], ["Construction and outdoor workers", "IP68, toughened glass, rugged case or rugged phone, big battery, loud speaker, bright screen"], ["Warehouse and inventory", "Fast barcode scanning (camera scanning apps work for light use; dedicated rugged scanners for heavy use), dedicated-device mode, all-shift battery"], ["Field sales", "All-day battery, GPS, dual SIM, CRM apps, mid-range model standardised across the team"], ["Executives", "Flagship or foldable, strong security, long updates, good call quality"], ["Travelling photographers", "Camera flagship with telephoto, 512 GB+, dual SIM/eSIM for travel, fast charging"]]) + "\n\nWe don't stock rugged phones or dedicated barcode scanners; for those, ask a specialist supplier." },
        { heading: "Phones with long update support in stock", body: `${list(x, long, 8)}\n\nFor quotes on several phones, message us on WhatsApp (${x.PHONE}) with the models and quantities. More: ${L(x, "/phones/business-smartphones-kenya", "business smartphones")} and ${L(x, "/learn/business-laptop-procurement-kenya", "business laptop procurement")}.` },
      ],
      faq: [
        { question: "What is mobile device management and why do businesses need it?", answer: "Software to enrol, configure, secure, track and wipe company phones centrally; it protects company data and saves IT time." },
        { question: "How can companies remotely configure employee smartphones?", answer: "With an MDM using Android Enterprise (zero-touch or Knox Mobile Enrollment) or Apple Business Manager for iPhones." },
        { question: "How should a business budget for smartphone replacement cycles?", answer: "Phones × average price ÷ years in the cycle (2–4), plus 10–15% for repairs and losses; stagger replacements." },
        { question: "What should Kenyan companies consider before deploying smartphones across multiple branches?", answer: "Standard models, MDM enrolment, network coverage per branch, data plans, spares, an asset register and written policies." },
        { question: "Which smartphone is best for doctors and healthcare professionals?", answer: "A secure phone with long updates, strong biometrics and MDM work profile, because patient data is sensitive." },
        { question: "Which phones are suitable for warehouse and inventory management?", answer: "For light use, phones with camera-based scanning apps; for heavy scanning, rugged devices with built-in scanners." },
      ],
    };
  },
});

// ---- Mobile expansion 4.0 (questions 301-400) ----

PHONE_ARTICLES.push({
  slug: "ai-phones",
  money: ["/phones/flagship-phones-kenya", "AI-capable flagships in stock"],
  path: "/phones/ai-phones-kenya",
  kw: "AI phones in Kenya",
  secondary: ["what is an ai smartphone", "ai features offline phone", "on-device ai phone", "cloud ai vs on-device ai", "which samsung phones support galaxy ai", "which iphones support apple intelligence", "ram for ai features phone", "ai photo editing phone", "ai phone for business"],
  h1: "AI phones in Kenya: Galaxy AI, Apple Intelligence, on-device vs cloud AI, and what works offline",
  title: "AI Phones in Kenya: Galaxy AI, Apple Intelligence Explained",
  related: ["/phones/flagship-phones-kenya", "/phones/smartphone-processors-compared", "/phones/phone-privacy-spyware-and-sim-swap-kenya"],
  write(x) {
    if (!enough(x)) return null;
    const ph = phones(x);
    const sams = ph.filter((r) => /s2[56]|fold|s25-fe/.test(r.slug));
    const ips = ph.filter((r) => /iphone/.test(r.slug));
    const pix = ph.filter((r) => /pixel-(9|10|11)/.test(r.slug));
    return {
      intro: "An \"AI phone\" has a neural processing unit (NPU) and enough memory to run AI features on the phone, plus software from the maker that uses them. Examples are Samsung's **Galaxy AI**, Apple's **Apple Intelligence** and Google's **Gemini** features on Pixel. Some features run entirely on the phone and work offline; others send data to the cloud and need internet, an account, and sometimes a subscription. Availability also depends on the exact model, software version, language and country. Below: on-device vs cloud AI, which Galaxy phones and iPhones support each feature set, how much RAM you need, what works offline, and whether it's worth buying a phone for AI.",
      description: "AI phones in Kenya: on-device vs cloud AI, which Galaxy phones support Galaxy AI and which iPhones support Apple Intelligence, RAM needs, offline features and business use.",
      sections: [
        { heading: "On-device AI vs cloud AI", body: x.tableMd(["", "On-device AI", "Cloud AI"], [["Where it runs", "The phone's NPU, CPU and GPU", "Servers of Samsung, Apple, Google or partners"], ["Internet needed", "No (once language or model packs are downloaded)", "Yes"], ["Privacy", "Data stays on the phone", "Data is sent to the provider (with their privacy protections)"], ["Speed and power", "Instant, limited by the phone's memory", "More powerful models, depends on connection"], ["Examples", "Live call translation with downloaded packs, offline transcription, smart photo suggestions", "Generative image edits, long summaries, chat assistants"]]) + "\n\nMany features are hybrid: they try on-device first and use the cloud for heavier tasks. Samsung phones have a setting to **process data only on device**, which keeps data local but turns off some features." },
        { heading: "Which Samsung Galaxy phones support Galaxy AI?", body: `Galaxy AI arrived with the Galaxy S24 series and is on the S25 and S26 series and recent Galaxy Z Fold and Flip models; Samsung brought many features to the S23 series and some earlier foldables and tablets through updates, and a smaller set to selected Galaxy A models. Features differ by model and One UI version, and you need a Samsung account. Samsung has said core Galaxy AI features are free, but its terms leave room for some features to be charged in future, so check Samsung's current terms.${sams.length ? `\n\nGalaxy AI phones in stock:\n\n${list(x, sams, 5)}` : ""}` },
        { heading: "Which iPhones support Apple Intelligence?", body: `Apple Intelligence needs an iPhone with 8 GB of RAM: the **iPhone 15 Pro and 15 Pro Max, the iPhone 16 family and the iPhone 17 family** (including iPhone Air) on a recent iOS version. Earlier iPhones, including the iPhone 15 and 15 Plus, don't support it. The device and Siri language must be set to a supported language, and Apple rolls out features and languages by region over time, so check Apple's support page for what's available in Kenya on your iPhone. Some features use Apple's Private Cloud Compute; ChatGPT integration is optional and needs your permission.${ips.length ? `\n\niPhones in stock that support it:\n\n${list(x, ips, 5)}` : ""}` },
        { heading: "Google Pixel and other Android AI", body: `Pixels run Google's **Gemini Nano** on-device model on the Pixel 9 and later (and some Pixel 8 models), powering features like Recorder summaries and smart replies; the Gemini assistant and Magic Editor use the cloud. Some Pixel features, such as Call Screen, are only offered in certain countries. Honor, OnePlus, Xiaomi and Vivo add their own AI tools; availability varies by model and region.${pix.length ? `\n\nPixels in stock:\n\n${list(x, pix, 4)}` : ""}` },
        { heading: "AI features that can work offline", body: "Depending on model and settings (download the language packs first):\n\n- **Translation:** Samsung Live Translate and Interpreter with downloaded packs; Google Translate and Apple Translate offline languages.\n- **Transcription:** voice recorder transcription on many Galaxy phones, Pixel Recorder, and iPhone Notes and Voice Memos on recent iOS.\n- **Photo tools:** some object erase and suggested edits; heavier generative edits usually need the cloud.\n- **Writing help:** some on-device writing tools on Apple Intelligence and Galaxy AI.\n\nChatbots such as Gemini, ChatGPT and Copilot need internet." },
        { heading: "How much RAM do AI features need?", body: "**8 GB is the practical minimum** (Apple Intelligence requires it, and most Android on-device AI targets 8 GB or more); **12–16 GB** gives room for on-device models alongside your apps and keeps AI features from pushing other apps out of memory. Running large open models yourself (apps like PocketPal) needs 12 GB+ and still runs slowly on phones." },
        { heading: "Can AI improve photos and videos automatically?", body: "Yes, much of it is automatic: scene detection, HDR, night processing, portrait edges and zoom enhancement all use AI. On request, tools can remove objects or people, move subjects, expand backgrounds, fix reflections, slow down video, cut background noise from video audio (Samsung Audio Eraser, Google Audio Magic Eraser) and create highlight reels. Generative edits are often labelled or watermarked as AI-edited." },
        { heading: "Are AI phones useful for business, and should you buy one for AI?", body: `Useful features for work: call and meeting transcription and summaries, live translation for customer calls, drafting and tidying emails and messages, and summarising long documents. Check your company's policy before putting customer or confidential data into cloud AI tools.\n\nBuy for the phone first, AI second: choose a model with the camera, battery and update support you want; most current flagships include AI features, and features keep arriving through updates. Check the exact feature list for your model, language and country, which features need internet or an account, and whether any require a subscription. See ${L(x, "/phones/flagship-phones-kenya", "flagship phones")}.` },
      ],
      faq: [
        { question: "What is an AI smartphone?", answer: "A phone with an NPU and enough memory to run AI features, plus maker software such as Galaxy AI, Apple Intelligence or Gemini." },
        { question: "What is the difference between cloud AI and on-device AI?", answer: "On-device AI runs on the phone and can work offline and privately; cloud AI uses the provider's servers, needs internet and handles heavier tasks." },
        { question: "Which Samsung Galaxy phones support Galaxy AI?", answer: "The S24, S25 and S26 series and recent Z Fold/Flip models fully; the S23 and some earlier foldables and tablets via updates; a smaller set on selected Galaxy A models." },
        { question: "Which iPhones support Apple Intelligence?", answer: "iPhone 15 Pro and Pro Max, the iPhone 16 family and the iPhone 17 family including iPhone Air, with a supported language set." },
        { question: "How much RAM does a smartphone need for AI features?", answer: "8 GB at minimum; 12–16 GB is better for on-device AI alongside other apps." },
        { question: "Which smartphone AI features work without an internet connection?", answer: "Downloaded-language translation, transcription and some photo and writing tools; chat assistants need internet." },
      ],
    };
  },
});

PHONE_ARTICLES.push({
  slug: "android-advanced",
  money: ["/phones/smartphone-price-kenya", "Android phones in stock, live prices"],
  path: "/phones/android-custom-roms-recovery-and-developer-options",
  kw: "custom Android ROM",
  secondary: ["one ui vs hyperos vs stock android", "unlock bootloader safe", "android recovery mode", "android developer options", "sideloading apps risk", "remove bloatware android", "factory reset vs reinstall firmware", "two whatsapp accounts one phone", "best phone os for customisation"],
  h1: "Advanced Android: custom ROMs, bootloader unlocking, recovery mode, developer options, sideloading and two WhatsApp accounts",
  title: "Custom Android ROMs, Bootloaders and Recovery Mode Explained",
  related: ["/phones/android-vs-iphone-updates-and-data-transfer", "/phones/phone-privacy-spyware-and-sim-swap-kenya", "/phones/phone-problems-and-fixes"],
  write(x) {
    if (!enough(x)) return null;
    return {
      intro: "A **custom ROM** is an unofficial version of Android, such as LineageOS, installed in place of the maker's software. Installing one requires **unlocking the bootloader**, which erases the phone. On some phones it also permanently disables security features and warranty cover, and it can stop M-Pesa and banking apps working. For most people, the safer route to a better phone is the built-in options: settings, launchers and disabling unwanted apps. Below: One UI vs HyperOS vs stock Android, custom ROMs and bootloaders, recovery mode, developer options, sideloading risks, removing pre-installed apps, reset vs reinstall, and running two WhatsApp accounts. **Back up before any of the advanced steps.**",
      description: "Advanced Android explained: One UI vs HyperOS vs stock, custom ROMs, bootloader unlocking risks, recovery mode, developer options, sideloading, removing bloatware and two WhatsApps.",
      sections: [
        { heading: "One UI vs HyperOS vs stock Android", body: x.tableMd(["", "Stock Android (Pixel)", "Samsung One UI", "Xiaomi HyperOS"], [["Look", "Google's design, few extra apps", "Polished, many features", "Highly customisable, theme store"], ["Extras", "Pixel-only AI and camera features", "DeX, Secure Folder, Good Lock, S Pen tools", "Many tools, deep theming"], ["Pre-installed apps", "Few", "Samsung apps (some removable)", "More, plus recommendations in some regions"], ["Updates", "7 years on Pixel 8 and newer", "Up to 7 years on recent S and Z", "Varies by model"]]) + "\n\n**Most customisable:** Android in general (launchers, icon packs, default apps), with Samsung's Good Lock and Xiaomi's themes going furthest. iOS has added home-screen and Control Centre customisation but remains more limited." },
        { heading: "Custom ROMs and bootloader unlocking", body: "The **bootloader** checks that the software starting the phone is the maker's. Unlocking it allows custom ROMs and root access, but:\n\n- **It erases all data** on the phone.\n- **Security:** verified boot is disabled, so modified software can run.\n- **Banking and payment apps** (and some games) check device integrity and may refuse to run.\n- **Samsung:** unlocking permanently trips the Knox warranty bit, which disables Samsung Pay, Secure Folder and some Knox features even if you relock.\n- **Warranty:** some makers void it.\n- Many carrier and some regional phones can't be unlocked at all.\n\nCustom ROMs can extend the life of an old phone that no longer gets updates, but they're for experienced users with a spare phone, not for a daily phone used for M-Pesa." },
        { heading: "Android recovery mode", body: "Recovery mode is a small separate system for repairs: wiping the cache partition (on some phones), factory resetting when Android won't start, and applying official updates. It's usually reached by powering off, then holding **Power + Volume Up** (many Samsung and other phones, often with a USB cable connected on recent Galaxy models) or **Power + Volume Down** then choosing Recovery (Pixel). Use it when the phone won't boot normally. **A factory reset from recovery erases everything**, and the phone will still ask for the previous Google account (Factory Reset Protection)." },
        { heading: "Developer options", body: "Settings → About phone → tap **Build number** seven times to show Developer options. Useful things: **USB debugging** for computer tools, animation speed, and showing touches for screen recordings. Leave the rest alone: wrong settings can cause instability, and USB debugging left on is a security risk if someone gets the phone. Turn Developer options off when finished." },
        { heading: "Sideloading and its risks", body: "Sideloading means installing an app from outside Google Play (an APK file from a website, WhatsApp or Telegram). Risks: malware disguised as popular apps, fake loan and \"M-Pesa\" apps that steal codes, no automatic security updates, and permission abuse. Android asks you to allow **Install unknown apps** per source; keep it off, keep **Google Play Protect** on, and only sideload from the developer's own official site if you must. Google is also introducing developer verification for apps installed outside Play." },
        { heading: "Removing unwanted pre-installed apps", body: "Settings → Apps → choose the app → **Uninstall**, or **Disable** if uninstall isn't offered (disabling hides it and stops it running and updating). Some system apps can't be disabled safely; don't use computer tools (ADB) to remove system apps unless you know exactly what the app does, as removing the wrong one can break updates or features." },
        { heading: "Factory reset vs software reinstall", body: "A **factory reset** erases your data and settings but keeps the current Android version. A **software reinstall** (re-flashing the firmware) rewrites the operating system itself, used when the system is corrupted and the phone won't start or keeps crashing even after a reset. Use only official tools: Google's Android Flash Tool for Pixels, Samsung Smart Switch's emergency software recovery on a PC, or an authorised service centre. Back up first: both erase the phone." },
        { heading: "Two WhatsApp accounts on one phone", body: `On Android, WhatsApp lets you **add a second account** in the app (Settings → the arrow next to your name → Add account), or you can run **WhatsApp and WhatsApp Business** side by side (a common choice for shop owners); Samsung's Dual Messenger and Xiaomi's Dual apps also clone WhatsApp. Each account needs its own phone number for verification. On iPhone, the simplest way is WhatsApp plus WhatsApp Business. More on moving WhatsApp: ${L(x, "/phones/android-vs-iphone-updates-and-data-transfer", "moving data and WhatsApp")}.` },
      ],
      faq: [
        { question: "What is a custom Android ROM?", answer: "An unofficial Android version (such as LineageOS) installed in place of the maker's software, after unlocking the bootloader." },
        { question: "Is it safe to unlock a smartphone bootloader?", answer: "It erases the phone, weakens security, can stop banking apps and, on Samsung, permanently disables Knox features; not recommended for a daily phone." },
        { question: "What is Android recovery mode and when should I use it?", answer: "A separate repair system reached with a button combination; use it to reset or update when Android won't start." },
        { question: "What is sideloading and what are its security risks?", answer: "Installing apps from outside Google Play; risks include malware, fake finance apps and no automatic updates." },
        { question: "How do I remove unwanted pre-installed applications from Android?", answer: "Settings → Apps → Uninstall, or Disable if uninstall isn't offered." },
        { question: "Can I use two WhatsApp accounts on one smartphone?", answer: "Yes: add a second account in WhatsApp on Android, or use WhatsApp and WhatsApp Business side by side; each needs its own number." },
      ],
    };
  },
});

PHONE_ARTICLES.push({
  slug: "phone-audio",
  money: ["/category/Audio-Accessories", "Audio accessories and microphones in stock"],
  path: "/phones/phone-audio-speakers-mics-and-codecs",
  kw: "phone audio quality",
  secondary: ["stereo vs mono speakers phone", "dolby atmos phone", "spatial audio phones", "phone microphone quality", "best phone for voice notes and interviews", "aac vs aptx vs ldac", "record professional audio with phone", "external microphone for phone", "phone for video calls"],
  h1: "Phone audio: stereo speakers, Dolby Atmos, spatial audio, microphones, Bluetooth codecs and external mics",
  title: "Phone Audio Quality: Speakers, Mics and Bluetooth Codecs",
  related: ["/phones/phones-for-content-creators-kenya", "/phones/phone-accessories-and-chargers-guide", "/phones/business-smartphones-kenya"],
  write(x) {
    if (!enough(x)) return null;
    const P = x.P || [];
    const mics = P.filter((p) => /dji-mic|lark|wireless-mic/.test(p.slug)).sort((a, b) => a.price - b.price);
    return {
      intro: "For good phone audio, look at three things. **Stereo speakers** give fuller sound for video. **Several microphones with good processing** make calls, voice notes and video clearer. **Bluetooth codec support** that matches your earbuds affects wireless sound quality. For interviews, podcasts and professional video, a phone with an **external microphone** beats any phone's built-in mics. Below: speakers, Dolby Atmos and spatial audio, microphones, AAC vs aptX vs LDAC, recording professional audio, connecting external mics, and what matters for video calls.",
      description: "Phone audio explained: stereo vs mono speakers, Dolby Atmos, spatial audio, microphone quality, AAC vs aptX vs LDAC, recording interviews and connecting external microphones.",
      sections: [
        { heading: "Stereo vs mono speakers", body: "Stereo phones use two speakers (usually the bottom speaker and the earpiece), so sound spreads left and right in landscape mode for video and games. Mono phones have one speaker, so sound is easier to block with your hand and lacks width. Most mid-range and flagship phones now have stereo speakers; check the spec sheet on budget models. Distorted or crackling sound is covered in our troubleshooting guide." },
        { heading: "Dolby Atmos and spatial audio", body: "**Dolby Atmos** on a phone is processing that widens and positions sound for supported content; it works on the speakers and with headphones, and is a setting on many Samsung and other Android phones. **Spatial audio** places sound around you, often with **head tracking** so it stays fixed as you turn: Apple's Spatial Audio with AirPods and Beats, Samsung's 360 Audio with Galaxy Buds, and Android's spatial audio on recent Pixels and other phones with supported headphones. Both depend on the content (films and music mixed for it) and the headphones." },
        { heading: "Microphone quality, voice notes and interviews", body: "Phones use two to four microphones with noise reduction to isolate your voice. For voice notes and calls, most current phones are good; flagships add features like wind-noise reduction, directional \"audio zoom\" when filming, and tools that separate voices from background noise afterwards (such as Samsung's Audio Eraser and Google's Audio Magic Eraser). For clear interviews, record in a quiet room, hold the phone 15–30 cm from the speaker, use the phone's voice recorder (not a video app), or better, use a clip-on microphone." },
        { heading: "Bluetooth codecs: SBC, AAC, aptX and LDAC", body: x.tableMd(["Codec", "Where", "Notes"], [["SBC", "Every Bluetooth audio device", "Basic quality"], ["AAC", "iPhones and many Android phones", "Best choice with AirPods and on iPhone"], ["aptX / aptX Adaptive / Lossless", "Many Android phones with Qualcomm chips", "Low latency and higher quality on supported earbuds"], ["LDAC", "Most Android phones (Android 8+)", "Highest bit rate; best with Sony and other LDAC earbuds"], ["LC3 (LE Audio)", "Newer phones and earbuds", "Good quality at low power"]]) + "\n\nThe **phone and the earbuds must share a codec**; otherwise they fall back to SBC. iPhones don't support aptX or LDAC." },
        { heading: "Can a phone record professional-quality audio?", body: "Yes with the right setup: an external microphone, a quiet space, and a recording app that saves uncompressed or high-bit-rate audio. Phones are widely used for podcasts, interviews and YouTube with clip-on wireless mics. Built-in microphones are fine for drafts and casual content, but pick up room echo and handling noise." },
        { heading: "Connecting an external microphone", body: `- **Wireless clip-on mics** (DJI Mic, Hollyland Lark and similar) come with USB-C or Lightning receivers that plug straight into the phone.\n- **USB-C microphones** work with most Android phones and iPhone 15 and later.\n- **3.5 mm mics** need a USB-C (or Lightning) audio adapter on phones without a headphone jack.\n- **Bluetooth headsets** work for calls but compress audio; not ideal for recording.\n\nCheck the camera or recording app uses the external mic (most switch automatically).${mics.length ? `\n\nWireless microphones in stock:\n\n${mics.slice(0, 5).map((r) => `- ${x.link(r.short, `${x.SITE}/item/${r.slug}`)}: ${x.ksh(r.price)}`).join("\n")}` : ""}` },
        { heading: "What matters for video calls and online meetings", body: `A front camera with autofocus and good low-light performance, clear microphones with noise suppression, a loud undistorted speaker or a headset, a stable Wi-Fi 6 connection, and a battery that lasts through calls. A wired or Bluetooth headset with a microphone improves calls more than upgrading the phone. More: ${L(x, "/phones/business-smartphones-kenya", "phones for business")}.` },
      ],
      faq: [
        { question: "What is the difference between stereo speakers and mono speakers on smartphones?", answer: "Stereo uses two speakers for wider sound in landscape; mono has one speaker and is easier to block." },
        { question: "What is Dolby Atmos on a smartphone?", answer: "Audio processing that widens and positions sound for supported content on speakers and headphones." },
        { question: "What is the difference between Bluetooth codecs such as AAC, aptX and LDAC?", answer: "AAC suits iPhones and AirPods; aptX is common on Qualcomm Android phones; LDAC gives the highest bit rate. Phone and earbuds must share a codec." },
        { question: "Can a smartphone record professional-quality audio?", answer: "Yes with an external microphone, a quiet room and a good recording app." },
        { question: "Can I connect an external microphone to an Android phone or iPhone?", answer: "Yes: wireless mics with USB-C or Lightning receivers, USB-C mics, or 3.5 mm mics with an adapter." },
        { question: "Which smartphone features matter most for video calls and online meetings?", answer: "An autofocus front camera, good mics with noise suppression, a clear speaker or headset, stable Wi-Fi and battery life." },
      ],
    };
  },
});
