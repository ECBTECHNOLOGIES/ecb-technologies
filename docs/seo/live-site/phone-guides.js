// Buying advice shown on the phone price pages (/phones/*-price-kenya).
// Facts only where they are documented by the maker; anything model-specific
// tells the reader to check the exact model. {SITE} is replaced with the site URL.

const G = (path, text) => `[${text}]({SITE}${path})`;

export const PHONE_GUIDE = {
  all: [
    ["Which phone for your budget?", `- **Around KSh 50,000–60,000:** recent mid-range and older flagships such as the Pixel 9a, Pixel 8, Nothing Phone (4a) and Honor X9d/400: good cameras and smooth everyday use.\n- **KSh 60,000–100,000:** Samsung Galaxy S25 FE, Pixel 9/10 and Honor 600: flagship-level cameras and long software support.\n- **KSh 100,000 and up:** Galaxy S25/S26 Ultra and Plus, iPhone 17 and 17 Pro, Pixel 10/11 Pro, OnePlus 15, Xiaomi 17 Pro Max and Vivo X300 Ultra: the best cameras, screens and performance.\n- **Foldables:** Galaxy Z Fold for a phone that opens into a small tablet.\n\nHow to choose: ${G("/phones/smartphone-buying-guide-kenya", "smartphone buying guide for Kenya")}.`],
    ["Before you buy any phone", `1. **Check the IMEI:** dial *#06#; it should match the box and the listing.\n2. **Software updates:** how many years of Android or iOS updates the model still has left (Pixel 8 and newer and recent Galaxy S models are promised up to seven years from launch).\n3. **Warranty:** read the listing; "no warranty" units cost less but have no manufacturer cover in Kenya.\n4. **Network:** 5G and eSIM support vary by model and region; see ${G("/phones/5g-esim-and-phone-connectivity-kenya", "5G, eSIM and NFC in Kenya")}.\n5. **Battery and condition** for any used or refurbished phone: ${G("/phones/used-and-refurbished-phones-kenya", "used and refurbished phone checks")}.`],
  ],
  apple: [
    ["Which iPhone should you buy?", `- **iPhone 17:** the value choice: 120 Hz ProMotion display, 48 MP main and ultra-wide cameras, USB-C and long iOS support.\n- **iPhone 17 Pro / Pro Max:** add a telephoto camera, more advanced video features and bigger batteries. Pro and Pro Max share the cameras; the Pro Max has the larger 6.9-inch screen and the longest battery life.\n- **iPhone 16 Pro Max:** last year's large Pro, still with years of iOS updates.\n\nApple usually supports iPhones with iOS updates for six years or more after launch. More: ${G("/phones/iphone-buying-guide-kenya", "iPhone buying guide for Kenya")}.`],
    ["Warranty and SIM labels on our iPhones", `- **"1 Year Apple Warranty":** covered by Apple's limited warranty; check the date on Apple's coverage page (checkcoverage.apple.com) with the serial number.\n- **"2 Years Local Warranty":** a local warranty; ask us for its terms.\n- **"Physical SIM + eSIM":** has a SIM tray and supports eSIM.\n- **"eSIM only":** no SIM tray. It works in Kenya with an eSIM from your network (Safaricom offers eSIM; ask your network if you're on another), and you can't simply move a physical SIM card into it.`],
    ["Checks on any iPhone", `Settings → General → About shows the model, serial number and, on recent models, **Parts and Service History** (whether the battery, screen or camera has been replaced with a non-genuine or unknown part). Settings → Battery → Battery Health shows maximum capacity. Make sure the phone is signed out of the previous owner's Apple Account (no Activation Lock) before you pay.`],
  ],
  samsung: [
    ["Galaxy S, S FE and Z Fold", `- **Galaxy S Ultra:** the top model: built-in S Pen, the most capable zoom cameras and the biggest screen.\n- **Galaxy S Plus:** large screen and battery without the Ultra's price.\n- **Galaxy S FE:** most of the S experience for less.\n- **Galaxy Z Fold:** opens into a small tablet for documents and multitasking.\n\nSamsung promises up to seven years of Android and security updates for recent Galaxy S and Z models; the Galaxy A series has shorter or varying support, so check the exact model on Samsung's site. Compare brands: ${G("/phones/phone-brands-compared-kenya", "phone brands compared")}.`],
    ["Checking a Samsung phone", `Dial *#06# for the IMEI and match it to the box. The Samsung Members app has phone diagnostics (battery, screen, sensors). Before buying a used one, make sure it's removed from the previous owner's Samsung and Google accounts, otherwise Google's Factory Reset Protection will lock it after a reset. Tablets: Wi-Fi + Cellular models take a SIM; Wi-Fi models don't.`],
  ],
  pixel: [
    ["Which Pixel should you buy?", `- **Pixel "a" models (9a, 10a):** the value choice, with the same camera processing and long updates.\n- **Pixel 9, 10, 11:** the main models.\n- **Pixel Pro models:** add a telephoto camera and better screens.\n\nGoogle promises seven years of OS and security updates for Pixel 8 and newer (counted from the model's launch). Older models get fewer years: Google lists the Pixel 7 series as supported until October 2027, so a Pixel 7 Pro bought now has under a year of updates left. Check Google's Pixel update page for any older model before buying.`],
    ["Pixels in Kenya", `Google doesn't sell Pixels officially in Kenya, so our Pixel listings say "without warranty": there is no Google warranty service here. Network bands differ between Pixel variants; most work well on Kenyan 4G, and 5G depends on the model and your network. Check bands and updates in ${G("/phones/5g-esim-and-phone-connectivity-kenya", "our connectivity guide")} and ${G("/phones/android-vs-iphone-updates-and-data-transfer", "software updates guide")}.`],
  ],
  ipad: [
    ["Which iPad should you buy?", `- **iPad (A16):** for study, reading, video and notes.\n- **iPad Air (M4):** faster, laminated screen, better for drawing and heavier apps.\n- **iPad Pro (M5):** the best screen and performance, for creative professionals.\n\n**Wi-Fi + Cellular** models take a SIM or eSIM for mobile data anywhere; **Wi-Fi** models need Wi-Fi or a phone hotspot. Check which Apple Pencil works with your model on Apple's site before buying a pencil.`],
  ],
};

export const PHONE_FAQ = {
  all: [
    ["What is the cheapest phone at ECB Technologies?", null],
    ["Do your phones come with a warranty?", "It depends on the listing: iPhones are listed with a 1-year Apple or 2-year local warranty, while listings marked 'no warranty' or 'without warranty' have no manufacturer warranty in Kenya. Ask us before buying."],
  ],
  apple: [["What does 'eSIM only' mean on an iPhone?", "The phone has no SIM tray and uses an eSIM from your network. Safaricom offers eSIM; check with your network before choosing an eSIM-only model."]],
  pixel: [["Do Google Pixel phones have a warranty in Kenya?", "Google doesn't sell Pixels officially in Kenya, so our Pixels are listed without warranty; there's no Google warranty service locally."]],
  samsung: [["How long do Samsung phones get updates?", "Up to seven years of Android and security updates for recent Galaxy S and Z models; check the exact model on Samsung's site."]],
  ipad: [],
};
