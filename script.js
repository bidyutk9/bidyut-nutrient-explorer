
/* =====================================================
   BIDYUT NUTRIENT EXPLORER
   Multilingual Food Nutrition Calculator
   English | Assamese | Hindi
   Created by Bidyut Kalita
   ===================================================== */

"use strict";

// -----------------------------------------------------
// ELEMENTS
// -----------------------------------------------------

const $ = (id) => document.getElementById(id);

const foodSearch = $("foodSearch");
// -----------------------------------------------------
// GOOGLE ASSAMESE PHONETIC TYPING
// -----------------------------------------------------

let assameseTransliterationCandidates = [];
let transliterationTimer = null;
let transliterationRequestId = 0;

function requestAssameseTransliteration(query) {
  clearTimeout(transliterationTimer);

  const requestId = ++transliterationRequestId;
  assameseTransliterationCandidates = [];

  if (
  !["as", "hi"].includes(currentLanguage) ||
  !/[A-Za-z]/.test(query) ||
  query.trim().length < 2
) {
    renderSuggestions();
    return;
  }

  transliterationTimer = setTimeout(async () => {
    try {
      const params = new URLSearchParams({
        text: query.trim(),
        itc: currentLanguage === "as" ? "as-t-i0-und" : "hi-t-i0-und",
        num: "5",
        cp: "0",
        cs: "1",
        ie: "utf-8",
        oe: "utf-8",
        app: "demopage"
      });

      const response = await fetch(
        `https://inputtools.google.com/request?${params.toString()}`
      );

      if (!response.ok) {
        throw new Error("Assamese typing service unavailable.");
      }

      const data = await response.json();

      if (
        requestId !== transliterationRequestId ||
        currentLanguage !== "as"
      ) {
        return;
      }

      if (data && data[0] === "SUCCESS") {
        const entry = data[1].find(item =>
          Array.isArray(item) && Array.isArray(item[1])
        );

        if (entry) {
          assameseTransliterationCandidates =
            entry[1].filter(value =>
              typeof value === "string"
            ).slice(0, 5);
        }
      }

      renderSuggestions();

    } catch (error) {
      console.warn("Assamese typing error:", error);
    }
  }, 300);
}
const searchBtn = $("searchBtn");
const suggestions = $("suggestions");
const foodResults = $("foodResults");
const selectedFoodsContainer = $("selectedFoods");
const databaseCount = $("databaseCount");

const calculateBtn = $("calculateBtn");
const clearAllBtn = $("clearAllBtn");
const downloadBtn = $("downloadBtn");

const nutritionSection = $("nutritionSection");
const nutrientTableBody = $("nutrientTableBody");
const foodBreakdown = $("foodBreakdown");

const themeToggle = $("themeToggle");
const languageSelect = $("languageSelect");

// -----------------------------------------------------
// STATE
// -----------------------------------------------------

let foods = [];
let selectedFoods = [];
let activeCategory = "All";
let lastReport = null;
let currentLanguage = "en";

// -----------------------------------------------------
// TRANSLATIONS
// -----------------------------------------------------

const translations = {
  en: {
    tagline: "Know your food. Understand your nutrition.",
    eyebrow: "FREE FOOD NUTRITION CALCULATOR",
    heroTitle: "Discover What's Inside Your Food",
    heroText: "Search food items, enter quantities and explore their approximate nutritional values.",
    addFood: "Add Your Food",
    enterFoods: "Enter one or multiple food items.",
    loading: "Loading foods...",
    searchLabel: "Search food items",
    searchPlaceholder: "Try Apple, Orange, Tomato, Rice...",
    search: "Search",
    all: "All",
    fruits: "Fruits",
    vegetables: "Vegetables",
    grains: "Grains",
    pulses: "Pulses",
    dairy: "Dairy",
    proteinCategory: "Protein",
    nuts: "Nuts & Seeds",
    searchOrCategory: "Search or select a food category.",
    noMatch: "No matching food found. Try another name.",
    selectCategory: "Search for a food or select a category.",
    noCategory: "No foods in this category yet.",
    showing: "Showing",
    of: "of",
    results: "results. Refine your search.",
    addButton: "＋ Add Food",
    calories: "Calories",
    caloriesUnavailable: "Calories: Not available",
    yourFoods: "Your Selected Foods",
    adjustQuantity: "Adjust the quantity of each food.",
    clearAll: "Clear all",
    noFoods: "No foods selected yet. Search and add some foods.",
    calculate: "Calculate Nutrition",
    report: "Nutrition Report",
    approximate: "Approximate nutritional values of your selected foods.",
    download: "Download Report",
    protein: "Protein",
    carbohydrates: "Carbohydrates",
    totalFat: "Total Fat",
    fibre: "Dietary Fibre",
    sugars: "Sugars",
    detailed: "Detailed Nutrient Information",
    nutrient: "Nutrient",
    amount: "Amount",
    unit: "Unit",
    foodBreakdown: "Food-wise Nutrition",
    disclaimer: "Nutrition values are estimates, not laboratory measurements. Actual values may vary depending on food variety, brand, preparation and cooking method. This tool is for general educational purposes and is not a substitute for professional dietary or medical advice.",
    about: "About This Tool",
    aboutText1: "BIDYUT NUTRIENT EXPLORER helps you understand the approximate nutritional composition of everyday Indian, Assamese and international foods.",
    aboutText2: "Search foods, calculate meal nutrition and explore essential nutrients in one place.",
    footerTagline: "Know your food. Make informed choices.",
    created: "Created by Bidyut Kalita",
    foodsAvailable: "foods available",
    databaseError: "Database error",
    databaseFailed: "Unable to load the food database. Please refresh the page.",
    food: "Food",
    grams: "grams",
    remove: "Remove",
    quantityLabel: "Quantity in grams for",
    maxQuantity: "Maximum quantity is 100,000 grams.",
    addAtLeastOne: "Please add at least one food.",
    notAvailable: "Not available",
    partiallyAvailable: "Partially available",
    incompleteNote: "* Some selected foods do not have data for this nutrient. The displayed total includes only known values.",
    caloriesLabel: "Calories",
    added: "food item(s) added.",
    calculateFirst: "Please calculate nutrition first.",
    incompleteData: "incomplete data",
    reportTitle: "Nutrition Report",
    reportNote: "Note: Values are approximate and based on the available food database.",
    educational: "This report is for general educational purposes only.",
    switchLight: "Switch to light mode",
    switchDark: "Switch to dark mode",
    theme: "Toggle theme",
    categoryNames: {
      "All": "All",
      "Fruits": "Fruits",
      "Vegetables": "Vegetables",
      "Grains": "Grains",
      "Pulses": "Pulses",
      "Dairy": "Dairy",
      "Protein": "Protein",
      "Nuts & Seeds": "Nuts & Seeds"
    },
    nutrients: {
      calories: "Calories",
      protein: "Protein",
      carbs: "Carbohydrates",
      fat: "Total Fat",
      fibre: "Dietary Fibre",
      sugar: "Total Sugars",
      calcium: "Calcium",
      iron: "Iron",
      potassium: "Potassium",
      sodium: "Sodium",
      magnesium: "Magnesium",
      zinc: "Zinc",
      phosphorus: "Phosphorus",
      vitamin_a: "Vitamin A",
      vitamin_c: "Vitamin C",
      vitamin_d: "Vitamin D",
      vitamin_e: "Vitamin E",
      vitamin_k: "Vitamin K",
      vitamin_b1: "Vitamin B1 (Thiamin)",
      vitamin_b2: "Vitamin B2 (Riboflavin)",
      vitamin_b3: "Vitamin B3 (Niacin)",
      vitamin_b6: "Vitamin B6",
      vitamin_b9: "Vitamin B9 (Folate)",
      vitamin_b12: "Vitamin B12"
    }
  },

  as: {
    tagline: "আপোনাৰ খাদ্য জানক। পুষ্টি বুজি লওক।",
    eyebrow: "বিনামূলীয়া খাদ্য পুষ্টি কেলকুলেটৰ",
    heroTitle: "আপোনাৰ খাদ্যত কি কি পুষ্টি আছে জানক",
    heroText: "খাদ্য বিচাৰক, পৰিমাণ লিখক আৰু ইয়াৰ আনুমানিক পুষ্টিমূল্য জানক।",
    addFood: "আপোনাৰ খাদ্য যোগ কৰক",
    enterFoods: "এটা বা একাধিক খাদ্যৰ নাম লিখক।",
    loading: "খাদ্যৰ তালিকা লোড হৈ আছে...",
    searchLabel: "খাদ্য বিচাৰক",
    searchPlaceholder: "যেনে Apple, Orange, Tomato, Rice...",
    search: "বিচাৰক",
    all: "সকলো",
    fruits: "ফল-মূল",
    vegetables: "শাক-পাচলি",
    grains: "শস্য",
    pulses: "দাইল আৰু মাহজাতীয়",
    dairy: "গাখীৰজাতীয়",
    proteinCategory: "প্ৰটিন",
    nuts: "বাদাম আৰু গুটি",
    searchOrCategory: "খাদ্য বিচাৰক বা এটা শ্ৰেণী বাছনি কৰক।",
    noMatch: "মিল থকা খাদ্য পোৱা নগ'ল। আন এটা নাম চেষ্টা কৰক।",
    selectCategory: "খাদ্য বিচাৰক বা এটা শ্ৰেণী বাছনি কৰক।",
    noCategory: "এই শ্ৰেণীত এতিয়াও কোনো খাদ্য নাই।",
    showing: "দেখুওৱা হৈছে",
    of: "মুঠ",
    results: "টা ফলাফল। বিচাৰ অধিক নিৰ্দিষ্ট কৰক।",
    addButton: "＋ খাদ্য যোগ কৰক",
    calories: "কেলৰি",
    caloriesUnavailable: "কেলৰি: উপলব্ধ নহয়",
    yourFoods: "আপুনি বাছনি কৰা খাদ্য",
    adjustQuantity: "প্ৰতিটো খাদ্যৰ পৰিমাণ সলনি কৰক।",
    clearAll: "সকলো আঁতৰাওক",
    noFoods: "এতিয়াও কোনো খাদ্য বাছনি কৰা হোৱা নাই। খাদ্য বিচাৰি যোগ কৰক।",
    calculate: "পুষ্টিৰ হিচাপ কৰক",
    report: "পুষ্টিৰ প্ৰতিবেদন",
    approximate: "আপুনি বাছনি কৰা খাদ্যৰ আনুমানিক পুষ্টিমূল্য।",
    download: "প্ৰতিবেদন ডাউনলোড কৰক",
    protein: "প্ৰটিন",
    carbohydrates: "কাৰ্ব’হাইড্ৰেট",
    totalFat: "মুঠ চৰ্বি",
    fibre: "আঁহ",
    sugars: "চেনি",
    detailed: "পুষ্টি উপাদানৰ বিস্তৃত তথ্য",
    nutrient: "পুষ্টি উপাদান",
    amount: "পৰিমাণ",
    unit: "একক",
    foodBreakdown: "প্ৰতিটো খাদ্যৰ পুষ্টিৰ তথ্য",
    disclaimer: "পুষ্টিৰ মানসমূহ আনুমানিক, পৰীক্ষাগাৰত কৰা জোখ নহয়। খাদ্যৰ প্ৰকাৰ, ব্ৰেণ্ড, প্ৰস্তুত প্ৰণালী আৰু ৰন্ধন পদ্ধতি অনুসৰি প্ৰকৃত মান সলনি হ'ব পাৰে। এই সঁজুলিটো সাধাৰণ শিক্ষামূলক উদ্দেশ্যৰ বাবে। ই পেছাদাৰী খাদ্য বা চিকিৎসা পৰামৰ্শৰ বিকল্প নহয়।",
    about: "এই সঁজুলিটোৰ বিষয়ে",
    aboutText1: "BIDYUT NUTRIENT EXPLORER-এ দৈনন্দিন ভাৰতীয়, অসমীয়া আৰু আন্তঃৰাষ্ট্ৰীয় খাদ্যৰ আনুমানিক পুষ্টিগত গঠন বুজিবলৈ সহায় কৰে।",
    aboutText2: "খাদ্য বিচাৰক, আহাৰৰ পুষ্টিৰ হিচাপ কৰক আৰু প্ৰয়োজনীয় পুষ্টি উপাদানসমূহ একে ঠাইতে জানক।",
    footerTagline: "খাদ্যৰ বিষয়ে জানক। সচেতন সিদ্ধান্ত লওক।",
    created: "নিৰ্মাণ: বিদ্যুৎ কলিতা",
    foodsAvailable: "বিধ খাদ্য উপলব্ধ",
    databaseError: "ডাটাবেছত সমস্যা",
    databaseFailed: "খাদ্যৰ ডাটাবেছ লোড কৰিব পৰা নগ'ল। অনুগ্ৰহ কৰি পৃষ্ঠা পুনৰ লোড কৰক।",
    food: "খাদ্য",
    grams: "গ্ৰাম",
    remove: "আঁতৰাওক",
    quantityLabel: "গ্ৰামত পৰিমাণ",
    maxQuantity: "সৰ্বাধিক পৰিমাণ ১,০০,০০০ গ্ৰাম।",
    addAtLeastOne: "অনুগ্ৰহ কৰি অন্ততঃ এটা খাদ্য যোগ কৰক।",
    notAvailable: "উপলব্ধ নহয়",
    partiallyAvailable: "আংশিকভাৱে উপলব্ধ",
    incompleteNote: "* কিছুমান বাছনি কৰা খাদ্যৰ এই পুষ্টি উপাদানৰ তথ্য নাই। দেখুওৱা মুঠ মান কেৱল উপলব্ধ তথ্যৰ ওপৰত ভিত্তি কৰি কৰা হৈছে।",
    caloriesLabel: "কেলৰি",
    added: "বিধ খাদ্য যোগ কৰা হৈছে।",
    calculateFirst: "প্ৰথমে পুষ্টিৰ হিচাপ কৰক।",
    incompleteData: "অসম্পূৰ্ণ তথ্য",
    reportTitle: "পুষ্টিৰ প্ৰতিবেদন",
    reportNote: "টোকা: মানসমূহ আনুমানিক আৰু উপলব্ধ খাদ্য ডাটাবেছৰ ওপৰত ভিত্তি কৰি দিয়া হৈছে।",
    educational: "এই প্ৰতিবেদন কেৱল সাধাৰণ শিক্ষামূলক উদ্দেশ্যৰ বাবে।",
    switchLight: "লাইট মোডলৈ সলনি কৰক",
    switchDark: "ডাৰ্ক মোডলৈ সলনি কৰক",
    theme: "থীম সলনি কৰক",
    categoryNames: {
      "All": "সকলো",
      "Fruits": "ফল-মূল",
      "Vegetables": "শাক-পাচলি",
      "Grains": "শস্য",
      "Pulses": "দাইল আৰু মাহজাতীয়",
      "Dairy": "গাখীৰজাতীয়",
      "Protein": "প্ৰটিন",
      "Nuts & Seeds": "বাদাম আৰু গুটি"
    },
    nutrients: {
      calories: "কেলৰি",
      protein: "প্ৰটিন",
      carbs: "কাৰ্ব’হাইড্ৰেট",
      fat: "মুঠ চৰ্বি",
      fibre: "আঁহ",
      sugar: "মুঠ চেনি",
      calcium: "কেলচিয়াম",
      iron: "আইৰণ",
      potassium: "পটাছিয়াম",
      sodium: "ছডিয়াম",
      magnesium: "মেগনেছিয়াম",
      zinc: "জিংক",
      phosphorus: "ফছফৰাছ",
      vitamin_a: "ভিটামিন A",
      vitamin_c: "ভিটামিন C",
      vitamin_d: "ভিটামিন D",
      vitamin_e: "ভিটামিন E",
      vitamin_k: "ভিটামিন K",
      vitamin_b1: "ভিটামিন B1 (থায়ামিন)",
      vitamin_b2: "ভিটামিন B2 (ৰাইবোফ্লেভিন)",
      vitamin_b3: "ভিটামিন B3 (নায়াচিন)",
      vitamin_b6: "ভিটামিন B6",
      vitamin_b9: "ভিটামিন B9 (ফ'লেট)",
      vitamin_b12: "ভিটামিন B12"
    }
  },

  hi: {
    tagline: "अपने भोजन को जानें। पोषण को समझें।",
    eyebrow: "मुफ़्त खाद्य पोषण कैलकुलेटर",
    heroTitle: "जानें आपके भोजन में क्या-क्या है",
    heroText: "खाद्य पदार्थ खोजें, मात्रा दर्ज करें और उनके अनुमानित पोषण मूल्य जानें।",
    addFood: "अपना भोजन जोड़ें",
    enterFoods: "एक या एक से अधिक खाद्य पदार्थ दर्ज करें।",
    loading: "खाद्य सूची लोड हो रही है...",
    searchLabel: "खाद्य पदार्थ खोजें",
    searchPlaceholder: "जैसे Apple, Orange, Tomato, Rice...",
    search: "खोजें",
    all: "सभी",
    fruits: "फल",
    vegetables: "सब्ज़ियाँ",
    grains: "अनाज",
    pulses: "दालें",
    dairy: "डेयरी",
    proteinCategory: "प्रोटीन",
    nuts: "मेवे और बीज",
    searchOrCategory: "खाद्य पदार्थ खोजें या कोई श्रेणी चुनें।",
    noMatch: "कोई मिलता-जुलता खाद्य पदार्थ नहीं मिला। दूसरा नाम आज़माएँ।",
    selectCategory: "खाद्य पदार्थ खोजें या कोई श्रेणी चुनें।",
    noCategory: "इस श्रेणी में अभी कोई खाद्य पदार्थ नहीं है।",
    showing: "दिखाए जा रहे हैं",
    of: "में से",
    results: "परिणाम। अपनी खोज को और स्पष्ट करें।",
    addButton: "＋ भोजन जोड़ें",
    calories: "कैलोरी",
    caloriesUnavailable: "कैलोरी: उपलब्ध नहीं",
    yourFoods: "आपके चुने हुए खाद्य पदार्थ",
    adjustQuantity: "हर खाद्य पदार्थ की मात्रा बदलें।",
    clearAll: "सभी हटाएँ",
    noFoods: "अभी कोई खाद्य पदार्थ नहीं चुना गया है। खोजें और जोड़ें।",
    calculate: "पोषण की गणना करें",
    report: "पोषण रिपोर्ट",
    approximate: "आपके चुने हुए खाद्य पदार्थों के अनुमानित पोषण मूल्य।",
    download: "रिपोर्ट डाउनलोड करें",
    protein: "प्रोटीन",
    carbohydrates: "कार्बोहाइड्रेट",
    totalFat: "कुल वसा",
    fibre: "आहारीय फाइबर",
    sugars: "शर्करा",
    detailed: "पोषक तत्वों की विस्तृत जानकारी",
    nutrient: "पोषक तत्व",
    amount: "मात्रा",
    unit: "इकाई",
    foodBreakdown: "प्रत्येक खाद्य पदार्थ का पोषण",
    disclaimer: "पोषण के मूल्य अनुमानित हैं, प्रयोगशाला में मापे गए नहीं। वास्तविक मूल्य खाद्य पदार्थ की किस्म, ब्रांड, तैयारी और पकाने के तरीके के अनुसार बदल सकते हैं। यह टूल सामान्य शैक्षिक जानकारी के लिए है और पेशेवर आहार या चिकित्सा सलाह का विकल्प नहीं है।",
    about: "इस टूल के बारे में",
    aboutText1: "BIDYUT NUTRIENT EXPLORER आपको रोज़मर्रा के भारतीय, असमिया और अंतरराष्ट्रीय खाद्य पदार्थों की अनुमानित पोषण संरचना समझने में मदद करता है।",
    aboutText2: "खाद्य पदार्थ खोजें, भोजन के पोषण की गणना करें और आवश्यक पोषक तत्वों की जानकारी एक ही जगह पाएँ।",
    footerTagline: "अपने भोजन को जानें। सोच-समझकर चुनाव करें।",
    created: "निर्माता: बिद्युत कलिता",
    foodsAvailable: "खाद्य पदार्थ उपलब्ध",
    databaseError: "डेटाबेस त्रुटि",
    databaseFailed: "खाद्य डेटाबेस लोड नहीं हो सका। कृपया पेज रीफ्रेश करें।",
    food: "खाद्य पदार्थ",
    grams: "ग्राम",
    remove: "हटाएँ",
    quantityLabel: "ग्राम में मात्रा",
    maxQuantity: "अधिकतम मात्रा 1,00,000 ग्राम है।",
    addAtLeastOne: "कृपया कम से कम एक खाद्य पदार्थ जोड़ें।",
    notAvailable: "उपलब्ध नहीं",
    partiallyAvailable: "आंशिक रूप से उपलब्ध",
    incompleteNote: "* चुने गए कुछ खाद्य पदार्थों के लिए इस पोषक तत्व का डेटा उपलब्ध नहीं है। कुल में केवल ज्ञात मान शामिल हैं।",
    caloriesLabel: "कैलोरी",
    added: "खाद्य पदार्थ जोड़े गए।",
    calculateFirst: "कृपया पहले पोषण की गणना करें।",
    incompleteData: "अधूरा डेटा",
    reportTitle: "पोषण रिपोर्ट",
    reportNote: "नोट: मूल्य अनुमानित हैं और उपलब्ध खाद्य डेटाबेस पर आधारित हैं।",
    educational: "यह रिपोर्ट केवल सामान्य शैक्षिक जानकारी के लिए है।",
    switchLight: "लाइट मोड पर जाएँ",
    switchDark: "डार्क मोड पर जाएँ",
    theme: "थीम बदलें",
    categoryNames: {
      "All": "सभी",
      "Fruits": "फल",
      "Vegetables": "सब्ज़ियाँ",
      "Grains": "अनाज",
      "Pulses": "दालें",
      "Dairy": "डेयरी",
      "Protein": "प्रोटीन",
      "Nuts & Seeds": "मेवे और बीज"
    },
    nutrients: {
      calories: "कैलोरी",
      protein: "प्रोटीन",
      carbs: "कार्बोहाइड्रेट",
      fat: "कुल वसा",
      fibre: "आहारीय फाइबर",
      sugar: "कुल शर्करा",
      calcium: "कैल्शियम",
      iron: "आयरन",
      potassium: "पोटैशियम",
      sodium: "सोडियम",
      magnesium: "मैग्नीशियम",
      zinc: "जिंक",
      phosphorus: "फॉस्फोरस",
      vitamin_a: "विटामिन A",
      vitamin_c: "विटामिन C",
      vitamin_d: "विटामिन D",
      vitamin_e: "विटामिन E",
      vitamin_k: "विटामिन K",
      vitamin_b1: "विटामिन B1 (थायमिन)",
      vitamin_b2: "विटामिन B2 (राइबोफ्लेविन)",
      vitamin_b3: "विटामिन B3 (नायसिन)",
      vitamin_b6: "विटामिन B6",
      vitamin_b9: "विटामिन B9 (फोलेट)",
      vitamin_b12: "विटामिन B12"
    }
  }
};

function t(key) {
  return translations[currentLanguage][key] ??
    translations.en[key] ??
    key;
}
function getFoodDisplayName(food) {
    if (currentLanguage === "as" && food.name_as) {
        return food.name_as;
    }

    if (currentLanguage === "hi" && food.name_hi) {
        return food.name_hi;
    }

    return food.name;
}

// -----------------------------------------------------
// NUTRIENT DEFINITIONS
// -----------------------------------------------------

const nutrientDefinitions = [
  { key: "calories", name: "Calories", unit: "kcal" },
  { key: "protein", name: "Protein", unit: "g" },
  { key: "carbs", name: "Carbohydrates", unit: "g" },
  { key: "fat", name: "Total Fat", unit: "g" },
  { key: "fibre", name: "Dietary Fibre", unit: "g" },
  { key: "sugar", name: "Total Sugars", unit: "g" },
  { key: "calcium", name: "Calcium", unit: "mg" },
  { key: "iron", name: "Iron", unit: "mg" },
  { key: "potassium", name: "Potassium", unit: "mg" },
  { key: "sodium", name: "Sodium", unit: "mg" },
  { key: "magnesium", name: "Magnesium", unit: "mg" },
  { key: "zinc", name: "Zinc", unit: "mg" },
  { key: "phosphorus", name: "Phosphorus", unit: "mg" },
  { key: "vitamin_a", name: "Vitamin A", unit: "µg RAE" },
  { key: "vitamin_c", name: "Vitamin C", unit: "mg" },
  { key: "vitamin_d", name: "Vitamin D", unit: "µg" },
  { key: "vitamin_e", name: "Vitamin E", unit: "mg" },
  { key: "vitamin_k", name: "Vitamin K", unit: "µg" },
  { key: "vitamin_b1", name: "Vitamin B1 (Thiamin)", unit: "mg" },
  { key: "vitamin_b2", name: "Vitamin B2 (Riboflavin)", unit: "mg" },
  { key: "vitamin_b3", name: "Vitamin B3 (Niacin)", unit: "mg" },
  { key: "vitamin_b6", name: "Vitamin B6", unit: "mg" },
  { key: "vitamin_b9", name: "Vitamin B9 (Folate)", unit: "µg" },
  { key: "vitamin_b12", name: "Vitamin B12", unit: "µg" }
];

// -----------------------------------------------------
// APPLY LANGUAGE TO STATIC WEBSITE
// -----------------------------------------------------

function applyLanguage(language) {
  if (!translations[language]) language = "en";

  currentLanguage = language;
  document.documentElement.lang = language;
   
  languageSelect.value = language;

  const setText = (selector, value) => {
    const element = document.querySelector(selector);
    if (element) element.textContent = value;
  };

  setText(".brand p", t("tagline"));
  setText(".hero .eyebrow", t("eyebrow"));
  setText(".hero h2", t("heroTitle"));
  setText(".hero p", t("heroText"));

  setText(".search-panel .section-heading h2", t("addFood"));
  setText(".search-panel .section-heading p", t("enterFoods"));

  setText('label[for="foodSearch"]', t("searchLabel"));
  foodSearch.placeholder = t("searchPlaceholder");
  searchBtn.textContent = t("search");

  document.querySelectorAll(".category-btn").forEach(button => {
    button.textContent =
      translations[currentLanguage].categoryNames[
        button.dataset.category
      ] || button.dataset.category;
  });

  setText(".selected-panel .section-heading h2", t("yourFoods"));
  setText(".selected-panel .section-heading p", t("adjustQuantity"));
  clearAllBtn.textContent = t("clearAll");

  calculateBtn.textContent = t("calculate");

  setText("#nutritionSection .section-heading h2", t("report"));
  setText("#nutritionSection .section-heading p", t("approximate"));
  downloadBtn.textContent = t("download");

  const summaryLabels = document.querySelectorAll(".summary-card span");
  const summaryTranslations = [
    t("calories"),
    t("protein"),
    t("carbohydrates"),
    t("totalFat"),
    t("fibre"),
    t("sugars")
  ];

  summaryLabels.forEach((element, index) => {
    if (summaryTranslations[index]) {
      element.textContent = summaryTranslations[index];
    }
  });

  setText(".nutrient-panel h3", t("detailed"));
  setText(".food-breakdown h3", t("foodBreakdown"));

  const tableHeaders = document.querySelectorAll("#nutrientTable thead th");
  [t("nutrient"), t("amount"), t("unit")].forEach((value, index) => {
    if (tableHeaders[index]) tableHeaders[index].textContent = value;
  });

  setText(".about-section h2", t("about"));

  const aboutParagraphs = document.querySelectorAll(".about-section p");
  if (aboutParagraphs[0]) aboutParagraphs[0].textContent = t("aboutText1");
  if (aboutParagraphs[1]) aboutParagraphs[1].textContent = t("aboutText2");

  setText("footer p:nth-of-type(1)", t("footerTagline"));
  setText("footer p:nth-of-type(2)", t("created"));

  themeToggle.setAttribute("aria-label", t("theme"));

  renderFoodResults();
  renderSelectedFoods();

  if (lastReport) {
    renderNutritionReport(lastReport);
  }
}

// -----------------------------------------------------
// LOAD DATABASE
// -----------------------------------------------------

async function loadFoodDatabase() {
  try {
    databaseCount.textContent = t("loading");

    const response = await fetch("data/foods.json");

    if (!response.ok) {
      throw new Error("Could not load food database.");
    }

    const data = await response.json();

    if (!Array.isArray(data)) {
      throw new Error("Food database format is invalid.");
    }

    foods = data.filter(food =>
      food &&
      food.id &&
      food.name &&
      food.category &&
      food.nutrients
    );

    updateDatabaseCount();
    renderFoodResults();

  } catch (error) {
    console.error(error);

    databaseCount.textContent = t("databaseError");
    foodResults.textContent = t("databaseFailed");
  }
}

function updateDatabaseCount() {
  databaseCount.textContent =
    `${foods.length} ${t("foodsAvailable")}`;
}

// -----------------------------------------------------
// SEARCH HELPERS
// -----------------------------------------------------

function normalizeText(value) {
  return String(value || "")
    .toLocaleLowerCase()
    .trim();
}

function matchesFood(food, query) {
  const search = normalizeText(query);

  if (!search) return false;

  const searchableText = [
  food.name,
  food.name_as,
  food.name_hi,
  food.category,
  food.food_type,
  ...(food.aliases || [])
].map(normalizeText);

  return searchableText.some(value =>
    value.includes(search)
  );
}

function findFoodByName(query) {
  const search = normalizeText(query);

  return foods.find(food =>
  normalizeText(food.name) === search ||
  normalizeText(food.name_as) === search ||
  normalizeText(food.name_hi) === search ||
  (food.aliases || []).some(alias =>
    normalizeText(alias) === search
  )
);
}

// -----------------------------------------------------
// SEARCH RESULTS
// -----------------------------------------------------

function renderFoodResults() {
  const query = foodSearch.value.trim();

  let results = foods;

  if (query) {
    results = foods.filter(food =>
      matchesFood(food, query)
    );
  } else if (activeCategory !== "All") {
    results = foods.filter(food =>
      food.category === activeCategory
    );
  } else {
    results = [];
  }

  const visibleResults = results.slice(0, 30);

  foodResults.replaceChildren();

  if (visibleResults.length === 0) {
    const message = document.createElement("p");
    message.className = "empty-message";

    message.textContent = query
      ? t("noMatch")
      : activeCategory === "All"
        ? t("selectCategory")
        : t("noCategory");

    foodResults.appendChild(message);
    return;
  }

  visibleResults.forEach(food => {
    const card = document.createElement("article");
    card.className = "food-card";

    const name = document.createElement("h3");
    name.textContent = getFoodDisplayName(food);

    const category = document.createElement("p");
    category.textContent =
      `${food.category} • ${food.food_type || t("food")}`;

    const calories = document.createElement("p");
    const calorieValue = food.nutrients.calories;

    calories.textContent =
      calorieValue == null
        ? t("caloriesUnavailable")
        : `${t("calories")}: ${calorieValue} kcal / 100 g`;

    const addButton = document.createElement("button");
    addButton.type = "button";
    addButton.textContent = t("addButton");

    addButton.addEventListener("click", () => {
      addFood(food.id);
    });

    card.append(name, category, calories, addButton);
    foodResults.appendChild(card);
  });

  if (results.length > 30) {
    const note = document.createElement("p");
    note.className = "empty-message";
    note.textContent =
      `${t("showing")} 30 ${t("of")} ${results.length} ${t("results")}`;

    foodResults.appendChild(note);
  }
}

// -----------------------------------------------------
// SEARCH SUGGESTIONS
// -----------------------------------------------------

function renderSuggestions() {
  const query = foodSearch.value.trim();

  suggestions.replaceChildren();

  if (query.length < 2) {
    suggestions.style.display = "none";
    return;
  }

  // 1. Show Google Assamese transliteration candidates
  if (["as", "hi"].includes(currentLanguage)) {
    assameseTransliterationCandidates.forEach(candidate => {
      const button = document.createElement("button");

      button.type = "button";
      button.className = "suggestion-item";
      button.textContent = candidate;

      button.addEventListener("click", () => {
        foodSearch.value = candidate;
        assameseTransliterationCandidates = [];
        suggestions.style.display = "none";
        renderFoodResults();
      });

      suggestions.appendChild(button);
    });
  }

  // 2. Show matching foods from the database
  const results = foods
    .filter(food => matchesFood(food, query))
    .slice(0, 6);

  results.forEach(food => {
    const displayName = getFoodDisplayName(food);

    // Avoid duplicate suggestions
    const alreadyShown = Array.from(
      suggestions.children
    ).some(button => button.textContent === displayName);

    if (alreadyShown) return;

    const button = document.createElement("button");

    button.type = "button";
    button.className = "suggestion-item";
    button.textContent = displayName;

    button.addEventListener("click", () => {
      foodSearch.value = displayName;
      assameseTransliterationCandidates = [];
      suggestions.style.display = "none";
      renderFoodResults();
    });

    suggestions.appendChild(button);
  });

  suggestions.style.display =
    suggestions.children.length > 0 ? "block" : "none";
}

// -----------------------------------------------------
// ADD FOOD
// -----------------------------------------------------

function addFood(foodId) {
  const food = foods.find(item => item.id === foodId);

  if (!food) return;

  const existing = selectedFoods.find(item =>
    item.foodId === foodId
  );

  if (existing) {
    existing.quantity += 100;
  } else {
    selectedFoods.push({
      foodId,
      quantity: 100
    });
  }

  renderSelectedFoods();

  nutritionSection.classList.add("hidden");
  lastReport = null;
}

// -----------------------------------------------------
// SELECTED FOOD LIST
// -----------------------------------------------------

function renderSelectedFoods() {
  selectedFoodsContainer.replaceChildren();

  if (!selectedFoods.length) {
    const message = document.createElement("p");
    message.className = "empty-message";
    message.textContent = t("noFoods");

    selectedFoodsContainer.appendChild(message);
    return;
  }

  selectedFoods.forEach((item, index) => {
    const food = foods.find(food =>
      food.id === item.foodId
    );

    if (!food) return;

    const row = document.createElement("div");
    row.className = "selected-food";

    const details = document.createElement("div");

    const name = document.createElement("h4");
    name.textContent = getFoodDisplayName(food);

    const type = document.createElement("small");
    type.textContent =
      `${food.food_type || t("food")} • ${t("grams")}`;

    details.append(name, type);

    const quantity = document.createElement("input");

    quantity.className = "quantity-input";
    quantity.type = "number";
    quantity.min = "0.1";
    quantity.max = "100000";
    quantity.step = "any";
    quantity.value = item.quantity;
    quantity.setAttribute(
      "aria-label",
      `${t("quantityLabel")} ${getFoodDisplayName(food)}`
    );

    quantity.addEventListener("change", () => {
      const value = Number(quantity.value);

      if (!Number.isFinite(value) || value <= 0) {
        quantity.value = item.quantity;
        return;
      }

      if (value > 100000) {
        quantity.value = item.quantity;
        alert(t("maxQuantity"));
        return;
      }

      item.quantity = value;
      invalidateReport();
    });

    const remove = document.createElement("button");

    remove.className = "remove-btn";
    remove.type = "button";
    remove.textContent = t("remove");

    remove.addEventListener("click", () => {
      selectedFoods.splice(index, 1);
      renderSelectedFoods();
      invalidateReport();
    });

    row.append(details, quantity, remove);
    selectedFoodsContainer.appendChild(row);
  });
}

// -----------------------------------------------------
// REPORT INVALIDATION
// -----------------------------------------------------

function invalidateReport() {
  nutritionSection.classList.add("hidden");
  lastReport = null;
}

// -----------------------------------------------------
// NUTRITION CALCULATION
// -----------------------------------------------------

function calculateFoodNutrition(food, quantity) {
  const result = {};

  nutrientDefinitions.forEach(definition => {
    const original = food.nutrients[definition.key];

    if (
      original === null ||
      original === undefined ||
      !Number.isFinite(Number(original))
    ) {
      result[definition.key] = null;
    } else {
      result[definition.key] =
        Number(original) * quantity / 100;
    }
  });

  return result;
}

function calculateTotalNutrition(items) {
  const totals = {};
  const incomplete = {};

  nutrientDefinitions.forEach(definition => {
    totals[definition.key] = 0;
    incomplete[definition.key] = false;
  });

  items.forEach(item => {
    Object.entries(item.nutrition).forEach(([key, value]) => {
      if (value === null) {
        incomplete[key] = true;
      } else {
        totals[key] += value;
      }
    });
  });

  return { totals, incomplete };
}

function formatNumber(value) {
  if (value === null || !Number.isFinite(value)) {
    return t("notAvailable");
  }

  return Number(value.toFixed(2)).toLocaleString(
    currentLanguage === "en" ? "en-IN" : currentLanguage === "as" ? "as-IN" : "hi-IN",
    { maximumFractionDigits: 2 }
  );
}

// -----------------------------------------------------
// CALCULATE REPORT
// -----------------------------------------------------

function calculateNutrition() {
  if (!selectedFoods.length) {
    alert(t("addAtLeastOne"));
    return;
  }

  const items = selectedFoods.map(item => {
    const food = foods.find(food =>
      food.id === item.foodId
    );

    return {
      food,
      quantity: item.quantity,
      nutrition: calculateFoodNutrition(
        food,
        item.quantity
      )
    };
  });

  const { totals, incomplete } =
    calculateTotalNutrition(items);

  lastReport = {
    items,
    totals,
    incomplete
  };

  renderNutritionReport(lastReport);
  nutritionSection.classList.remove("hidden");

  nutritionSection.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

// -----------------------------------------------------
// DISPLAY NUTRITION REPORT
// -----------------------------------------------------

function renderNutritionReport(report) {
  const { totals } = report;

  $("totalCalories").textContent = formatNumber(totals.calories);
  $("totalProtein").textContent = formatNumber(totals.protein);
  $("totalCarbs").textContent = formatNumber(totals.carbs);
  $("totalFat").textContent = formatNumber(totals.fat);
  $("totalFibre").textContent = formatNumber(totals.fibre);
  $("totalSugar").textContent = formatNumber(totals.sugar);

  renderNutrientTable(report);
  renderFoodBreakdown(report);
}

// -----------------------------------------------------
// DETAILED NUTRIENT TABLE
// -----------------------------------------------------

function renderNutrientTable(report) {
  nutrientTableBody.replaceChildren();

  nutrientDefinitions.forEach(definition => {
    const row = document.createElement("tr");

    const name = document.createElement("td");
    name.textContent =
      translations[currentLanguage].nutrients[definition.key] ||
      definition.name;

    const amount = document.createElement("td");
    const value = report.totals[definition.key];

    amount.textContent =
      value === 0 && report.incomplete[definition.key]
        ? t("partiallyAvailable")
        : formatNumber(value);

    if (report.incomplete[definition.key]) {
      amount.textContent += " *";
    }

    const unit = document.createElement("td");
    unit.textContent = definition.unit;

    row.append(name, amount, unit);
    nutrientTableBody.appendChild(row);
  });

  const note = document.createElement("tr");
  const cell = document.createElement("td");

  cell.colSpan = 3;
  cell.textContent = t("incompleteNote");
  cell.style.fontSize = "11px";
  cell.style.color = "var(--muted)";

  note.appendChild(cell);
  nutrientTableBody.appendChild(note);
}

// -----------------------------------------------------
// FOOD-WISE BREAKDOWN
// -----------------------------------------------------

function renderFoodBreakdown(report) {
  foodBreakdown.replaceChildren();

  report.items.forEach(item => {
    const block = document.createElement("div");
    block.className = "breakdown-item";

    const heading = document.createElement("h4");

    heading.textContent =
      `${getFoodDisplayName(item.food)} — ${formatNumber(item.quantity)} ${t("grams")}`;

    const details = document.createElement("p");
    const n = item.nutrition;

    details.textContent =
      `${t("calories")}: ${formatNumber(n.calories)} kcal | ` +
      `${t("protein")}: ${formatNumber(n.protein)} g | ` +
      `${t("carbohydrates")}: ${formatNumber(n.carbs)} g | ` +
      `${t("totalFat")}: ${formatNumber(n.fat)} g | ` +
      `${t("fibre")}: ${formatNumber(n.fibre)} g`;

    block.append(heading, details);
    foodBreakdown.appendChild(block);
  });
}

// -----------------------------------------------------
// DOWNLOAD REPORT
// -----------------------------------------------------

function downloadReport() {
  if (!lastReport) {
    alert(t("calculateFirst"));
    return;
  }

  const report = lastReport;

  const lines = [
    "BIDYUT NUTRIENT EXPLORER",
    t("reportTitle"),
    t("created"),
    "",
    t("yourFoods")
  ];

  report.items.forEach(item => {
    lines.push(
      `${getFoodDisplayName(item.food)}: ${item.quantity} ${t("grams")}`
    );
  });

  lines.push("");
  lines.push(t("report"));

  nutrientDefinitions.forEach(definition => {
    const value = formatNumber(
      report.totals[definition.key]
    );

    const nutrientName =
      translations[currentLanguage].nutrients[definition.key] ||
      definition.name;

    const incomplete =
      report.incomplete[definition.key]
        ? ` (${t("incompleteData")})`
        : "";

    lines.push(
      `${nutrientName}: ${value} ${definition.unit}${incomplete}`
    );
  });

  lines.push("");
  lines.push(t("reportNote"));
  lines.push(t("educational"));

  const blob = new Blob(
    [lines.join("\n")],
    { type: "text/plain;charset=utf-8" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "bidyut-nutrition-report.txt";

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}

// -----------------------------------------------------
// CLEAR SELECTED FOODS
// -----------------------------------------------------

function clearAllFoods() {
  if (!selectedFoods.length) return;

  selectedFoods = [];

  renderSelectedFoods();
  invalidateReport();
}

// -----------------------------------------------------
// CATEGORY FILTERS
// -----------------------------------------------------

document.querySelectorAll(".category-btn").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".category-btn")
      .forEach(item => item.classList.remove("active"));

    button.classList.add("active");
    activeCategory = button.dataset.category;

    foodSearch.value = "";
    suggestions.style.display = "none";

    renderFoodResults();
  });
});

// -----------------------------------------------------
// SEARCH EVENTS
// -----------------------------------------------------

foodSearch.addEventListener("input", () => {
  activeCategory = "All";

  document.querySelectorAll(".category-btn")
    .forEach(item => item.classList.remove("active"));

  const allCategoryButton = document.querySelector(
    '.category-btn[data-category="All"]'
  );

  if (allCategoryButton) {
    allCategoryButton.classList.add("active");
  }

  requestAssameseTransliteration(foodSearch.value);

  renderSuggestions();
  renderFoodResults();
});

searchBtn.addEventListener("click", () => {
  const query = foodSearch.value.trim();

  if (!query) {
    renderFoodResults();
    return;
  }

  const names = query.split(",")
    .map(name => name.trim())
    .filter(Boolean);

  if (names.length > 1) {
    let added = 0;

    names.forEach(name => {
      const food = findFoodByName(name);

      if (food) {
        addFood(food.id);
        added++;
      }
    });

    if (added > 0) {
      foodSearch.value = "";
      suggestions.style.display = "none";
      renderFoodResults();
      alert(`${added} ${t("added")}`);
      return;
    }
  }

  renderFoodResults();
});

foodSearch.addEventListener("keydown", event => {
  if (event.key === "Enter") {
    event.preventDefault();
    searchBtn.click();
  }
});

document.addEventListener("click", event => {
  if (
    !suggestions.contains(event.target) &&
    event.target !== foodSearch
  ) {
    suggestions.style.display = "none";
  }
});

// -----------------------------------------------------
// MAIN BUTTON EVENTS
// -----------------------------------------------------

calculateBtn.addEventListener("click", calculateNutrition);
clearAllBtn.addEventListener("click", clearAllFoods);
downloadBtn.addEventListener("click", downloadReport);

// -----------------------------------------------------
// LANGUAGE SELECTOR
// -----------------------------------------------------

languageSelect.addEventListener("change", () => {
  applyLanguage(languageSelect.value);

  try {
    localStorage.setItem(
      "bidyut-nutrition-language",
      currentLanguage
    );
  } catch (error) {
    console.warn("Language preference could not be saved.");
  }
});

// -----------------------------------------------------
// DARK / LIGHT THEME
// -----------------------------------------------------

function applyTheme(theme) {
  document.body.classList.toggle(
    "dark",
    theme === "dark"
  );

  themeToggle.textContent =
    theme === "dark" ? "☀️" : "🌙";

  themeToggle.setAttribute(
    "aria-label",
    theme === "dark" ? t("switchLight") : t("switchDark")
  );

  try {
    localStorage.setItem("bidyut-nutrition-theme", theme);
  } catch (error) {
    console.warn("Theme preference could not be saved.");
  }
}

themeToggle.addEventListener("click", () => {
  const isDark =
    document.body.classList.contains("dark");

  applyTheme(isDark ? "light" : "dark");
});

try {
  const savedTheme = localStorage.getItem(
    "bidyut-nutrition-theme"
  );

  applyTheme(savedTheme === "dark" ? "dark" : "light");
} catch (error) {
  applyTheme("light");
}

// -----------------------------------------------------
// FOOTER YEAR
// -----------------------------------------------------

$("currentYear").textContent = new Date().getFullYear();

// -----------------------------------------------------
// RESTORE LANGUAGE PREFERENCE
// -----------------------------------------------------

try {
  const savedLanguage = localStorage.getItem(
    "bidyut-nutrition-language"
  );

  applyLanguage(
    translations[savedLanguage] ? savedLanguage : "en"
  );
} catch (error) {
  applyLanguage("en");
}

// -----------------------------------------------------
// START APPLICATION
// -----------------------------------------------------

loadFoodDatabase();
