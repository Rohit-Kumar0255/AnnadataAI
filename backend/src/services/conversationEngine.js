const { DiseaseDiagnosis, CropRecord, RecoveryMonitoring, WeatherAlert } = require('../models');
const agriDataService = require('./agriDataService');
const treatmentService = require('./treatmentService');

const CROP_ALIASES = [
  { crop: 'Tomato', aliases: ['tomato', 'tamatar', 'टमाटर'] },
  { crop: 'Potato', aliases: ['potato', 'aloo', 'आलू'] },
  { crop: 'Apple', aliases: ['apple', 'seb', 'सेब'] },
  { crop: 'Maize', aliases: ['maize', 'corn', 'makka', 'मक्का'] },
  { crop: 'Grape', aliases: ['grape', 'grapes', 'angoor', 'अंगूर'] },
  { crop: 'Pepper (Bell)', aliases: ['bell pepper', 'capsicum', 'shimla mirch', 'शिमला मिर्च'] },
  { crop: 'Strawberry', aliases: ['strawberry', 'स्ट्रॉबेरी'] },
  { crop: 'Peach', aliases: ['peach', 'aadu', 'आड़ू'] },
  { crop: 'Cherry', aliases: ['cherry', 'चेरी'] },
  { crop: 'Orange', aliases: ['orange', 'citrus', 'santra', 'संतरा'] },
  { crop: 'Squash', aliases: ['squash', 'pumpkin', 'kaddu', 'कद्दू'] },
  { crop: 'Soybean', aliases: ['soybean', 'soyabean', 'सोयाबीन'] },
  { crop: 'Blueberry', aliases: ['blueberry', 'ब्लूबेरी'] },
  { crop: 'Raspberry', aliases: ['raspberry', 'रास्पबेरी'] },
  { crop: 'Wheat', aliases: ['wheat', 'गेहूं', 'गेंहू'] },
  { crop: 'Rice', aliases: ['rice', 'paddy', 'चावल', 'धान'] },
  { crop: 'Sugarcane', aliases: ['sugarcane', 'गन्ना'] },
  { crop: 'Cotton', aliases: ['cotton', 'कपास'] },
  { crop: 'Mango', aliases: ['mango', 'आम'] },
  { crop: 'Chickpea', aliases: ['chickpea', 'chana', 'चना'] },
  { crop: 'Mustard', aliases: ['mustard', 'sarson', 'सरसों'] },
  { crop: 'Onion', aliases: ['onion', 'pyaz', 'प्याज'] }
];

function containsTerm(text, term) {
  if (/^[a-z0-9 ]+$/i.test(term)) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
    return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i').test(text);
  }
  return text.includes(term);
}

function getCropFromQuery(text) {
  const query = String(text || '').toLowerCase();
  const matches = CROP_ALIASES
    .flatMap(entry => entry.aliases.map(alias => ({ crop: entry.crop, alias })))
    .filter(entry => containsTerm(query, entry.alias))
    .sort((a, b) => b.alias.length - a.alias.length);
  return matches.length ? matches[0].crop : null;
}

function findTreatmentForQuery(query, cropName, treatments) {
  if (!cropName) return null;
  const cropTreatments = treatments.filter(item =>
    String(item.cropName || '').toLowerCase() === cropName.toLowerCase()
  );
  const queryWords = String(query || '').toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .split(/\s+/)
    .map(word => word.replace(/s$/, ''));
  const markers = new Set(['blight', 'scab', 'rust', 'rot', 'spot', 'mildew', 'mosaic', 'curl', 'wilt', 'virus', 'canker', 'scorch', 'bacterial', 'fungal']);

  let bestMatch = null;
  let bestScore = 0;
  for (const item of cropTreatments) {
    const diseaseName = String(item.diseaseName || '').split('___').pop().replace(/_/g, ' ').toLowerCase();
    const words = diseaseName.split(/[^a-z0-9]+/).filter(word => word.length > 2);
    if (!words.some(word => markers.has(word) && queryWords.includes(word))) continue;
    const score = words.reduce((total, word) =>
      total + (markers.has(word) && queryWords.includes(word) ? 2 : (queryWords.includes(word) ? 1 : 0)), 0
    );
    if (score > bestScore) {
      bestMatch = item;
      bestScore = score;
    }
  }
  return bestScore ? bestMatch : null;
}

/**
 * AnnadataAI - Conversational Engine & Natural Language Understanding
 * Context-aware agricultural assistant supporting Hindi (hi-IN), Marathi (mr-IN), and English (en-IN).
 */
class ConversationEngine {
  constructor() {
    this.supportedLanguages = ['en', 'hi', 'hl', 'mr'];
  }

  /**
   * Detects language from query text or falls back to user preference
   */
  detectLanguage(text, preferredLang = 'en') {
    if (preferredLang === 'hl' || preferredLang === 'mr') return preferredLang;
    // Check for Devanagari script (Hindi / Marathi)
    const devanagariRegex = /[\u0900-\u097F]/;
    if (text && devanagariRegex.test(text)) {
      return 'hi';
    }
    return ['en', 'hi'].includes(preferredLang) ? preferredLang : 'en';
  }

  /**
   * Intent Classification with multilingual keyword matching
   */
  classifyIntent(text) {
    const q = text.toLowerCase();

    // Keep agricultural questions in scope; only reject clearly unrelated topics.
    const outOfScopeKeywords = [
      'crypto', 'bitcoin', 'stock', 'weather in london', 'movie', 'cricket', 'politics'
    ];
    for (const kw of outOfScopeKeywords) {
      if (q.includes(kw)) {
        return { intent: 'out_of_scope', confidence: 0.95, keyword: kw };
      }
    }

    // 2. Recovery / Post-Treatment Follow-up
    if (
      q.includes('after applying treatment') ||
      q.includes('after spraying') ||
      q.includes('after treatment') ||
      q.includes('what should i check') ||
      q.includes('how to know if recovering') ||
      q.includes('healing') ||
      q.includes('recovery') ||
      q.includes('इलाज के बाद') ||
      q.includes('स्प्रे के बाद') ||
      q.includes('दवा डालने के बाद') ||
      q.includes('सुधार कैसे') ||
      q.includes('क्या देखना चाहिए') ||
      q.includes('फवारणीनंतर')
    ) {
      return { intent: 'recovery_inquiry', confidence: 0.92 };
    }

    // 3. Government Schemes / Insurance / Helpline
    if (
      q.includes('scheme') ||
      q.includes('subsidy') ||
      q.includes('pm kisan') ||
      q.includes('pm-kisan') ||
      q.includes('pmfby') ||
      q.includes('fasal bima') ||
      q.includes('insurance') ||
      q.includes('kcc') ||
      q.includes('helpline') ||
      q.includes('soil health card') ||
      q.includes('yojana') ||
      q.includes('yojna') ||
      q.includes('sarkari') ||
      q.includes('bima') ||
      q.includes('योजना') ||
      q.includes('बीमा') ||
      q.includes('सब्सिडी') ||
      q.includes('हेल्पलाइन') ||
      q.includes('किसान कॉल')
    ) {
      return { intent: 'scheme_inquiry', confidence: 0.91 };
    }

    // 4. Varieties / Seeds Inquiry
    if (
      q.includes('variety') ||
      q.includes('varieties') ||
      q.includes('seed') ||
      q.includes('hybrid') ||
      q.includes('arka rakshak') ||
      q.includes('pusa ruby') ||
      q.includes('abhinav') ||
      q.includes('kismein') ||
      q.includes('kism') ||
      q.includes('beej') ||
      q.includes('किस्म') ||
      q.includes('बीज') ||
      q.includes('हाइब्रिड') ||
      q.includes('वाण')
    ) {
      return { intent: 'variety_inquiry', confidence: 0.90 };
    }

    // 5. Fertilizer / Nutrient / Blossom-End Rot Inquiry
    if (
      q.includes('fertilizer') ||
      q.includes('fertiliser') ||
      q.includes('nutrient') ||
      q.includes('npk') ||
      q.includes('urea') ||
      q.includes('dap') ||
      q.includes('potash') ||
      q.includes('calcium') ||
      q.includes('boron') ||
      q.includes('blossom') ||
      q.includes('fertigation') ||
      q.includes('khad') ||
      q.includes('khaad') ||
      q.includes('urvarak') ||
      q.includes('खाद') ||
      q.includes('उर्वरक') ||
      q.includes('पोषण') ||
      q.includes('कैल्शियम') ||
      q.includes('खत')
    ) {
      return { intent: 'fertilizer_inquiry', confidence: 0.90 };
    }

    // 6. Pest & Vector Management (Whitefly, Fruit Borer, Thrips, Leaf Miner)
    if (
      q.includes('pest') ||
      q.includes('insect') ||
      q.includes('whitefly') ||
      q.includes('thrips') ||
      q.includes('mite') ||
      q.includes('borer') ||
      q.includes('caterpillar') ||
      q.includes('leaf miner') ||
      q.includes('aphid') ||
      q.includes('sticky trap') ||
      q.includes('keet') ||
      q.includes('keeda') ||
      q.includes('safed makkhi') ||
      q.includes('illie') ||
      q.includes('सफेद मक्खी') ||
      q.includes('इल्ली') ||
      q.includes('कीट') ||
      q.includes('थ्रिप्स') ||
      q.includes('फल छेदक') ||
      q.includes('माहू')
    ) {
      return { intent: 'pest_inquiry', confidence: 0.91 };
    }

    // 7. Extended Tomato / Solanaceous Conditions (Leaf Curl Virus, Wilt, Septoria)
    if (
      q.includes('leaf curl') ||
      q.includes('tolcv') ||
      q.includes('wilt') ||
      q.includes('fusarium') ||
      q.includes('septoria') ||
      q.includes('virus') ||
      q.includes('मरोड़िया') ||
      q.includes('लीफ कर्ल') ||
      q.includes('उकठा') ||
      q.includes('मुरझा') ||
      q.includes('वायरस') ||
      q.includes('murjha') ||
      q.includes('patta marod')
    ) {
      return { intent: 'extended_disease_inquiry', confidence: 0.90 };
    }

    // 8. Seasonal / Irrigation / Soil Management
    if (
      q.includes('season') ||
      q.includes('kharif') ||
      q.includes('rabi') ||
      q.includes('zaid') ||
      q.includes('irrigation') ||
      q.includes('drip') ||
      q.includes('mulch') ||
      q.includes('soil') ||
      q.includes('mitti') ||
      q.includes('sinchai') ||
      q.includes('paani') ||
      q.includes('fasal rotation') ||
      q.includes('खरीफ') ||
      q.includes('रबी') ||
      q.includes('सिंचाई') ||
      q.includes('मल्चिंग') ||
      q.includes('मिट्टी')
    ) {
      return { intent: 'seasonal_soil_inquiry', confidence: 0.88 };
    }

    // 9. Prevention Inquiry
    if (
      q.includes('prevent') ||
      q.includes('prevention') ||
      q.includes('avoid') ||
      q.includes('रोकथाम') ||
      q.includes('बचाव') ||
      q.includes('सुरक्षा') ||
      q.includes('रोकने') ||
      q.includes('प्रतिबंध') ||
      q.includes('bachav') ||
      q.includes('roktham')
    ) {
      return { intent: 'prevention_inquiry', confidence: 0.90 };
    }

    // 10. Dosage Inquiry
    if (
      q.includes('dosage') ||
      q.includes('dose') ||
      q.includes('how much') ||
      q.includes('quantity') ||
      q.includes('मात्रा') ||
      q.includes('कितनी दवा') ||
      q.includes('कितना डालना') ||
      q.includes('प्रमाण') ||
      q.includes('matra') ||
      q.includes('kitni dawa') ||
      q.includes('kitna spray')
    ) {
      return { intent: 'dosage_inquiry', confidence: 0.90 };
    }

    // 11. Treatment / Cure Inquiry
    if (
      q.includes('treat') ||
      q.includes('treatment') ||
      q.includes('cure') ||
      q.includes('medicine') ||
      q.includes('fungicide') ||
      q.includes('spray') ||
      q.includes('दवा') ||
      q.includes('उपचार') ||
      q.includes('कीटनाशक') ||
      q.includes('फफूंदनाशक') ||
      q.includes('छिड़काव') ||
      q.includes('औषध') ||
      q.includes('dawa') ||
      q.includes('ilaaj') ||
      q.includes('upchar')
    ) {
      return { intent: 'treatment_inquiry', confidence: 0.88 };
    }

    // 12. Symptom / Disease Identification Inquiry
    if (
      q.includes('yellow') ||
      q.includes('spot') ||
      q.includes('spots') ||
      q.includes('drying') ||
      q.includes('dry') ||
      q.includes('blight') ||
      q.includes('rot') ||
      q.includes('curl') ||
      q.includes('dying') ||
      q.includes('rust') ||
      q.includes('scab') ||
      q.includes('mildew') ||
      q.includes('mosaic') ||
      q.includes('canker') ||
      q.includes('daag') ||
      q.includes('peele patte') ||
      q.includes('sukh rahe') ||
      q.includes('murjha rahe') ||
      q.includes('पीले') ||
      q.includes('धब्बे') ||
      q.includes('सूख') ||
      q.includes('झुलसा') ||
      q.includes('सड़न') ||
      q.includes('मुड़') ||
      q.includes('काले') ||
      q.includes('ठिपके')
    ) {
      return { intent: 'symptom_inquiry', confidence: 0.85 };
    }

    // 13. Weather / Climate Inquiry
    if (
      q.includes('weather') ||
      q.includes('rain') ||
      q.includes('humidity') ||
      q.includes('temperature') ||
      q.includes('fungal risk') ||
      q.includes('mausam') ||
      q.includes('barish') ||
      q.includes('baarish') ||
      q.includes('nami') ||
      q.includes('मौसम') ||
      q.includes('बारिश') ||
      q.includes('तापमान') ||
      q.includes('नमी') ||
      q.includes('हवामान')
    ) {
      return { intent: 'weather_inquiry', confidence: 0.90 };
    }

    // 14. Photo Capture Guidance
    if (
      q.includes('photo') ||
      q.includes('camera') ||
      q.includes('upload') ||
      q.includes('image') ||
      q.includes('फोटो') ||
      q.includes('कैमरा') ||
      q.includes('तस्वीर')
    ) {
      return { intent: 'photo_guidance', confidence: 0.88 };
    }

    // 15. Greeting / General Help
    if (
      q.includes('hello') ||
      q.includes('hi') ||
      q.includes('namaste') ||
      q.includes('help') ||
      q.includes('नमस्ते') ||
      q.includes('मदद') ||
      q.includes('सहायता') ||
      q.includes('राम राम') ||
      q.includes('नमस्कार')
    ) {
      return { intent: 'greeting', confidence: 0.95 };
    }

    return { intent: 'general_inquiry', confidence: 0.60 };
  }

  /**
   * Fetches full historical context for a farmer
   */
  async getFarmerContext(farmerId) {
    if (!farmerId) return null;

    try {
      const latestDiagnosis = await DiseaseDiagnosis.findOne({ farmerId })
        .sort({ createdAt: -1 })
        .populate('cropRecordId', 'plotName cropType variety');

      let latestRecovery = null;
      if (latestDiagnosis) {
        latestRecovery = await RecoveryMonitoring.findOne({ diagnosisId: latestDiagnosis._id })
          .sort({ checkpointNumber: -1 });
      }

      const activeCrops = await CropRecord.find({ farmerId, status: 'active' }).limit(3);

      return {
        hasDiagnosis: !!latestDiagnosis,
        latestDiagnosis,
        latestRecovery,
        activeCrops
      };
    } catch (err) {
      console.warn('[CONVERSATION ENGINE] Context retrieval warning:', err.message);
      return null;
    }
  }

  /**
   * Strips markdown and special characters for natural Text-To-Speech (TTS)
   */
  generateSpeakableText(markdownText) {
    return markdownText
      .replace(/[*_#`~]/g, '')
      .replace(/•/g, ', ')
      .replace(/\n+/g, '. ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  buildCropAwareReply(cropName, intent, treatment, lang) {
    const isHindi = lang === 'hi' || lang === 'mr';
    const crop = cropName || (isHindi ? 'आपकी फसल' : 'your crop');
    const diseaseIntents = [
      'symptom_inquiry', 'extended_disease_inquiry', 'prevention_inquiry',
      'dosage_inquiry', 'treatment_inquiry'
    ];

    if (treatment && diseaseIntents.includes(intent)) {
      const name = treatment.commonNameEn || treatment.commonName || treatment.diseaseName;
      const symptoms = (treatment.symptoms || []).slice(0, 3).map(item => `• ${item}`).join('\n');
      const organic = treatment.organicRemedy || {};
      const chemical = treatment.chemicalRemedy || {};
      if (isHindi) {
        return `🌱 **${crop} — ${name} ke liye verified guidance:**\n\n` +
          `• **Lakshan:** ${symptoms || 'Lakshan ko photo se verify karein.'}\n` +
          `• **Jaivik upay:** ${organic.formulation || 'Field sanitation aur monitoring karein.'} ${organic.dosage || ''}\n` +
          `• **Chemical option:** ${chemical.chemicalName || 'Specific option listed nahi hai.'} ${chemical.dosage || ''}\n` +
          `• **Safety:** Label follow karein, protective gear pehnein aur harvest se pehle ${treatment.withdrawalDays || 0} din ka PHI follow karein.`;
      }
      return `🌱 **${crop} — verified guidance for ${name}:**\n\n` +
        `• **Symptoms to check:** ${symptoms || 'Confirm symptoms with a clear crop photo.'}\n` +
        `• **Organic option:** ${organic.formulation || 'Use field sanitation and regular scouting.'} ${organic.dosage || ''}\n` +
        `• **Chemical option:** ${chemical.chemicalName || 'No specific option is listed.'} ${chemical.dosage || ''}\n` +
        `• **Safety:** Follow the product label, wear protective gear, and observe the ${treatment.withdrawalDays || 0}-day pre-harvest interval.`;
    }

    if (intent === 'fertilizer_inquiry') {
      return isHindi
        ? `🌿 **${crop} ke nutrition ke liye:** Pehle soil test karayein; dose crop, soil, growth stage aur irrigation ke hisaab se badalti hai. Soil-test recommendation ke mutabik N-P-K dein, organic matter badhayein, aur bina test ke extra urea ya micronutrient na daalein. Crop stage, district aur soil report share karein to main zyada relevant guidance de sakta hoon.`
        : `🌿 **Nutrition for ${crop}:** Start with a soil test. Fertilizer rates depend on crop, soil, growth stage, and irrigation. Follow the soil-test recommendation for N-P-K, build organic matter, and avoid extra urea or micronutrients without a diagnosis. Share the crop stage, district, and soil report for more relevant guidance.`;
    }

    if (intent === 'variety_inquiry') {
      return isHindi
        ? `${crop} ki variety chunne ke liye apna state/district, season aur paani ki availability batayein. Certified seed aur apne area ke liye recommended variety ko preference dein; ek hi variety har region ke liye best nahi hoti.`
        : `To choose a ${crop} variety, share your state/district, season, and water availability. Prefer certified seed and varieties recommended for your area; one variety is not best for every region.`;
    }

    if (intent === 'pest_inquiry' || intent === 'symptom_inquiry' || intent === 'extended_disease_inquiry') {
      return isHindi
        ? `🔎 ${crop} ki problem identify karne ke liye affected plant ka clear photo, symptoms kab shuru hue, crop stage aur district share karein. Tab tak affected plants ko mark karein, field ko regularly inspect karein, aur bina pest/disease confirm kiye pesticide spray na karein.`
        : `🔎 To identify the issue in ${crop}, share a clear photo, when symptoms began, crop stage, and district. Meanwhile, mark affected plants, inspect the field regularly, and avoid pesticide sprays until the pest or disease is confirmed.`;
    }

    if (intent === 'prevention_inquiry') {
      return isHindi
        ? `🛡️ ${crop} ke liye clean/certified seed, sahi spacing, field sanitation, crop rotation aur waterlogging se bachav par dhyan dein. Regular scouting se problem jaldi pakad mein aati hai.`
        : `🛡️ For ${crop}, use clean/certified seed, suitable spacing, field sanitation, crop rotation, and good drainage. Regular scouting helps catch problems early.`;
    }

    if (intent === 'weather_inquiry') {
      return isHindi
        ? `🌦️ Weather aur spray/irrigation planning ke liye apna district, crop aur agle kuch din ka forecast batayein. Barish ya tez hawa mein spray na karein; paudhon ki nami aur mitti ki condition dekhkar irrigation plan karein.`
        : `🌦️ Share your district, crop, and the forecast period for weather-based spray or irrigation planning. Avoid spraying during rain or strong winds, and plan irrigation based on soil moisture and crop needs.`;
    }

    return isHindi
      ? `🌾 ${crop} ke baare mein main kheti, beej, mitti, khaad, sinchai, rog/keet, mausam aur yojnaon par madad kar sakta hoon. Apna specific sawaal, crop stage aur district batayein.`
      : `🌾 I can help with ${crop}, including cultivation, seed, soil, fertilizer, irrigation, pests and diseases, weather, and schemes. Share your specific question, crop stage, and district.`;
  }

  buildHinglishReply({ intent, cropName, treatment, userDistrict }) {
    const crop = cropName || 'aapki fasal';
    const diseaseIntents = [
      'symptom_inquiry', 'extended_disease_inquiry', 'prevention_inquiry',
      'dosage_inquiry', 'treatment_inquiry'
    ];

    if (intent === 'out_of_scope') {
      return `Main farming aur kheti se jude sawalon mein help karta hoon. Crypto, movies ya politics jaise non-farming topics mere scope mein nahi hain. Aap apni fasal, mitti, khaad, sinchai, rog/keet, mausam ya sarkari yojna ke baare mein pooch sakte hain.`;
    }
    if (intent === 'greeting') {
      return `Namaste Kisan Bhai! 🙏 Main aapka AnnadataAI Kisan Sahayak hoon. Aap 14 supported crops ke rog, pest management, soil health, khaad, irrigation, seed varieties, weather, crop planning, recovery aur government schemes ke baare mein pooch sakte hain. Wheat, rice aur dusri faslon ke general farming sawal bhi pooch sakte hain. Apna crop, district aur crop stage batayein.`;
    }
    if (intent === 'scheme_inquiry') {
      return `🏛️ Sarkari farming schemes ke liye PM-KISAN, PMFBY Fasal Bima, Kisan Credit Card aur PMKSY irrigation support check karein. Eligibility aur application process state ke hisaab se badal sakte hain, isliye official portal ya local Krishi Vigyan Kendra (KVK) se confirm karein. Kisan Call Centre: **1800-180-1551**.`;
    }
    if (intent === 'weather_inquiry') {
      return `🌦️ ${userDistrict} ke weather ko dekhkar irrigation ya spray plan karein. Barish ya tez hawa ke dauran spray na karein; high humidity mein fasal ko subah inspect karein. Agar aap crop aur agle kuch din ka forecast share karein, main uske hisaab se planning tips de sakta hoon.`;
    }
    if (treatment && diseaseIntents.includes(intent)) {
      const symptoms = (treatment.symptoms || []).slice(0, 2).join(' ');
      const organic = treatment.organicRemedy || {};
      const chemical = treatment.chemicalRemedy || {};
      return `🌱 **${crop} — ${treatment.commonNameHl || treatment.commonNameEn || treatment.diseaseName}:**\n\n` +
        `• **Lakshan:** ${symptoms || 'Photo se symptoms verify karein.'}\n` +
        `• **Jaivik option:** ${organic.formulation || 'Field sanitation aur regular scouting.'} ${organic.dosage || ''}\n` +
        `• **Chemical option:** ${chemical.chemicalName || 'Specific chemical option listed nahi hai.'} ${chemical.dosage || ''}\n` +
        `• Spray se pehle product label, PPE aur ${treatment.withdrawalDays || 0}-day harvest waiting period (PHI) zaroor follow karein.`;
    }
    if (intent === 'fertilizer_inquiry') {
      return `🌿 ${crop} ke liye pehle soil test karayein. N-P-K ki matra crop, mitti aur growth stage par depend karti hai; soil report ke mutabik khaad dein, organic matter badhayein, aur bina test ke extra urea/micronutrients avoid karein. Crop stage aur district share karein to main advice narrow down karunga.`;
    }
    if (intent === 'pest_inquiry') {
      return `🐛 Pehle pest ko identify karein: leaf ke neeche check karein, affected plants mark karein aur sticky traps/field sanitation jaise IPM steps use karein. Crop, pest ka photo, district aur crop stage bhejein; bina confirm kiye pesticide ya dose recommend karna safe nahi hai.`;
    }
    if (intent === 'symptom_inquiry' || intent === 'extended_disease_inquiry') {
      return `🔎 ${crop} mein issue identify karne ke liye affected plant ka clear photo, symptoms kab shuru hue, crop stage aur district share karein. Tab tak affected plants mark karein aur bina disease confirm kiye spray na karein.`;
    }
    if (intent === 'seasonal_soil_inquiry') {
      return `🌦️ Sowing aur irrigation ka sahi time crop, season, soil aur local forecast par depend karta hai. Soil test karayein, drainage maintain karein aur irrigation ko mitti ki nami ke hisaab se adjust karein. Crop, district aur season batayein to main specific plan banaunga.`;
    }
    if (intent === 'photo_guidance') {
      return `📸 Fasal ki clear photo daylight mein lein: poora affected leaf aur close-up dono bhejein, blur/flash se bachein, aur crop ka naam, district, crop stage aur symptoms kab shuru hue batayein.`;
    }
    if (intent === 'recovery_inquiry') {
      return `🌿 Treatment ke 3–5 din baad naye leaves, lesion badhna rukna, aur wilting mein sudhar check karein. Product label par diya harvest waiting period follow karein. Same plant ka follow-up photo 7 din baad compare karna useful hoga.`;
    }
    if (intent === 'variety_inquiry') {
      return `${crop} ki variety select karne se pehle apna state/district, season, paani aur market preference dekhein. Certified seed aur local agriculture university/KVK ki recommendation ko preference dein; variety ka naam batao to main available crop data ke hisaab se compare karunga.`;
    }
    if (intent === 'prevention_inquiry') {
      return `🛡️ ${crop} mein prevention ke liye certified seed/planting material, crop rotation, field sanitation, sahi spacing aur drainage maintain karein. Regular scouting se rog/keet ko early stage par pakda ja sakta hai.`;
    }
    if (intent === 'dosage_inquiry' || intent === 'treatment_inquiry') {
      return `${crop} ke liye exact dawa ya dose batane se pehle rog/keet confirm hona zaroori hai. Crop ka naam, symptoms/photo, stage aur district share karein. Tab tak product label follow karein, PPE pehnein aur bina diagnosis ke spray mix na karein.`;
    }
    return `Main sirf tamatar tak limited nahi hoon 🌾 Aap 14 supported crops ke alawa wheat, rice aur dusri faslon ki general kheti ke baare mein bhi pooch sakte hain—soil test, khaad, irrigation, rog/keet, season, beej, mausam ya schemes. Apna crop, district aur exact sawaal bhejein.`;
  }

  /**
   * Core Context-Aware Response Generation
   */
  async processQuery({ text, farmerId, userDistrict = 'Nashik', language = 'en' }) {
    const lang = this.detectLanguage(text, language);
    const { intent, keyword } = this.classifyIntent(text);
    const context = await this.getFarmerContext(farmerId);

    const lower = text.toLowerCase();
    const queryCrop = getCropFromQuery(text);
    const contextCrop = context?.latestDiagnosis?.cropName
      || context?.latestDiagnosis?.cropRecordId?.cropType
      || context?.activeCrops?.[0]?.cropType
      || null;
    const contextIntent = [
      'recovery_inquiry', 'prevention_inquiry', 'dosage_inquiry',
      'treatment_inquiry', 'symptom_inquiry', 'extended_disease_inquiry'
    ].includes(intent);
    const cropName = queryCrop || (contextIntent ? contextCrop : null);
    const treatments = treatmentService.getStaticTreatments();
    const matchedTreatment = findTreatmentForQuery(lower, cropName, treatments);
    const useDiagnosisContext = !matchedTreatment
      && contextIntent
      && context?.hasDiagnosis
      && context.latestDiagnosis
      && (!queryCrop || queryCrop.toLowerCase() === String(contextCrop || '').toLowerCase());
    const targetDisease = matchedTreatment
      ? matchedTreatment.diseaseName
      : (useDiagnosisContext ? context.latestDiagnosis.diseaseName : null);
    const treatment = targetDisease
      ? treatments.find(item => item.diseaseName === targetDisease) || null
      : null;

    const weatherAlerts = await WeatherAlert.find({
      district: new RegExp(`^${userDistrict}$`, 'i'),
      isActive: true
    }).sort({ createdAt: -1 });
    const activeAlert = weatherAlerts[0] || null;

    let responseText = '';
    const referencedContext = {
      cropType: cropName || null,
      diseaseName: targetDisease,
      recentSeverity: context?.latestDiagnosis?.severityAssessment?.severityPercentage || null,
      district: userDistrict
    };

    // ==========================================
    // Intent-Driven Response Generation
    // ==========================================

    if (intent === 'out_of_scope') {
      if (lang === 'hi' || lang === 'mr') {
        responseText = `मैं AnnadataAI पर खेती और कृषि से जुड़े सवालों में मदद करता हूँ। '${keyword}' खेती से जुड़ा विषय नहीं है, इसलिए इस पर भरोसेमंद जवाब नहीं दे पाऊँगा। आप फसल, मिट्टी, खाद, सिंचाई, रोग/कीट, मौसम या सरकारी योजनाओं के बारे में पूछ सकते हैं।`;
      } else {
        responseText = `I focus on farming and agriculture. '${keyword}' is outside the validated scope of my farming assistant, so I cannot provide a reliable answer on it. Ask me about crops, soil, fertilizer, irrigation, pests and diseases, weather, or government schemes.`;
      }
    } else if (intent === 'greeting') {
      const cropList = agriDataService.getSupportedCrops().map(crop => crop.nameEn).join(', ');
      if (lang === 'mr') {
        responseText = `नमस्कार शेतकरी बांधव! 🙏 मी तुमचा **अन्नदाता किसान सहायक (AnnadataAI)** आहे.\n\nतुम्ही मला पिकांचे रोग व कीड, माती, बियाणे, खत, सिंचन, हवामान, पीक नियोजन आणि सरकारी योजना याबद्दल विचारू शकता.`;
      } else if (lang === 'hi') {
        responseText = `नमस्ते किसान भाई! 🙏 मैं आपका **अन्नदाता किसान सहायक (AnnadataAI)** हूँ।\n\nमैं ${cropList} सहित 14 फसलों की जानकारी, और गेहूं, धान व दूसरी फसलों की सामान्य खेती में मदद कर सकता हूँ।\n\nआप मुझसे **रोग/कीट**, मिट्टी, बीज व किस्में, खाद, सिंचाई, मौसम, फसल योजना और **सरकारी योजनाओं** के बारे में पूछ सकते हैं। सही सलाह के लिए फसल, जिला और फसल की अवस्था भी बताएं।`;
      } else {
        responseText = `Namaste Kisan Bhai! 🙏 I am your **AnnadataAI Kisan Sahayak**.\n\nI can help with diagnosis and care for ${cropList}, plus general farming questions about wheat, rice, and other crops.\n\nAsk about **crop diseases and pests**, soil health, seeds and varieties, fertilizer, irrigation, weather, crop planning, recovery, or **government schemes**. Include your crop, district, and crop stage for more relevant guidance.`;
      }
    } else if (cropName && cropName.toLowerCase() !== 'tomato' && intent !== 'scheme_inquiry') {
      responseText = this.buildCropAwareReply(cropName, intent, treatment, lang);
    } else if (!cropName && [
      'variety_inquiry', 'fertilizer_inquiry', 'pest_inquiry',
      'extended_disease_inquiry', 'symptom_inquiry', 'prevention_inquiry',
      'dosage_inquiry', 'treatment_inquiry', 'seasonal_soil_inquiry',
      'recovery_inquiry', 'weather_inquiry'
    ].includes(intent)) {
      responseText = this.buildCropAwareReply(null, intent, null, lang);
    } else if (intent === 'scheme_inquiry') {
      const schemes = agriDataService.getSchemes();
      if (lang === 'hi' || lang === 'mr') {
        responseText = `🏛️ **प्रमुख सरकारी कृषि योजनाएं एवं किसान हेल्पलाइन:**\n\n` +
          schemes.map((s, i) => `${i + 1}. **${s.nameHi} (${s.name}):** ${s.benefit}`).join('\n\n') +
          `\n\n📞 **तुरंत सहायता:** किसी भी फसल समस्या या बीमा जानकारी के लिए टोल-फ्री किसान कॉल सेंटर **1800-180-1551** पर कॉल करें।`;
      } else {
        responseText = `🏛️ **Key Indian Government Agricultural Schemes & Helplines:**\n\n` +
          schemes.map((s, i) => `${i + 1}. **${s.name}:** ${s.benefit} *(Eligibility: ${s.eligibility})*`).join('\n\n') +
          `\n\n📞 **24x7 Toll-Free Kisan Call Centre:** Dial **1800-180-1551** for local language agricultural support.`;
      }
    } else if (intent === 'variety_inquiry') {
      const varieties = agriDataService.getVarieties();
      if (lang === 'hi' || lang === 'mr') {
        responseText = `🌱 **टमाटर की उन्नत एवं रोग-प्रतिरोधी किस्में (ICAR & हाइब्रिड):**\n\n` +
          varieties.slice(0, 5).map(v => `• **${v.name}** (${v.developer}): उपज **${v.yieldPerAcre}** | अवधि: ${v.durationDays} | विशेषता: ${v.resistance}`).join('\n') +
          `\n\n💡 *सलाह:* यदि आपके क्षेत्र में पत्ती मरोड़िया (ToLCV) या उकठा रोग अधिक आता है, तो ICAR-IIHR की **Arka Rakshak** या **Arka Samrat** किस्म सबसे बेहतर है।`;
      } else {
        responseText = `🌱 **Recommended High-Yield & Disease-Tolerant Tomato Varieties:**\n\n` +
          varieties.slice(0, 5).map(v => `• **${v.name}** (${v.developer}): Yield **${v.yieldPerAcre}** | Duration: ${v.durationDays} | Traits: ${v.resistance}`).join('\n') +
          `\n\n💡 *Tip:* For regions prone to Leaf Curl Virus (ToLCV) and Bacterial Wilt, **Arka Rakshak** and **Arka Samrat** offer triple disease resistance.`;
      }
    } else if (intent === 'fertilizer_inquiry') {
      const stages = agriDataService.getFertigationSchedule();
      const blossomRot = agriDataService.getExtendedDiseases().find(d => d.id === 'tomato_blossom_end_rot');
      if (lower.includes('blossom') || lower.includes('calcium') || lower.includes('कैल्शियम') || lower.includes('सड़न')) {
        if (lang === 'hi' || lang === 'mr') {
          responseText = `🍅 **ब्लॉसम एंड रॉट / फल के नीचे काला धब्बा (कैल्शियम की कमी):**\n\n` +
            `• **कारण:** मिट्टी में कैल्शियम की कमी और अनियमित सिंचाई।\n` +
            `• **तुरंत उपचार:** **Calcium Nitrate @ 5 ग्राम/लीटर** पानी में मिलाकर पत्तों व फलों पर 10 दिन के अंतराल पर 2 बार छिड़काव करें।\n` +
            `• **सिंचाई प्रबंधन:** नियमित टपक सिंचाई (Drip) चलाएं और अमोनियम/यूरिया खाद अधिक न डालें।`;
        } else {
          responseText = `🍅 **Blossom-End Rot & Calcium Nutrition Management:**\n\n` +
            `• **Cause:** ${blossomRot.pathogen}.\n` +
            `• **Immediate Action:** ${blossomRot.chemicalControl}\n` +
            `• **Prevention:** ${blossomRot.prevention}`;
        }
      } else if (lang === 'hi' || lang === 'mr') {
        responseText = `🌿 **टमाटर के लिए अवस्था-वार खाद एवं NPK फर्टिगेशन शेड्यूल:**\n\n` +
          stages.map(st => `• **${st.stageHi}:** ${st.npkTarget}\n  ${st.recommendations[0]}`).join('\n\n') +
          `\n\n⚠️ *सावधानी:* कैल्शियम नाइट्रेट को कभी भी सल्फेट (00:00:50) या फॉस्फेट (12:61:00) खाद के साथ एक टैंक में न मिलाएं।`;
      } else {
        responseText = `🌿 **Stage-Wise Tomato Fertilizer & Drip Fertigation Schedule:**\n\n` +
          stages.map(st => `• **${st.stage}:** **${st.npkTarget}** — ${st.recommendations[0]}`).join('\n\n') +
          `\n\n⚠️ *Mixing Rule:* Never mix Calcium Nitrate with Sulphate or Phosphate fertilizers in the same drip tank.`;
      }
    } else if (intent === 'pest_inquiry') {
      const pests = agriDataService.getPests();
      let matchedPest = pests[0];
      if (lower.includes('borer') || lower.includes('caterpillar') || lower.includes('इल्ली') || lower.includes('छेदक')) {
        matchedPest = pests[1];
      } else if (lower.includes('miner') || lower.includes('सुरंग')) {
        matchedPest = pests[2];
      } else if (lower.includes('thrip') || lower.includes('mite') || lower.includes('थ्रिप्स') || lower.includes('मकड़ी')) {
        matchedPest = pests[3];
      }

      if (lang === 'hi' || lang === 'mr') {
        responseText = `🐛 **${matchedPest.nameHi} (${matchedPest.scientificName}) नियंत्रण गाइड:**\n\n` +
          `• **लक्षण:** ${matchedPest.damageSymptoms}\n` +
          `• **आर्थिक क्षति स्तर (ETL):** ${matchedPest.etl}\n` +
          `• **जैविक नियंत्रण:** ${matchedPest.organicControl}\n` +
          `• **रासायनिक नियंत्रण:** ${matchedPest.chemicalControl}\n` +
          `• **प्रतीक्षा अवधि (PHI):** फल तुड़ाई से कम से कम **${matchedPest.phiDays} दिन** पहले छिड़काव बंद करें।`;
      } else {
        responseText = `🐛 **ICAR Integrated Management for ${matchedPest.name} (${matchedPest.scientificName}):**\n\n` +
          `• **Damage Symptoms:** ${matchedPest.damageSymptoms}\n` +
          `• **Threshold (ETL):** ${matchedPest.etl}\n` +
          `• **Organic / Trap Control:** ${matchedPest.organicControl}\n` +
          `• **Chemical Control:** ${matchedPest.chemicalControl}\n` +
          `• **Pre-Harvest Interval (PHI):** Observe **${matchedPest.phiDays} days** before harvesting.`;
      }
    } else if (intent === 'extended_disease_inquiry') {
      const ext = agriDataService.getExtendedDiseases();
      let targetExt = ext[0]; // Leaf curl default
      if (lower.includes('wilt') || lower.includes('fusarium') || lower.includes('उकठा') || lower.includes('मुरझा')) {
        targetExt = ext[2];
      } else if (lower.includes('septoria')) {
        targetExt = ext[1];
      }

      if (lang === 'hi' || lang === 'mr') {
        responseText = `🔬 **${targetExt.nameHi} (${targetExt.name}) प्रबंधन:**\n\n` +
          `• **रोगजनक:** ${targetExt.pathogen}\n` +
          `• **मुख्य लक्षण:** ${targetExt.symptoms.slice(0, 2).join(' ')}\n` +
          `• **जैविक नियंत्रण:** ${targetExt.organicControl}\n` +
          `• **रासायनिक उपचार:** ${targetExt.chemicalControl}\n` +
          `• **रोकथाम:** ${targetExt.prevention}`;
      } else {
        responseText = `🔬 **${targetExt.name} Management Guide:**\n\n` +
          `• **Pathogen:** ${targetExt.pathogen}\n` +
          `• **Key Symptoms:** ${targetExt.symptoms.slice(0, 2).join(' ')}\n` +
          `• **Organic Control:** ${targetExt.organicControl}\n` +
          `• **Chemical Control:** ${targetExt.chemicalControl}\n` +
          `• **Prevention:** ${targetExt.prevention}`;
      }
    } else if (intent === 'seasonal_soil_inquiry') {
      const cal = agriDataService.getSeasonalCalendar();
      if (lang === 'hi' || lang === 'mr') {
        responseText = `📅 **मौसमी फसल कैलेंडर व सिंचाई सलाह:**\n\n` +
          cal.map(c => `• **${c.seasonHi}:** बुवाई/रोपाई: ${c.sowingWindow}\n  प्रमुख जोखिम: ${c.keyRisks}\n  सुझाव: ${c.tips}`).join('\n\n');
      } else {
        responseText = `📅 **Seasonal Tomato Calendar & Soil/Irrigation Best Practices:**\n\n` +
          cal.map(c => `• **${c.season}:** Sowing: ${c.sowingWindow} | Key Risks: ${c.keyRisks} | Tip: ${c.tips}`).join('\n\n');
      }
    } else if (intent === 'recovery_inquiry') {
      const plotName = context?.latestDiagnosis?.cropRecordId?.plotName || 'your tomato plot';

      if (lang === 'hi' || lang === 'mr') {
        responseText = `🌿 **उपचार के बाद क्या जांचें (सुधार निगरानी दिशानिर्देश):**\n\n` +
          `1. **नए पत्तों का निरीक्षण:** 3 से 5 दिनों के बाद पौधे के ऊपरी हिस्से में आने वाले नए पत्तों पर ध्यान दें। यदि नए पत्ते हरे और धब्बा-रहित हैं, तो दवा असर कर रही है।\n` +
          `2. **पुराने धब्बों का सूखना:** रोगग्रस्त धब्बों के किनारे पीले पड़ने से रुकने चाहिए और धब्बे सूखे (कागजी) दिखने चाहिए।\n` +
          `3. **फंगस की वृद्धि रुकना:** पत्तों के नीचे सफेद या काले रंग की फफूंद का बढ़ना बंद होना चाहिए।\n` +
          `4. **रिकवरी ट्रैकर में फोटो जोड़ें:** 7वें दिन अपने खेत (${plotName}) से उसी जगह का फोटो खींचकर AnnadataAI के 'सुधार ट्रैकर' में अपलोड करें ताकि रोग में आई कमी (Delta %) की पुष्टि हो सके।\n\n` +
          `⏳ *ध्यान दें:* स्प्रे के बाद कम से कम ${treatment ? treatment.withdrawalDays : 7} दिनों की प्रतीक्षा अवधि (PHI) का पालन करें।`;
      } else {
        responseText = `🌿 **What to Check After Applying Treatment (Recovery Monitoring Guide):**\n\n` +
          `1. **Inspect New Foliage:** After 3 to 5 days, observe the youngest upper leaves. If new leaves emerge vibrant green and spot-free, the fungicide is working effectively.\n` +
          `2. **Lesion Desiccation:** Existing spots should stop expanding. Yellow chlorotic halos should halt, and lesions should appear dry and papery rather than water-soaked.\n` +
          `3. **Sporulation Arrest:** White or dark fungal sporulation underneath leaves must cease completely.\n` +
          `4. **Upload Follow-Up Checkpoint:** On Day 7, take a follow-up photo from ${plotName} and upload it to the 'Recovery Tracker' in AnnadataAI to calculate the objective severity reduction delta (ΔS).\n\n` +
          `⏳ *Pre-Harvest Interval (PHI):* Observe the ${treatment ? treatment.withdrawalDays : 7}-day waiting period before picking fruit for market.`;
      }
    } else if (intent === 'prevention_inquiry') {
      if (lang === 'hi' || lang === 'mr') {
        responseText = `🛡️ **${treatment ? treatment.commonName : 'टमाटर फसल'} से बचाव एवं रोकथाम के उपाय:**\n\n` +
          `• **टपक सिंचाई (Drip Irrigation):** कभी भी ऊपर से फव्वारा सिंचाई न करें, क्योंकि पानी की बूंदों से फंगल बीजाणु एक पौधे से दूसरे पौधे में फैलते हैं।\n` +
          `• **निचले पत्तों की छंटाई:** जमीन को छूने वाले निचले 30 सेमी के पत्तों को हटा दें (Pruning) ताकि हवा का संचार बना रहे।\n` +
          `• **मल्चिंग का उपयोग:** जमीन पर सिल्वर-ब्लैक प्लास्टिक मल्च या पुआल बिछाएं ताकि मिट्टी में मौजूद रोगजनक पत्तों पर न उछलें।\n` +
          `• **फसल चक्र:** टमाटर के बाद सोलेनेसी कुल (आलू, बैंगन) की फसल न लगाएं। कम से कम 2 साल मक्का या दलहनी फसलें लगाएं।\n` +
          `• **जैविक सुरक्षा:** मौसम में नमी बढ़ने पर ट्राइकोडर्मा (Trichoderma harzianum @ 5g/L) का एहतियाती छिड़काव करें।`;
      } else {
        responseText = `🛡️ **Prevention & Cultural Control for ${treatment ? treatment.commonName : 'Tomato Crops'}:**\n\n` +
          `• **Drip Irrigation Only:** Avoid overhead sprinkler watering; splashing water droplets disseminate fungal and bacterial spores rapidly.\n` +
          `• **Lower Leaf Pruning:** Prune the lower 30cm of senescent foliage touching the soil to eliminate soil-contact pathways and improve canopy aeration.\n` +
          `• **Soil Mulching:** Apply silver-black reflective plastic mulch or clean paddy straw to halt rain-splash inoculum transmission.\n` +
          `• **Crop Rotation:** Rotate fields with non-solanaceous crops (maize, pulses, or cereals) for 2 to 3 seasons.\n` +
          `• **Preventive Bioprotection:** Spray Trichoderma harzianum @ 5g/L during early vegetative stages when overcast weather persists.`;
      }
    } else if (intent === 'dosage_inquiry' || intent === 'treatment_inquiry') {
      if (treatment) {
        if (lang === 'hi' || lang === 'mr') {
          responseText = `💊 **${treatment.commonName} के लिए ICAR प्रमाणित उपचार एवं सही मात्रा:**\n\n` +
            `🍃 **जैविक / प्राकृतिक उपचार:**\n` +
            `• फॉर्मूलेशन: ${treatment.organicRemedy.formulation}\n` +
            `• मात्रा (Dosage): **${treatment.organicRemedy.dosage}**\n` +
            `• तरीका: सुबह के समय पत्तों के दोनों तरफ पूरी तरह तर करते हुए छिड़काव करें।\n\n` +
            `🧪 **रासायनिक उपचार (रोग बढ़ने की स्थिति में):**\n` +
            `• दवा का नाम: **${treatment.chemicalRemedy.chemicalName}**\n` +
            `• मात्रा (Dosage): **${treatment.chemicalRemedy.dosage}**\n` +
            `• ब्रांड नाम: ${(treatment.chemicalRemedy.brandNames || []).join(', ')}\n` +
            `• छिड़काव अंतराल: हर ${treatment.chemicalRemedy.sprayIntervalDays} दिनों में (अधिकतम ${treatment.chemicalRemedy.maxApplications} बार)।\n\n` +
            `⏳ **प्रतीक्षा अवधि (PHI):** दवा छिड़कने के बाद **${treatment.withdrawalDays} दिन** तक फल न तोड़ें।\n` +
            `⚠️ *सुरक्षा निर्देश:* छिड़काव के समय दस्ताने और मास्क पहनें। तेज धूप में छिड़काव न करें।`;
        } else {
          responseText = `💊 **ICAR Verified Treatments & Exact Dosages for ${treatment.commonName}:**\n\n` +
            `🍃 **Organic & Biological Control:**\n` +
            `• Formulation: ${treatment.organicRemedy.formulation}\n` +
            `• Dosage: **${treatment.organicRemedy.dosage}**\n` +
            `• Application: Foliar spray ensuring complete coverage of leaf undersides.\n\n` +
            `🧪 **Chemical Fungicide Control:**\n` +
            `• Active Chemical: **${treatment.chemicalRemedy.chemicalName}**\n` +
            `• Dilution Dosage: **${treatment.chemicalRemedy.dosage}**\n` +
            `• Commercial Brands: ${(treatment.chemicalRemedy.brandNames || []).join(', ')}\n` +
            `• Spray Interval: Every ${treatment.chemicalRemedy.sprayIntervalDays} days (Max ${treatment.chemicalRemedy.maxApplications} applications).\n\n` +
            `⏳ **Pre-Harvest Interval (PHI):** Maintain a **${treatment.withdrawalDays}-day waiting period** before harvest.\n` +
            `⚠️ *Safety Precaution:* Wear protective mask and gloves. Never spray during peak noon heat (>35°C).`;
        }
      } else {
        responseText = lang === 'hi' || lang === 'mr'
          ? `इस रोग के लिए विशिष्ट रासायनिक नुस्खा प्रणाली में उपलब्ध नहीं है। कृपया अन्नदाता एआई के 'विशेषज्ञ समीक्षा' विकल्प का उपयोग करें या नजदीकी कृषि केंद्र से संपर्क करें।`
          : `Specific dosage instructions are not verified for this query. Please request human agronomist review in the AnnadataAI portal to avoid crop toxicity.`;
      }
    } else if (intent === 'symptom_inquiry') {
      if (lang === 'hi' || lang === 'mr') {
        responseText = `🔍 **टमाटर के पत्तों पर पीले धब्बे या सूखने के संभावित कारण:**\n\n` +
          `1. **अगेती झुलसा (Early Blight):** यदि पत्तों पर गोल-गोल छल्लेदार (Target-board) भूरे-काले धब्बे हैं और उनके चारों ओर पीला घेरा है, तो यह अर्ली ब्लाइट फंगस हो सकता है।\n` +
          `2. **जीवाणु धब्बा (Bacterial Spot):** यदि धब्बे छोटे (1-3 मिमी), गहरे काले और पानी से भीगे हुए दिखते हैं, तो यह बैक्टीरियल इन्फेक्शन है।\n` +
          `3. **पछेती झुलसा (Late Blight):** यदि पत्ते तेजी से गीले होकर काले पड़ रहे हैं और पत्तियों के नीचे सफेद फफूंद दिख रही है, तो यह गंभीर पछेती झुलसा है।\n\n` +
          `📸 **सुझाव:** सही पुष्टि के लिए अभी अपने फोन से प्रभावित पत्ते का एक साफ फोटो लें और AnnadataAI के **'स्कैन क्रॉप'** पेज पर अपलोड करें।`;
      } else {
        responseText = `🔍 **Common Causes of Yellow Spots & Drying on Tomato Leaves:**\n\n` +
          `1. **Early Blight (Alternaria solani):** Characterized by concentric target-like dark rings starting on older lower foliage, surrounded by a distinct yellow chlorotic halo.\n` +
          `2. **Bacterial Leaf Spot (Xanthomonas spp.):** Small (1-3mm) dark brown water-soaked lesions that cause leaves to scorch and drop prematurely.\n` +
          `3. **Late Blight (Phytophthora infestans):** Rapidly expanding greenish-black water-soaked patches with white cottony sporulation on the underside during humid weather.\n\n` +
          `📸 **Action Recommended:** For an exact scientific diagnosis, take a sharp, close-up photograph of the leaf in daylight and submit it on the **'Scan Crop'** page. AnnadataAI will diagnose the pathogen with 93.8% accuracy and quantify infected leaf area.`;
      }
    } else if (intent === 'weather_inquiry') {
      if (activeAlert) {
        if (lang === 'hi' || lang === 'mr') {
          responseText = `🌦 **${activeAlert.district} जिले के लिए मौसम एवं फफूंद जोखिम चेतावनी:**\n\n` +
            `• तापमान: ${activeAlert.temperature}°C | सापेक्ष आर्द्रता: ${activeAlert.humidity}%\n` +
            `• फंगल संक्रमण जोखिम स्तर: **${activeAlert.fungalRiskLevel.toUpperCase()}**\n\n` +
            `📢 **सलाह:** ${activeAlert.alertMessage}\n\n` +
            `🚜 **कार्य योजना:** ${activeAlert.actionableAdvice}`;
        } else {
          responseText = `🌦 **Agrometeorological Disease Warning for ${activeAlert.district}:**\n\n` +
            `• Ambient Temperature: ${activeAlert.temperature}°C | Relative Humidity: ${activeAlert.humidity}%\n` +
            `• Fungal Sporulation Risk: **${activeAlert.fungalRiskLevel.toUpperCase()}**\n\n` +
            `📢 **Advisory:** ${activeAlert.alertMessage}\n\n` +
            `🚜 **Actionable Step:** ${activeAlert.actionableAdvice}`;
        }
      } else {
        responseText = lang === 'hi' || lang === 'mr'
          ? `🌤 वर्तमान में ${userDistrict} क्षेत्र में मौसम की निगरानी सक्रिय है। आर्द्रता 75% से अधिक होने पर सुबह के समय निचली पत्तियों का नियमित निरीक्षण करें और डैशबोर्ड पर लाइव माइक्रोक्लाइमेट जोखिम देखें।`
          : `🌤 Live microclimate monitoring is active for ${userDistrict}. Keep checking lower foliage in the morning whenever humidity exceeds 75%, and view real-time Wallin Blight alerts on your Farmer Dashboard.`;
      }
    } else if (intent === 'photo_guidance') {
      if (lang === 'hi' || lang === 'mr') {
        responseText = `📸 **साफ और सही फोटो खींचने के 4 सुनहरे नियम:**\n\n` +
          `1. **दूरी:** फोन के कैमरे को प्रभावित पत्ते से 15 से 20 सेमी की दूरी पर रखें।\n` +
          `2. **फोकस:** स्क्रीन पर पत्ते के धब्बे वाले हिस्से को टच करके फोकस शार्प करें।\n` +
          `3. **रोशनी:** सुबह या दोपहर बाद की प्राकृतिक धूप में फोटो लें। तेज फ्लैश या गहरे साये से बचें।\n` +
          `4. **एक पत्ता:** फ्रेम में केवल एक मुख्य रोगग्रस्त पत्ता रखें ताकि एआई मॉडल बारीकी से जांच सके।`;
      } else {
        responseText = `📸 **4 Golden Rules for Quality Leaf Photography:**\n\n` +
          `1. **Distance:** Hold your phone camera 15 to 25 cm from the affected foliage.\n` +
          `2. **Sharp Focus:** Tap on the screen directly over the lesion area to lock optical focus.\n` +
          `3. **Natural Daylight:** Capture during early morning or late afternoon daylight; avoid camera flash or dark shadows.\n` +
          `4. **Single Leaf Focus:** Keep a single affected leaf centered against a neutral background.`;
      }
    } else {
      if (lang === 'hi' || lang === 'mr') {
        responseText = `मैं खेती से जुड़े कई विषयों में मदद कर सकता हूँ:\n` +
          `• 14 supported फसलों के रोग पहचान और उपचार की जानकारी\n` +
          `• गेहूं, धान और दूसरी फसलों के लिए सामान्य खेती सलाह\n` +
          `• मिट्टी, खाद, सिंचाई, बीज, कीट नियंत्रण, मौसम और फसल योजना\n` +
          `• सरकारी योजनाएं और फसल बीमा\n\nअपनी फसल, जिला, फसल की अवस्था और सवाल का थोड़ा विवरण दें।`;
      } else {
        responseText = `I can help with many farming topics:\n` +
          `• Disease identification and treatment guidance for 14 supported crops\n` +
          `• General cultivation advice for wheat, rice, and other crops\n` +
          `• Soil health, fertilizer, irrigation, seeds, pest management, weather, and crop planning\n` +
          `• Government schemes and crop insurance\n\nShare the crop, district, growth stage, and a few details about your question.`;
      }
    }

    if (lang === 'hl') {
      responseText = this.buildHinglishReply({ intent, cropName, treatment, userDistrict });
    }

    const speakableText = this.generateSpeakableText(responseText);

    return {
      success: true,
      query: text,
      language: lang,
      intent,
      reply: responseText,
      speakableText,
      referencedContext
    };
  }
}

module.exports = new ConversationEngine();
