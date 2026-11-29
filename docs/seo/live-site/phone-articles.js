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
