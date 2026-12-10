const { TreatmentRecord } = require('../models');

/**
 * Authoritative Multi-Crop Agricultural Knowledge Base for AnnadataAI
 * Covers all 38 trained classes across 14 crops (Tomato, Potato, Apple, Maize,
 * Grape, Pepper (Bell), Strawberry, Peach, Cherry, Orange, Squash, Soybean,
 * Blueberry, Raspberry), aligned with ICAR / NHB / SAU Integrated Pest Management.
 */

const CORE_TOMATO_RECORDS = [
  {
    cropName: 'Tomato',
    diseaseName: 'Tomato___healthy',
    diseaseClassId: 36,
    commonName: 'Healthy Tomato Crop / स्वस्थ टमाटर फसल प्रबंधन',
    commonNameEn: 'Healthy Tomato Crop',
    commonNameHi: 'स्वस्थ टमाटर फसल प्रबंधन',
    commonNameHl: 'Swasth Tamatar Fasal',
    pathogen: 'None (Healthy vegetative and reproductive tissue)',
    scientificName: 'Solanum lycopersicum L.',
    symptoms: [
      'Vibrant green, turgid foliage with normal pinnate venation.',
      'Active floral initiation with bright yellow corolla.',
      'Sturdy vascular stem structure without necrotic lesions, water-soaking, or wilt symptoms.',
      'Firm green fruit development free from blossom-end rot or spots.'
    ],
    causes: [
      'Optimal agronomic management with balanced soil fertility.',
      'Absence of fungal, bacterial, and viral foliar pathogens.',
      'Adequate root aeration and regulated drip moisture regime.'
    ],
    environmentalConditions: 'Optimal diurnal temperature range of 21-28°C daytime, 15-20°C nighttime; relative humidity 50-70%; well-drained loamy soil with pH 6.0-7.0.',
    organicRemedy: {
      formulation: 'Panchagavya (3%) or Cold-water Seaweed Extract (Ascophyllum nodosum 2ml/L) or Pseudomonas fluorescens (1% WP)',
      dosage: 'Panchagavya: 30ml/L of clean water; Seaweed Extract: 2ml/L; Pseudomonas: 5g/L',
      applicationMethod: 'Foliar spray to foliage and drip fertigation to induce Systemic Acquired Resistance (SAR)',
      frequency: 'Every 15-20 days during active vegetative and early flowering phases'
    },
    chemicalRemedy: {
      chemicalName: 'Water-Soluble N-P-K 19:19:19 + Chelated Micronutrient Formulation (Zn, B, Fe)',
      brandNames: ['Mahadhan 19:19:19', 'Multiplex Tomato Special', 'IFFCO WSF 19:19:19'],
      dosage: 'Water-Soluble Fertilizer: 4.0-5.0 g/L; Chelated Micronutrients: 1.5 g/L',
      applicationMethod: 'Foliar nutrition spray during early morning hours',
      sprayIntervalDays: 14,
      maxApplications: 4
    },
    culturalPractices: [
      'Maintain regular drip irrigation schedule (avoid excessive moisture fluctuations that trigger blossom-end rot).',
      'Deploy yellow sticky traps (15-20 traps/acre) and blue sticky traps (10 traps/acre) for vector monitoring.',
      'Maintain reflective silver-black plastic mulch to suppress weeds and conserve soil moisture.',
      'Perform regular staking and trellis training to keep foliage above ground level.'
    ],
    preventiveMeasures: [
      'Inspect field weekly for early presence of sucking pests (whiteflies, thrips, aphids).',
      'Conduct soil testing prior to transplanting to adjust basal fertilizer dosages.',
      'Ensure field drainage channels are clear before monsoon shower fronts.'
    ],
    safetyPrecautions: [
      'Avoid excess nitrogenous fertilizer (urea) application which induces excessive succulent growth susceptible to fungal infection.',
      'Spray nutrients in early morning or late afternoon to prevent foliar scorching.'
    ],
    withdrawalDays: 0,
    icarReference: 'ICAR-IIHR Good Agricultural Practices (GAP) for Tomato Production in India (Technical Bulletin No. 38)',
    sourceUrl: 'https://iihr.res.in/package-practices-tomato',
    verificationDate: new Date('2026-11-20')
  },
  {
    cropName: 'Tomato',
    diseaseName: 'Tomato___early_blight',
    diseaseClassId: 35,
    commonName: 'Early Blight / अगेती झुलसा रोग',
    commonNameEn: 'Tomato Early Blight',
    commonNameHi: 'टमाटर अगेती झुलसा रोग',
    commonNameHl: 'Tamatar Early Blight (Ageti Jhulsa)',
    pathogen: 'Alternaria solani (Ellis & Martin) Jones & Grout',
    scientificName: 'Alternaria solani',
    symptoms: [
      'Target-board concentric dark brown to black rings on older, lower leaves.',
      'Expanding necrotic spots surrounded by a pronounced chlorotic yellow halo.',
      'Collar rot and sunken dark cankers on stems of young transplants.',
      'Dark, leathery, sunken, concentric lesions at the fruit stem-end attachment.'
    ],
    causes: [
      'Infection by airborne and rain-splashed conidia of Alternaria solani.',
      'Overwintering mycelium and conidia persisting in infected solanaceous crop residues.',
      'Secondary spread via infected tools, splashing irrigation water, and wind currents.'
    ],
    environmentalConditions: 'Warm diurnal temperatures between 24-30°C coupled with intermittent wet periods, morning dew, or frequent light rainfall (relative humidity >= 70%).',
    organicRemedy: {
      formulation: 'Trichoderma harzianum (2% WP) foliar suspension + Neem Seed Kernel Extract (NSKE 5%)',
      dosage: 'Trichoderma harzianum: 5g/L; NSKE: 50ml/L (or Cold-Pressed Neem Oil 10,000 ppm @ 3ml/L)',
      applicationMethod: 'Thorough foliar wash ensuring lower older foliage is fully covered, plus root collar drench',
      frequency: 'Every 10-14 days during cloudy or humid conditions'
    },
    chemicalRemedy: {
      chemicalName: 'Mancozeb 75% WP (Protectant) OR Azoxystrobin 18.2% + Difenoconazole 11.4% SC (Systemic Curative)',
      brandNames: ['Dithane M-45', 'Indofil M-45', 'Amistar Top', 'Nativo 75 WG'],
      dosage: 'Mancozeb: 2.0-2.5 g/L (1.0 kg/acre in 400-500L water) OR Amistar Top: 1.0 ml/L',
      applicationMethod: 'Fine droplet hydraulic knapsack spray ensuring thorough wetting of lower canopy',
      sprayIntervalDays: 10,
      maxApplications: 3
    },
    culturalPractices: [
      'Prune lower 15-20 cm of senescent leaves touching the soil after fruit set to eliminate inoculum source.',
      'Implement 2 to 3-year crop rotation with non-solanaceous crops (maize, sorghum, pulses).',
      'Use paddy straw or silver-black plastic mulch to prevent soil-splash inoculum transfer.',
      'Stake vines securely to improve canopy ventilation and accelerate foliage drying.'
    ],
    preventiveMeasures: [
      'Treat seeds before sowing with Trichoderma viride @ 4g/kg seed or Thiram @ 3g/kg seed.',
      'Avoid late-afternoon overhead irrigation that prolongs nocturnal leaf wetness.',
      'Deep summer ploughing to bury pathogen-bearing infected crop stubble.'
    ],
    safetyPrecautions: [
      'Alternate fungicide chemical classes (FRAC codes: M03 Contact Mancozeb with 11+3 QoI/DMI) to prevent resistance.',
      'Wear protective mask, goggles, and gloves during fungicide preparation.',
      'Observe pre-harvest waiting interval (PHI) before picking tomatoes for consumption.'
    ],
    withdrawalDays: 7,
    icarReference: 'ICAR-IIHR Vegetable Crop Protection Compendium; TNAU Agritech Crop Protection Portal (Tomato Diseases)',
    sourceUrl: 'http://agritech.tnau.ac.in/crop_protection/crop_prot_crop%20diseases_veg_tomato_1.html',
    verificationDate: new Date('2026-11-20')
  },
  {
    cropName: 'Tomato',
    diseaseName: 'Tomato___late_blight',
    diseaseClassId: 37,
    commonName: 'Late Blight / पछेती झुलसा रोग',
    commonNameEn: 'Tomato Late Blight',
    commonNameHi: 'टमाटर पछेती झुलसा रोग',
    commonNameHl: 'Tamatar Late Blight (Pacheti Jhulsa)',
    pathogen: 'Phytophthora infestans (Mont.) de Bary (Oomycete)',
    scientificName: 'Phytophthora infestans',
    symptoms: [
      'Large, irregular, water-soaked greenish-black lesions expanding rapidly across foliage.',
      'Delicate white downy/cottony sporulation on leaf undersides and margins during humid mornings.',
      'Rapid blighting, blackening, and petiole collapse with distinctive decaying vegetation odor.',
      'Firm, greasy, rough golden-brown to dark brown water-soaked rot on green and ripe fruits.'
    ],
    causes: [
      'Infection by asexual sporangia and motile biflagellate zoospores of Phytophthora infestans.',
      'Survival in infected volunteer tomato/potato crops, cull piles, and solanaceous weed hosts.',
      'Rapid air-current dispersal of sporangia across contiguous farming clusters during rain fronts.'
    ],
    environmentalConditions: 'Cool temperatures between 12-22°C coupled with high relative humidity (>= 85-90%), prolonged leaf wetness, persistent cloud cover, and morning fog.',
    organicRemedy: {
      formulation: 'Bordeaux Mixture (1.0%) or Copper Oxychloride 50% WP (Bio-permissible protective wash)',
      dosage: 'Bordeaux Mixture: 10g copper sulphate + 10g slaked lime per 1 litre of water (1%); Copper Oxychloride: 3.0 g/L',
      applicationMethod: 'Preventive protective canopy wash immediately before cool overcast or rainy weather fronts arrive',
      frequency: 'Every 5-7 days under continuous overcast or cool drizzly conditions'
    },
    chemicalRemedy: {
      chemicalName: 'Metalaxyl-M 4% + Mancozeb 64% WP (Ridomil Gold) OR Cymoxanil 8% + Mancozeb 64% WP (Curzate M8) OR Dimethomorph 50% WP',
      brandNames: ['Ridomil Gold 68 WG', 'Curzate M8', 'Acrobat 50 WP', 'Sectin 60 WG'],
      dosage: 'Ridomil Gold: 2.5 g/L (1.0 kg/acre in 400L water) OR Curzate M8: 2.5 g/L OR Acrobat: 1.0 g/L',
      applicationMethod: 'High-pressure uniform spray covering all stems, buds, leaves, and fruit clusters',
      sprayIntervalDays: 7,
      maxApplications: 2
    },
    culturalPractices: [
      'Strictly avoid overhead sprinkler irrigation; convert to low-pressure ground drip irrigation.',
      'Maintain wide spacing (90 cm between rows, 60 cm between plants) for rapid canopy aeration.',
      'Promptly uproot severely infected plants, bag them in the field, and bury or incinerate away from fields.',
      'Never dump culled tomato or potato fruits near water channels or farm boundaries.'
    ],
    preventiveMeasures: [
      'Scout fields daily during periods of high Wallin Blight Units (temperatures 15-20°C with RH > 85%).',
      'Use certified pathogen-free nursery transplants raised under insect-proof net houses.',
      'Destroy solanaceous weed hosts in field bunds and drainage ditches.'
    ],
    safetyPrecautions: [
      'Late blight causes total crop destruction within 72 hours under favorable weather; do not delay spray once alerts trigger.',
      'Do not exceed maximum recommended applications of systemic phenylamide fungicides (Metalaxyl) to prevent resistance.',
      'Strictly observe the 14-day pre-harvest interval for systemic combinations.'
    ],
    withdrawalDays: 14,
    icarReference: 'ICAR-Central Potato Research Institute (CPRI) & ICAR-IIHR Emergency Management of Solanaceous Late Blight',
    sourceUrl: 'https://cpri.icar.gov.in/late-blight-management-guidelines',
    verificationDate: new Date('2026-11-20')
  },
  {
    cropName: 'Tomato',
    diseaseName: 'Tomato___bacterial_spot',
    diseaseClassId: 34,
    commonName: 'Bacterial Leaf Spot / जीवाणु धब्बा रोग',
    commonNameEn: 'Tomato Bacterial Leaf Spot',
    commonNameHi: 'टमाटर जीवाणु धब्बा रोग',
    commonNameHl: 'Tamatar Bacterial Spot (Jivanu Dhabba)',
    pathogen: 'Xanthomonas campestris pv. vesicatoria / Xanthomonas perforans',
    scientificName: 'Xanthomonas perforans',
    symptoms: [
      'Small (1-3 mm), dark brown to black circular water-soaked spots on leaves.',
      'Spots frequently exhibit a distinct translucent or chlorotic yellow halo.',
      'Lesions coalesce causing severe foliar blighting, tearing, and premature defoliation.',
      'Raised, blister-like scabby circular spots with dark brown centers on green and ripening fruits.'
    ],
    causes: [
      'Seed-borne and crop residue-borne bacterial pathogen Xanthomonas.',
      'Entry into host tissue through natural openings (stomata, hydathodes) and micro-wounds.',
      'Dissemination by driving rain splash, wind-blown sand abrasions, overhead irrigation, and field handling.'
    ],
    environmentalConditions: 'Warm temperatures between 25-32°C combined with high ambient relative humidity (>= 80%), frequent rainfall, or driving winds and morning dew.',
    organicRemedy: {
      formulation: 'Hot-Water Seed Treatment + Pseudomonas fluorescens (1% WP) bio-agent foliar spray',
      dosage: 'Seed treatment: 50°C water bath for 25 minutes; Pseudomonas: 10g/L (2.5 kg/ha in 500L water)',
      applicationMethod: 'Foliar spray with fine nozzle ensuring complete coverage of leaf abaxial surfaces',
      frequency: 'Every 7-10 days starting at transplanting or at onset of warm monsoon showers'
    },
    chemicalRemedy: {
      chemicalName: 'Copper Oxychloride 50% WP + Streptocycline (Streptomycin sulphate 90% + Tetracycline hydrochloride 10% IP) OR Kasugamycin 3% SL',
      brandNames: ['Blitox 50 WP', 'Cupramar', 'Streptocycline IP', 'Kasu-B 3% SL'],
      dosage: 'Copper Oxychloride: 2.5 g/L + Streptocycline: 0.1 g/L (1.0 g per 10 litres water) OR Kasugamycin: 2.0 ml/L',
      applicationMethod: 'High-volume knapsack spray in calm, windless early morning conditions',
      sprayIntervalDays: 10,
      maxApplications: 3
    },
    culturalPractices: [
      'Strictly avoid walking, pruning, or spraying in fields while foliage is wet with rain or dew.',
      'Practice minimum 2-year crop rotation with non-host crops (maize, sorghum, millets).',
      'Disinfect pruning knives, stakes, and crates using 10% household bleach (sodium hypochlorite).',
      'Immediately pull out and burn early diseased volunteer seedlings.'
    ],
    preventiveMeasures: [
      'Source certified disease-free seeds or perform hot-water seed treatment before germination.',
      'Utilize drip irrigation exclusively; eliminate overhead sprinkler water splash.',
      'Maintain adequate balanced potassium nutrition to enhance epidermal cell wall resistance.'
    ],
    safetyPrecautions: [
      'Do not apply copper sprays during extreme temperature (>35°C) or under intense sunlight to prevent leaf scorch.',
      'Wear protective mask and gloves when measuring and dissolving Streptocycline.',
      'Maintain the 7-day pre-harvest waiting interval before harvesting tomato fruits.'
    ],
    withdrawalDays: 7,
    icarReference: 'ICAR-IIHR Extension Bulletin No. 44 "Management of Bacterial Diseases in Solanaceous Vegetables"; CIBRC Approved Pesticide Formulations',
    sourceUrl: 'https://iihr.res.in/publication/bacterial-spot-tomato-management',
    verificationDate: new Date('2026-11-20')
  }
];

function makeMultiCropEntry({
  id, crop, key, en, hi, hl, pathogen, sci, symp, weather, org, chem, brands, dose, cultural, phi = 7, ref = 'ICAR / NHB Crop Protection Package of Practices'
}) {
  const isHealthy = key.endsWith('___healthy');
  return {
    cropName: crop,
    diseaseName: key,
    diseaseClassId: id,
    commonName: `${en} / ${hi}`,
    commonNameEn: en,
    commonNameHi: hi,
    commonNameHl: hl,
    pathogen: pathogen || (isHealthy ? 'None (Healthy plant tissue)' : 'Plant Pathogen'),
    scientificName: sci || crop,
    symptoms: symp,
    causes: isHealthy ? ['Balanced nutrition, drip moisture, and proactive monitoring'] : [`Infection driven by ${pathogen || 'pathogen'} under favorable weather`],
    environmentalConditions: weather,
    organicRemedy: {
      formulation: org.form || (isHealthy ? 'Vermiwash (10%) / Neem Oil preventive spray' : 'Neem Oil 10,000 ppm + Trichoderma viride'),
      dosage: org.dose || (isHealthy ? '5 ml/L foliar feed' : 'Neem Oil: 3 ml/L; Trichoderma: 5 g/L'),
      applicationMethod: org.method || 'Uniform foliar spray in early morning covering both leaf surfaces',
      frequency: org.freq || (isHealthy ? 'Every 15 days' : 'Every 7–10 days')
    },
    chemicalRemedy: {
      chemicalName: chem,
      brandNames: brands || ['Standard Registered Brands'],
      dosage: dose,
      applicationMethod: isHealthy ? 'Foliar nutrition spray during active growth' : 'Uniform hydraulic knapsack spray on affected foliage',
      sprayIntervalDays: isHealthy ? 15 : 10,
      maxApplications: isHealthy ? 4 : 3
    },
    culturalPractices: cultural,
    preventiveMeasures: [
      'Inspect orchard/field weekly for early leaf spots or sucking pests.',
      'Use certified disease-free seedlings/planting material and proper field drainage.'
    ],
    safetyPrecautions: [
      'Wear protective gloves and mask while spraying; avoid spraying in midday heat (>34°C).',
      `Strictly observe the ${phi}-day pre-harvest waiting interval (PHI) before picking produce.`
    ],
    withdrawalDays: phi,
    icarReference: ref,
    sourceUrl: 'https://icar.org.in',
    verificationDate: new Date('2026-12-08')
  };
}

const EXTENDED_MULTI_CROP_SPECS = [
  {
    id: 0, crop: 'Apple', key: 'Apple___Apple_scab', en: 'Apple Scab', hi: 'सेब का स्कैब (पपड़ी रोग)', hl: 'Seb ka Scab Rog',
    pathogen: 'Venturia inaequalis (Fungus)', sci: 'Venturia inaequalis',
    symp: ['Olive-green velvety spots turning dark brown to corky scabs on leaves and fruits.', 'Early leaf drop and cracked, deformed apples.'],
    weather: 'Cool wet spring weather (15–22°C) with prolonged leaf wetness after rain.',
    org: { form: 'Lime Sulphur / Wettable Sulphur 80% WP + Fallen leaf urea digestion', dose: 'Wettable Sulphur: 2.5 g/L' },
    chem: 'Captan 50% WP OR Dodine 65% WP OR Mancozeb 75% WP', brands: ['Captaf', 'Syllit', 'Dithane M-45'], dose: 'Captan: 2.5 g/L OR Dodine: 1.0 g/L',
    cultural: ['Collect and compost/spray 5% urea on fallen autumn leaves to destroy overwintering spores.', 'Prune dense canopy branches for better sunlight and airflow.'],
    phi: 14, ref: 'ICAR-CITH Srinagar Apple IPM Spray Schedule'
  },
  {
    id: 1, crop: 'Apple', key: 'Apple___Black_rot', en: 'Apple Black Rot', hi: 'सेब का काला सड़न रोग (ब्लैक रॉट)', hl: 'Apple Black Rot (Kala Sadhan)',
    pathogen: 'Botryosphaeria obtusa (Fungus)', sci: 'Botryosphaeria obtusa',
    symp: ['Purple flecks expanding into circular "frog-eye" brown leaf spots.', 'Firm black concentric rot at fruit calyx end and limb cankers.'],
    weather: 'Warm humid conditions (24–30°C) during spring and early summer rains.',
    org: { form: 'Prune mummified fruits + Bordeaux Paste / Copper Oxychloride', dose: 'Copper Oxychloride: 3.0 g/L' },
    chem: 'Captan 50% WP OR Thiophanate Methyl 70% WP OR Carbendazim + Mancozeb', brands: ['Captaf', 'Roko', 'Saaf'], dose: 'Captan: 2.5 g/L OR Thiophanate Methyl: 1.0 g/L',
    cultural: ['Remove and burn mummified apples and dead bark/fireblight twigs in winter.', 'Avoid mechanical bark injuries during orchard mowing.'],
    phi: 14, ref: 'ICAR-CITH & Dr. YSP UHF Nauni Apple Pathology Manual'
  },
  {
    id: 2, crop: 'Apple', key: 'Apple___Cedar_apple_rust', en: 'Cedar Apple Rust', hi: 'सेब का रस्ट (रतुआ रोग)', hl: 'Apple Cedar Rust (Ratua Rog)',
    pathogen: 'Gymnosporangium juniperi-virginianae (Fungus)', sci: 'Gymnosporangium juniperi-virginianae',
    symp: ['Bright yellow-orange circular spots on upper leaf surface with tiny black pycnia.', 'Raised orange/rusty tube-like structures on leaf undersides.'],
    weather: 'Mild rainy spring mornings (13–24°C) when cedar/juniper galls release spores.',
    org: { form: 'Sulphur 80% WP spray + Remove nearby juniper/cedar hosts', dose: 'Wettable Sulphur: 2.5 g/L' },
    chem: 'Myclobutanil 10% WP OR Tebuconazole 25.9% EC OR Mancozeb 75% WP', brands: ['Systhane', 'Folicur', 'Dithane M-45'], dose: 'Myclobutanil: 0.5 g/L OR Mancozeb: 2.5 g/L',
    cultural: ['Remove alternate juniper/cedar galls within 300–500 m of orchard if feasible.', 'Plant rust-tolerant varieties in high-risk hill belts.'],
    phi: 14, ref: 'ICAR Temperate Fruit Pathology Package'
  },
  {
    id: 3, crop: 'Apple', key: 'Apple___healthy', en: 'Healthy Apple Orchard', hi: 'स्वस्थ सेब फसल प्रबंधन', hl: 'Swasth Seb (Apple) Bagaan',
    pathogen: 'None', sci: 'Malus domestica',
    symp: ['Deep green serrated leaves with zero spots, scab, or rust lesions.', 'Vigorous spur growth and uniform fruit skin finish.'],
    weather: 'Cool temperate spring/summer with adequate chill hours and well-drained loam.',
    org: { form: 'Dormant Vermicompost + Horticultural Mineral Oil (HMO)', dose: 'HMO 10–15 ml/L during late dormancy' },
    chem: 'Water-Soluble NPK 19:19:19 + Chelated Boron & Calcium Foliar Feed', brands: ['Solubor', 'Calcium Nitrate', 'IFFCO 19:19:19'], dose: 'NPK 19:19:19 @ 4 g/L + Calcium Chloride @ 3 g/L pre-harvest',
    cultural: ['Annual winter pruning for open center canopy.', 'Drip irrigation + mulching around basin to retain moisture.'],
    phi: 0, ref: 'ICAR-CITH Good Orchard Management Practices'
  },
  {
    id: 4, crop: 'Blueberry', key: 'Blueberry___healthy', en: 'Healthy Blueberry Bush', hi: 'स्वस्थ ब्लूबेरी फसल', hl: 'Swasth Blueberry Fasal',
    pathogen: 'None', sci: 'Vaccinium corymbosum',
    symp: ['Glossy green elliptical leaves free from scorching or mildew.', 'Healthy woody canes and uniform berry clusters.'],
    weather: 'Acidic, well-drained soil (pH 4.5–5.5) with steady drip moisture.',
    org: { form: 'Pine bark/sawdust acidifying mulch + Seaweed extract', dose: 'Seaweed extract: 2 ml/L foliar feed' },
    chem: 'Ammonium Sulphate (Acidifying Nitrogen) + Chelated Iron (EDDHA)', brands: ['Multiplex Iron', 'Ammonium Sulphate'], dose: 'Chelated Iron: 1.0 g/L if mild chlorosis appears',
    cultural: ['Maintain acidic soil pH (4.5–5.5) using elemental sulphur.', 'Avoid nitrate fertilizers and poorly drained clay soils.'],
    phi: 0, ref: 'ICAR Horticultural Berry Crop Guidelines'
  },
  {
    id: 5, crop: 'Cherry', key: 'Cherry_(including_sour)___Powdery_mildew', en: 'Cherry Powdery Mildew', hi: 'चेरी का चूर्णिल आसिता (पाउडरी मिल्ड्यू)', hl: 'Cherry Powdery Mildew (Safed Powder)',
    pathogen: 'Podosphaera clandestina (Fungus)', sci: 'Podosphaera clandestina',
    symp: ['White powdery fungal patches on upper leaf surfaces and tender shoots.', 'Upward leaf curling and premature yellowing/drop.'],
    weather: 'Warm dry days (20–27°C) with high nighttime humidity and morning dew.',
    org: { form: 'Wettable Sulphur 80% WP OR Potassium Bicarbonate spray', dose: 'Wettable Sulphur: 2.0–2.5 g/L' },
    chem: 'Hexaconazole 5% EC OR Azoxystrobin 23% SC OR Tebuconazole', brands: ['Contaf', 'Amistar', 'Folicur'], dose: 'Hexaconazole: 1.0 ml/L OR Azoxystrobin: 1.0 ml/L',
    cultural: ['Prune inner water sprouts to improve sunlight penetration.', 'Avoid excess late-season nitrogen fertilizer.'],
    phi: 10, ref: 'ICAR Temperate Stone Fruit Protection Guide'
  },
  {
    id: 6, crop: 'Cherry', key: 'Cherry_(including_sour)___healthy', en: 'Healthy Cherry Tree', hi: 'स्वस्थ चेरी फसल', hl: 'Swasth Cherry Bagaan',
    pathogen: 'None', sci: 'Prunus cerasus / avium',
    symp: ['Clean, crisp dark-green foliage without powdery patches or shotholes.', 'Healthy fruit spurs and clean shoots.'],
    weather: 'Temperate climate with good air circulation and well-drained sandy loam.',
    org: { form: 'Organic FYM + Neem Cake soil incorporation', dose: '25 kg FYM + 1 kg Neem Cake per mature tree basin' },
    chem: 'NPK 19:19:19 + Zinc/Boron Foliar Micronutrients', brands: ['IFFCO 19:19:19', 'Solubor'], dose: 'Foliar 19:19:19 @ 4 g/L post-fruit set',
    cultural: ['Remove root suckers regularly and mulch tree basins.', 'Use drip irrigation to prevent wet canopy microclimates.'],
    phi: 0, ref: 'ICAR-CITH Stone Fruit Cultivation Manual'
  },
  {
    id: 7, crop: 'Maize', key: 'Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot', en: 'Maize Gray Leaf Spot', hi: 'मक्का का भूरा पत्ती धब्बा रोग (ग्रे लीफ स्पॉट)', hl: 'Makka Gray Leaf Spot (Bhoora Dhabba)',
    pathogen: 'Cercospora zeae-maydis (Fungus)', sci: 'Cercospora zeae-maydis',
    symp: ['Long rectangular tan-brown lesions strictly bounded by parallel leaf veins.', 'Lesions coalesce in lower canopy turning whole leaves grayish-brown.'],
    weather: 'Warm humid monsoon days (25–30°C) with fog/dew and >90% RH for 12+ hrs.',
    org: { form: 'Trichoderma harzianum foliar + Crop residue deep ploughing', dose: 'Trichoderma: 5 g/L spray at knee-high stage' },
    chem: 'Azoxystrobin 18.2% + Difenoconazole 11.4% SC OR Propiconazole 25% EC', brands: ['Amistar Top', 'Tilt 25 EC', 'Custodia'], dose: 'Amistar Top: 1.0 ml/L OR Propiconazole: 1.0 ml/L',
    cultural: ['Rotate maize with soybean or pulses; avoid continuous maize-on-maize.', 'Bury infected stover deeply after harvest.'],
    phi: 15, ref: 'ICAR-IIMR Ludhiana Maize Disease Management Bulletin'
  },
  {
    id: 8, crop: 'Maize', key: 'Corn_(maize)___Common_rust_', en: 'Maize Common Rust', hi: 'मक्का का सामान्य रतुआ (रस्ट रोग)', hl: 'Makka Common Rust (Ratua Rog)',
    pathogen: 'Puccinia sorghi (Fungus)', sci: 'Puccinia sorghi',
    symp: ['Cinnamon-brown oval pustules erupting on both upper and lower leaf surfaces.', 'Pustules turn dark black as crop matures, releasing rusty powder.'],
    weather: 'Cool to mild humid nights (16–23°C) with heavy dew.',
    org: { form: 'Neem Oil 10,000 ppm + Wettable Sulphur preventive wash', dose: 'Sulphur: 2.0 g/L + Neem Oil: 3 ml/L' },
    chem: 'Mancozeb 75% WP OR Azoxystrobin 23% SC OR Propiconazole 25% EC', brands: ['Dithane M-45', 'Amistar', 'Tilt'], dose: 'Mancozeb: 2.5 g/L OR Propiconazole: 1.0 ml/L',
    cultural: ['Grow resistant ICAR maize hybrids (DHM-117, HQPM-1, Vivek QPM-9).', 'Early sowing helps escape peak windborne rust urediniospores.'],
    phi: 14, ref: 'ICAR-IIMR Maize Pathology Guide'
  },
  {
    id: 9, crop: 'Maize', key: 'Corn_(maize)___Northern_Leaf_Blight', en: 'Maize Northern Corn Leaf Blight', hi: 'मक्का का उत्तरी पत्ती झुलसा (टर्सिकम ब्लाइट)', hl: 'Makka Northern Leaf Blight (Patta Jhulsa)',
    pathogen: 'Exserohilum turcicum (Fungus)', sci: 'Exserohilum turcicum',
    symp: ['Large cigar-shaped grayish-green necrotic lesions (3–15 cm long).', 'Starts on lower leaves and causes severe premature firing of foliage.'],
    weather: 'Moderate temperatures (18–27°C) with heavy dew and overcast Kharif rain.',
    org: { form: 'Pseudomonas fluorescens @ 10 g/L seed + foliar spray', dose: 'Pseudomonas: 5–10 g/L' },
    chem: 'Mancozeb 75% WP OR Azoxystrobin + Tebuconazole', brands: ['Indofil M-45', 'Custodia'], dose: 'Mancozeb: 2.5 g/L OR Custodia: 1.2 ml/L',
    cultural: ['Maintain recommended spacing and balanced Potash nutrition.', 'Destroy infected stalks post-harvest and rotate with legumes.'],
    phi: 14, ref: 'ICAR-IIMR Integrated Maize Disease Control'
  },
  {
    id: 10, crop: 'Maize', key: 'Corn_(maize)___healthy', en: 'Healthy Maize Crop', hi: 'स्वस्थ मक्का फसल', hl: 'Swasth Makka Fasal',
    pathogen: 'None', sci: 'Zea mays',
    symp: ['Broad, dark green leaves with intact midribs and zero rust or blight lesions.', 'Strong brace roots and uniform cob filling.'],
    weather: 'Well-drained fertile soil, 22–32°C daytime temperature, adequate moisture at tasseling.',
    org: { form: 'Azospirillum + PSB bio-fertilizer seed coating + Vermicompost', dose: '20 g biofertilizer per kg seed' },
    chem: 'NPK 19:19:19 + Zinc Sulphate Foliar Feed (for Khaira/Zinc deficiency prevention)', brands: ['IFFCO 19:19:19', 'Chelated Zn-EDTA'], dose: 'Zn-EDTA: 0.5 g/L + NPK 19:19:19: 5 g/L',
    cultural: ['Split Nitrogen application at knee-high & tasseling stages.', 'Ensure no waterlogging during monsoon.'],
    phi: 0, ref: 'ICAR-IIMR Package of Practices for Maize'
  },
  {
    id: 11, crop: 'Grape', key: 'Grape___Black_rot', en: 'Grape Black Rot', hi: 'अंगूर का काला सड़न रोग (ब्लैक रॉट)', hl: 'Angoor Black Rot (Kala Sadhan)',
    pathogen: 'Guignardia bidwellii (Fungus)', sci: 'Guignardia bidwellii',
    symp: ['Tan circular leaf spots with dark reddish-brown margins and black fruiting pinheads.', 'Shriveled, hard, black raisin-like mummified berries.'],
    weather: 'Warm rainy spring/monsoon conditions (20–27°C) with 6+ hours of leaf wetness.',
    org: { form: 'Prune mummies + Bordeaux Mixture (1%) / Copper Hydroxide', dose: 'Bordeaux 1% OR Kocide: 2.0 g/L' },
    chem: 'Mancozeb 75% WP OR Myclobutanil 10% WP OR Captan 50% WP', brands: ['Dithane M-45', 'Systhane', 'Captaf'], dose: 'Mancozeb: 2.5 g/L OR Myclobutanil: 0.4 g/L',
    cultural: ['Remove all mummified clusters during winter pruning.', 'Train canopy neatly on Y-trellis for fast drying after rain/dew.'],
    phi: 15, ref: 'ICAR-NRC Grapes Pune IPM Manual'
  },
  {
    id: 12, crop: 'Grape', key: 'Grape___Esca_(Black_Measles)', en: 'Grape Esca (Black Measles)', hi: 'अंगूर का एस्का / ब्लैक मीज़ल्स रोग', hl: 'Angoor Esca (Patta Jhulsa & Daag)',
    pathogen: 'Phaeomoniella & Phaeoacremonium (Wood Trunk Fungi)', sci: 'Phaeomoniella chlamydospora',
    symp: ['Distinct "tiger-stripe" interveinal yellowing and reddish scorching on leaves.', 'Tiny dark purple spots on ripening grape skin ("black measles").'],
    weather: 'Occurs across seasons, often triggered by hot summer stress after winter pruning wounds.',
    org: { form: 'Trichoderma paste on fresh pruning wounds + Trichoderma root drench', dose: 'Trichoderma @ 10 g/L wound paste' },
    chem: 'Copper Oxychloride 50% WP pruning wound seal + Carbendazim paste', brands: ['Blitox 50', 'Bavistin'], dose: 'Copper paste @ 100 g/L on large pruning cuts',
    cultural: ['Prune in dry weather; disinfect secateurs between vines with 10% bleach.', 'Uproot and burn severely declining trunks with white wood rot.'],
    phi: 21, ref: 'ICAR-NRCG Pune Trunk Disease Advisory'
  },
  {
    id: 13, crop: 'Grape', key: 'Grape___Leaf_blight_(Isariopsis_Leaf_Spot)', en: 'Grape Isariopsis Leaf Blight', hi: 'अंगूर का पत्ती झुलसा / इसारियोप्सिस धब्बा', hl: 'Angoor Leaf Blight (Patta Dhabba)',
    pathogen: 'Pseudocercospora vitis (Isariopsis clavispora)', sci: 'Pseudocercospora vitis',
    symp: ['Irregular dull-red to dark-brown angular blotches across older leaves.', 'Early yellowing and premature defoliation exposing fruit bunches to sunburn.'],
    weather: 'Post-monsoon warm humidity (25–30°C, RH > 80%).',
    org: { form: 'Copper Oxychloride 50% WP + Pseudomonas fluorescens', dose: 'Copper Oxychloride: 2.5 g/L' },
    chem: 'Carbendazim 50% WP OR Mancozeb 75% WP OR Azoxystrobin', brands: ['Bavistin', 'Dithane M-45', 'Amistar'], dose: 'Carbendazim: 1.0 g/L OR Mancozeb: 2.5 g/L',
    cultural: ['Collect and destroy fallen blighted leaves.', 'Balanced potash fertilization sustains late-season foliage vigor.'],
    phi: 15, ref: 'ICAR-NRC Grapes Foliar Disease Bulletin'
  },
  {
    id: 14, crop: 'Grape', key: 'Grape___healthy', en: 'Healthy Grape Vine', hi: 'स्वस्थ अंगूर फसल', hl: 'Swasth Angoor (Grape) Bagicha',
    pathogen: 'None', sci: 'Vitis vinifera',
    symp: ['Vibrant lobed green leaves free of necrotic stripes, rot, or mildew.', 'Uniform cane growth and plump healthy berries.'],
    weather: 'Dry warm ripening climate with drip fertigation and morning sunshine.',
    org: { form: 'Vermicompost + Trichoderma + Seaweed extract foliar spray', dose: 'Seaweed: 2 ml/L; Trichoderma soil: 2 kg/acre' },
    chem: 'Sulphate of Potash (00:00:50) + Chelated Magnesium/Zinc', brands: ['IFFCO 00:00:50', 'Magnesium Sulphate'], dose: '00:00:50 @ 4 g/L during berry veraison',
    cultural: ['Timely April & October pruning schedules.', 'Maintain canopy aeration via shoot positioning.'],
    phi: 0, ref: 'ICAR-NRC Grapes Good Viticulture Practices'
  },
  {
    id: 15, crop: 'Orange', key: 'Orange___Haunglongbing_(Citrus_greening)', en: 'Citrus Greening (HLB / Huanglongbing)', hi: 'संतरा / नींबू सिट्रस ग्रीनिंग रोग', hl: 'Santra Citrus Greening (HLB Rog)',
    pathogen: 'Candidatus Liberibacter asiaticus (Transmitted by Citrus Psylla)', sci: 'Diaphorina citri (Vector)',
    symp: ['Asymmetric blotchy yellow mottling across leaves (unlike symmetrical Zinc deficiency).', 'Small, lopsided bitter fruits staying green at bottom end ("greening").'],
    weather: 'Dry-to-warm flush periods favoring Asian Citrus Psylla (Diaphorina citri) vectors.',
    org: { form: 'Control Psylla vector with Neem Oil 10,000 ppm (3 ml/L) + Nutrient Zinc/Iron foliar', dose: 'Neem Oil: 3 ml/L; Chelated Micronutrients: 2 g/L' },
    chem: 'Imidacloprid 17.8% SL OR Thiamethoxam 25% WG (Strict Psylla Vector Control)', brands: ['Confidor', 'Actara'], dose: 'Imidacloprid: 0.5 ml/L OR Thiamethoxam: 0.3 g/L at new flush',
    cultural: ['CRITICAL: Always plant certified HLB-free nursery budlings.', 'Prune severely declined symptomatic branches or rogue dead trees; boost Zinc + Manganese + Iron nutrition.'],
    phi: 15, ref: 'ICAR-CCRI Nagpur Citrus Greening Management Protocol'
  },
  {
    id: 16, crop: 'Peach', key: 'Peach___Bacterial_spot', en: 'Peach Bacterial Spot', hi: 'आड़ू का जीवाणु धब्बा (शॉट-होल रोग)', hl: 'Peach Bacterial Spot (Shothole Rog)',
    pathogen: 'Xanthomonas arboricola pv. pruni (Bacterium)', sci: 'Xanthomonas arboricola',
    symp: ['Angular purple-black leaf spots whose centers drop out creating "shot-holes".', 'Cracked, pitted sunken black spots on young peach skin.'],
    weather: 'Warm windy rainstorms (22–28°C) driving bacteria through leaf stomata.',
    org: { form: 'Copper Hydroxide (low rate) OR Pseudomonas fluorescens', dose: 'Copper Hydroxide: 1.5 g/L; Pseudomonas: 10 g/L' },
    chem: 'Copper Oxychloride 50% WP + Streptocycline spray (at dormant/petal fall)', brands: ['Blitox 50', 'Streptocycline'], dose: 'Copper Oxychloride: 2.0 g/L + Streptocycline: 0.1 g/L',
    cultural: ['Avoid sandy windy sites without windbreaks.', 'Apply balanced nitrogen (avoid excess lush growth) and sanitize pruning tools.'],
    phi: 14, ref: 'ICAR Temperate Stone Fruit Pathology Guide'
  },
  {
    id: 17, crop: 'Peach', key: 'Peach___healthy', en: 'Healthy Peach Tree', hi: 'स्वस्थ आड़ू फसल', hl: 'Swasth Peach Bagaan',
    pathogen: 'None', sci: 'Prunus persica',
    symp: ['Long lance-shaped bright green leaves free from shot-holes or curl.', 'Firm fruit set with smooth pubescent skin.'],
    weather: 'Well-drained soil, adequate winter chilling, drip irrigation.',
    org: { form: 'Well-rotted FYM + Trichoderma basin enrichment', dose: '25 kg FYM + 50 g Trichoderma per tree' },
    chem: 'NPK 19:19:19 + Chelated Zinc/Iron foliar nutrition', brands: ['IFFCO 19:19:19', 'Multiplex Micronutrient'], dose: '19:19:19 @ 4 g/L during spring flush',
    cultural: ['Annual winter pruning for sunlight penetration.', 'Thin excess fruits 4–6 weeks after bloom for larger fruit size.'],
    phi: 0, ref: 'ICAR-CITH Stone Fruit GAP'
  },
  {
    id: 18, crop: 'Pepper (Bell)', key: 'Pepper,_bell___Bacterial_spot', en: 'Bell Pepper Bacterial Spot', hi: 'शिमला मिर्च का जीवाणु धब्बा रोग', hl: 'Shimla Mirch Bacterial Spot (Jivanu Dhabba)',
    pathogen: 'Xanthomonas euvesicatoria / vesicatoria (Bacterium)', sci: 'Xanthomonas euvesicatoria',
    symp: ['Water-soaked greasy spots on leaf undersides turning dark brown/black with yellow halo.', 'Heavy premature leaf drop and raised scabby corky warts on bell peppers.'],
    weather: 'Warm humid weather (25–32°C, RH > 80%) and rain/overhead splash.',
    org: { form: 'Hot-water seed treatment (50°C 25 min) + Pseudomonas fluorescens', dose: 'Pseudomonas: 10 g/L foliar spray' },
    chem: 'Copper Oxychloride 50% WP + Streptocycline OR Kasugamycin 3% SL', brands: ['Blitox 50', 'Streptocycline IP', 'Kasu-B'], dose: 'Copper Oxychloride: 2.5 g/L + Streptocycline: 0.1 g/L OR Kasugamycin: 2.0 ml/L',
    cultural: ['Avoid working in wet capsicum rows; rotate away from tomato/chilli for 2+ years.', 'Use drip irrigation + silver-black plastic mulch.'],
    phi: 7, ref: 'ICAR-IIHR Protected & Open-Field Capsicum IPM'
  },
  {
    id: 19, crop: 'Pepper (Bell)', key: 'Pepper,_bell___healthy', en: 'Healthy Bell Pepper Crop', hi: 'स्वस्थ शिमला मिर्च फसल', hl: 'Swasth Shimla Mirch Fasal',
    pathogen: 'None', sci: 'Capsicum annuum',
    symp: ['Glossy dark-green leaves without scabs, curl, or necrotic spots.', 'Strong branching and blocky crisp bell peppers.'],
    weather: 'Mild daytime 21–28°C, drip irrigation, well-drained loam pH 6.0–6.8.',
    org: { form: 'Vermicompost + Neem Cake + Seaweed Extract', dose: 'Seaweed Extract: 2 ml/L every 15 days' },
    chem: 'NPK 19:19:19 + Calcium Nitrate (separately) for fruit wall thickness', brands: ['IFFCO 19:19:19', 'YaraLiva Calcium Nitrate'], dose: '19:19:19 @ 4 g/L; Calcium Nitrate @ 4 g/L',
    cultural: ['Maintain blue/yellow sticky traps for thrips and whiteflies.', 'Stake plants or use nylon net support in polyhouse/open field.'],
    phi: 0, ref: 'ICAR-IIHR Capsicum Production Manual'
  },
  {
    id: 20, crop: 'Potato', key: 'Potato___Early_blight', en: 'Potato Early Blight', hi: 'आलू का अगेती झुलसा रोग', hl: 'Aloo Early Blight (Ageti Jhulsa)',
    pathogen: 'Alternaria solani (Fungus)', sci: 'Alternaria solani',
    symp: ['Dark brown circular spots with target-board concentric rings on older lower leaves.', 'Yellowing around spots leading to dried brown leaves and yield reduction.'],
    weather: 'Warm-humid days (24–29°C) with morning dew or alternating dry-wet spells.',
    org: { form: 'Trichoderma harzianum @ 5 g/L + Neem Oil @ 3 ml/L', dose: 'Trichoderma: 5 g/L' },
    chem: 'Mancozeb 75% WP OR Azoxystrobin + Difenoconazole OR Chlorothalonil 75% WP', brands: ['Dithane M-45', 'Amistar Top', 'Kavach'], dose: 'Mancozeb: 2.5 g/L OR Amistar Top: 1.0 ml/L',
    cultural: ['Avoid drought stress and ensure adequate Nitrogen/Potash fertility.', 'Rotate potato with cereals/pulses and destroy crop haulms before harvest.'],
    phi: 10, ref: 'ICAR-CPRI Shimla Potato Protection Guidelines'
  },
  {
    id: 21, crop: 'Potato', key: 'Potato___Late_blight', en: 'Potato Late Blight', hi: 'आलू का पछेती झुलसा रोग', hl: 'Aloo Late Blight (Pacheti Jhulsa)',
    pathogen: 'Phytophthora infestans (Oomycete)', sci: 'Phytophthora infestans',
    symp: ['Water-soaked dark greenish-black blotches on leaf tips expanding rapidly.', 'White cottony fungal ring beneath leaves in foggy mornings; reddish dry tuber rot.'],
    weather: 'Cool cloudy/foggy weather (10–20°C, RH > 85%) — spreads across entire fields in 4–6 days.',
    org: { form: 'Preventive Copper Oxychloride 50% WP / Bordeaux Mixture (1%) before fog', dose: 'Copper Oxychloride: 3.0 g/L' },
    chem: 'Cymoxanil 8% + Mancozeb 64% WP OR Metalaxyl-M + Mancozeb OR Dimethomorph', brands: ['Curzate M8', 'Ridomil Gold', 'Acrobat'], dose: 'Curzate M8: 2.5 g/L OR Ridomil Gold: 2.5 g/L',
    cultural: ['Use disease-free seed tubers (Kufri Jyoti, Kufri Himalini); do high earthing-up so tubers stay covered.', 'Cut and remove infected haulms 10–14 days before digging tubers.'],
    phi: 14, ref: 'ICAR-CPRI National Late Blight Advisory'
  },
  {
    id: 22, crop: 'Potato', key: 'Potato___healthy', en: 'Healthy Potato Crop', hi: 'स्वस्थ आलू फसल', hl: 'Swasth Aloo Fasal',
    pathogen: 'None', sci: 'Solanum tuberosum',
    symp: ['Lush green compound leaves free of water-soaked or concentric blight lesions.', 'Uniform ridge canopy and healthy tuber bulking.'],
    weather: 'Cool Rabi plains (15–25°C) with timely earthing-up and ridge-furrow irrigation.',
    org: { form: 'Azotobacter + PSB tuber treatment + Neem cake', dose: 'Neem cake @ 100 kg/acre at planting' },
    chem: 'NPK 00:52:34 / 13:00:45 Foliar Feed at Tuberization', brands: ['IFFCO 00:52:34', 'Mahadhan'], dose: 'NPK 00:52:34 @ 5 g/L at 45–60 DAP',
    cultural: ['Maintain proper earthing up at 25–30 DAP to prevent tuber greening.', 'Stop irrigation 10 days before harvest for firm skin set.'],
    phi: 0, ref: 'ICAR-CPRI Best Potato Agronomic Practices'
  },
  {
    id: 23, crop: 'Raspberry', key: 'Raspberry___healthy', en: 'Healthy Raspberry Canes', hi: 'स्वस्थ रास्पबेरी फसल', hl: 'Swasth Raspberry Fasal',
    pathogen: 'None', sci: 'Rubus idaeus',
    symp: ['Crisp serrated trifoliate leaves without rust or cane blight.', 'Erect fruiting canes on trellis wires.'],
    weather: 'Cool temperate climate, humus-rich well-drained loam, drip moisture.',
    org: { form: 'Organic straw mulch + Trichoderma root application', dose: 'Trichoderma: 5 g/L drench' },
    chem: 'Balanced NPK 19:19:19 Drip/Foliar Nutrition', brands: ['IFFCO 19:19:19'], dose: '4 g/L foliar feed in spring flush',
    cultural: ['Prune spent floricanes right after harvest for better airflow.', 'Train primocanes along V-trellis wires.'],
    phi: 0, ref: 'ICAR Temperate Berry Package of Practices'
  },
  {
    id: 24, crop: 'Soybean', key: 'Soybean___healthy', en: 'Healthy Soybean Crop', hi: 'स्वस्थ सोयाबीन फसल', hl: 'Swasth Soybean Fasal',
    pathogen: 'None', sci: 'Glycine max',
    symp: ['Uniform green trifoliate leaves with active Rhizobium root nodules.', 'Free of rust, mosaic, or pod blight.'],
    weather: 'Kharif monsoon with well-drained black/vertisol soil and zero waterlogging.',
    org: { form: 'Bradyrhizobium japonicum + PSB seed inoculation', dose: '5 g/kg seed slurry before sowing' },
    chem: 'Foliar 00:52:34 + Boron / Sulphur at pod filling stage', brands: ['IFFCO 00:52:34', 'Microsul Sulphur'], dose: '00:52:34 @ 5 g/L at R3–R5 pod stage',
    cultural: ['Prepare broad-bed furrow (BBF) ridges to prevent Kharif waterlogging.', 'Keep field weed-free for the first 35 days.'],
    phi: 0, ref: 'ICAR-IISR Indore Soybean Cultivation Guide'
  },
  {
    id: 25, crop: 'Squash', key: 'Squash___Powdery_mildew', en: 'Squash Powdery Mildew', hi: 'कद्दू / स्क्वैश चूर्णिल आसिता (सफेद चूर्ण रोग)', hl: 'Squash / Kaddu Powdery Mildew (Safed Powder)',
    pathogen: 'Podosphaera xanthii / Erysiphe cichoracearum', sci: 'Podosphaera xanthii',
    symp: ['White flour-like powdery spots on upper and lower broad leaves and petioles.', 'Leaves turn yellow, dry out papery, and fruit sunscald increases.'],
    weather: 'Dry-warm days with shaded humid canopy microclimate (22–30°C).',
    org: { form: 'Wettable Sulphur 80% WP (do not spray >32°C) OR Potassium Bicarbonate / Neem Oil', dose: 'Wettable Sulphur: 2.0 g/L OR Neem Oil: 3 ml/L' },
    chem: 'Azoxystrobin 23% SC OR Tebuconazole 25.9% EC OR Hexaconazole 5% EC', brands: ['Amistar', 'Folicur', 'Contaf'], dose: 'Azoxystrobin: 1.0 ml/L OR Hexaconazole: 1.0 ml/L',
    cultural: ['Avoid overcrowding; prune severely mildewed older leaves.', 'Spray early morning or late evening; avoid sulfur when temperature exceeds 32°C.'],
    phi: 5, ref: 'ICAR-IIVR Varanasi Cucurbit Disease Management'
  },
  {
    id: 26, crop: 'Strawberry', key: 'Strawberry___Leaf_scorch', en: 'Strawberry Leaf Scorch', hi: 'स्ट्रॉबेरी का पत्ती झुलसन / लीफ स्कॉर्च रोग', hl: 'Strawberry Leaf Scorch (Patta Jhulsan)',
    pathogen: 'Diplocarpon earliana (Fungus)', sci: 'Diplocarpon earliana',
    symp: ['Numerous irregular dark-purple blotches scattered across upper leaf surfaces.', 'Margins dry out looking burnt/scorched as spots merge.'],
    weather: 'Cool wet weather or overhead sprinkler splashes (15–25°C).',
    org: { form: 'Copper Oxychloride 50% WP OR Trichoderma viride foliar spray', dose: 'Copper Oxychloride: 2.0 g/L; Trichoderma: 5 g/L' },
    chem: 'Captan 50% WP OR Azoxystrobin 23% SC OR Carbendazim 50% WP', brands: ['Captaf', 'Amistar', 'Bavistin'], dose: 'Captan: 2.0 g/L OR Azoxystrobin: 1.0 ml/L',
    cultural: ['Switch to drip irrigation + black polythene mulch immediately.', 'Remove scorched older runners/leaves and source disease-free tissue-culture runners.'],
    phi: 7, ref: 'ICAR-CITH & Mahabaleshwar Strawberry IPM Advisory'
  },
  {
    id: 27, crop: 'Strawberry', key: 'Strawberry___healthy', en: 'Healthy Strawberry Crop', hi: 'स्वस्थ स्ट्रॉबेरी फसल', hl: 'Swasth Strawberry Fasal',
    pathogen: 'None', sci: 'Fragaria × ananassa',
    symp: ['Deep-green clean trifoliate leaves with zero purple scorch blotches.', 'Clean white blossoms and glossy red berries over plastic mulch.'],
    weather: 'Cool nights (10–18°C), sunny days, raised beds with plastic mulch & drip.',
    org: { form: 'Panchagavya (3%) + Seaweed extract + Trichoderma soil drench', dose: 'Seaweed: 2 ml/L foliar' },
    chem: 'NPK 13:00:45 + Calcium Nitrate separately for firm, sweet berries', brands: ['Mahadhan 13:00:45', 'YaraLiva'], dose: '13:00:45 @ 4 g/L via drip',
    cultural: ['Keep plastic mulch dry and weed-free; remove unnecessary runners.', 'Scout undersides regularly for red spider mites.'],
    phi: 0, ref: 'ICAR Horticultural Strawberry Cultivation Package'
  },
  {
    id: 28, crop: 'Tomato', key: 'Tomato___Leaf_Mold', en: 'Tomato Leaf Mold', hi: 'टमाटर का लीफ मोल्ड (पत्तियों पर जैतून-हरी फफूंद)', hl: 'Tamatar Leaf Mold (Patte ki Fafund)',
    pathogen: 'Passalora fulva (Fulvia fulva)', sci: 'Passalora fulva',
    symp: ['Pale greenish-yellow spots on upper leaf surface.', 'Velvety olive-green to purple mold growth directly underneath those yellow spots.'],
    weather: 'High humidity (>85%) inside polyhouses/shaded fields at 20–25°C.',
    org: { form: 'Copper Oxychloride 50% WP + Ensure cross-ventilation', dose: 'Copper Oxychloride: 2.5 g/L' },
    chem: 'Azoxystrobin 18.2% + Difenoconazole 11.4% SC OR Chlorothalonil 75% WP', brands: ['Amistar Top', 'Kavach'], dose: 'Amistar Top: 1.0 ml/L OR Chlorothalonil: 2.0 g/L',
    cultural: ['Open greenhouse/polyhouse vents early morning to drop RH below 80%.', 'Prune lower shaded foliage and use drip irrigation only.'],
    phi: 7, ref: 'ICAR-IIHR Polyhouse Tomato Disease Manual'
  },
  {
    id: 29, crop: 'Tomato', key: 'Tomato___Septoria_leaf_spot', en: 'Tomato Septoria Leaf Spot', hi: 'टमाटर सेप्टोरिया पत्ती धब्बा रोग', hl: 'Tamatar Septoria Leaf Spot (Gol Chhote Dhabbe)',
    pathogen: 'Septoria lycopersici (Fungus)', sci: 'Septoria lycopersici',
    symp: ['Numerous small (2–4 mm) circular spots with dark brown borders and light grey centers.', 'Tiny black pinhead dots (pycnidia) visible in center of mature grey spots.'],
    weather: 'Warm wet monsoon spells (20–26°C, RH > 80%) splashing lower soil inoculum upward.',
    org: { form: 'Copper Oxychloride 50% WP + Lower leaf pruning (30 cm)', dose: 'Copper Oxychloride: 2.5 g/L' },
    chem: 'Chlorothalonil 75% WP OR Mancozeb 75% WP OR Azoxystrobin 23% SC', brands: ['Kavach', 'Dithane M-45', 'Amistar'], dose: 'Chlorothalonil: 2.0 g/L OR Mancozeb: 2.5 g/L',
    cultural: ['Mulch raised beds cleanly; prune diseased lower leaves carefully without handling healthy plants when wet.', 'Rotate crop for 2+ years.'],
    phi: 7, ref: 'ICAR Vegetable Pathology Compendium'
  },
  {
    id: 30, crop: 'Tomato', key: 'Tomato___Spider_mites Two-spotted_spider_mite', en: 'Tomato Two-Spotted Spider Mites', hi: 'टमाटर लाल मकड़ी (स्पाइडर माइट्स)', hl: 'Tamatar Spider Mites (Laal Makdi)',
    pathogen: 'Tetranychus urticae (Mite Pest)', sci: 'Tetranychus urticae',
    symp: ['Fine yellow/silvery stippling on upper leaves giving bronze/dusty appearance.', 'Fine silk webbing under leaves with tiny moving specks; downward curling.'],
    weather: 'Hot, dry dusty conditions (28–38°C) favor rapid 5-day mite generations.',
    org: { form: 'Wettable Sulphur 80% WP + Cold-Pressed Neem Oil 10,000 ppm', dose: 'Wettable Sulphur: 2.0 g/L + Neem Oil: 3.0 ml/L' },
    chem: 'Fenpyroximate 5% EC OR Spiromesifen 22.9% SC OR Propargite 57% EC', brands: ['Pyromite', 'Oberon', 'Omite'], dose: 'Spiromesifen (Oberon): 0.8 ml/L OR Fenpyroximate: 1.0 ml/L',
    cultural: ['Spray leaf undersides forcefully; mist aisles/dusty edges and remove weed hosts like Congress grass.', 'Avoid broad-spectrum pyrethroids which trigger mite flares.'],
    phi: 7, ref: 'ICAR-IIHR Acaricide Resistance & Mite IPM'
  },
  {
    id: 31, crop: 'Tomato', key: 'Tomato___Target_Spot', en: 'Tomato Target Spot', hi: 'टमाटर का टारगेट स्पॉट रोग', hl: 'Tamatar Target Spot (Gol Gehra Dhabba)',
    pathogen: 'Corynespora cassiicola (Fungus)', sci: 'Corynespora cassiicola',
    symp: ['Small pinpoint water-soaked spots expanding into target-like necrotic brown rings.', 'Deep cracked lesions can appear on green and ripe fruits.'],
    weather: 'Warm temperatures (22–30°C) with long periods of high humidity (>85%).',
    org: { form: 'Trichoderma harzianum + Copper Oxychloride protective spray', dose: 'Copper Oxychloride: 2.5 g/L' },
    chem: 'Azoxystrobin 18.2% + Difenoconazole 11.4% SC OR Chlorothalonil 75% WP OR Mancozeb', brands: ['Amistar Top', 'Kavach', 'Dithane M-45'], dose: 'Amistar Top: 1.0 ml/L OR Chlorothalonil: 2.0 g/L',
    cultural: ['Improve spacing and staking for airflow; avoid excess irrigation.', 'Destroy infected fruit & crop residues immediately after harvest.'],
    phi: 7, ref: 'ICAR-IIVR Foliar Fungal Protection Package'
  },
  {
    id: 32, crop: 'Tomato', key: 'Tomato___Tomato_Yellow_Leaf_Curl_Virus', en: 'Tomato Yellow Leaf Curl Virus (ToLCV)', hi: 'टमाटर पीला पत्ती मरोड़िया वायरस (लीफ कर्ल)', hl: 'Tamatar Leaf Curl Virus (Patta Marodiya)',
    pathogen: 'Begomovirus (Transmitted by Whitefly — Bemisia tabaci)', sci: 'Begomovirus / Bemisia tabaci',
    symp: ['Severe upward cupping/curling and yellowing margins of young top leaves.', 'Bushy stunted plants with flower drop and failed fruit set.'],
    weather: 'Hot dry weather (28–38°C) driving rapid Whitefly vector spread.',
    org: { form: 'Yellow Sticky Traps (20/acre) + Neem Oil 10,000 ppm + Beauveria bassiana', dose: 'Neem Oil: 3.0 ml/L + Beauveria: 5.0 g/L' },
    chem: 'Imidacloprid 17.8% SL OR Thiamethoxam 25% WG OR Pyriproxyfen (Control Whitefly Vector)', brands: ['Confidor', 'Actara', 'Lano'], dose: 'Imidacloprid: 0.5 ml/L OR Thiamethoxam: 0.3 g/L',
    cultural: ['Plant ToLCV-resistant varieties (Arka Rakshak, Arka Samrat, Kashi Vishesh).', 'Raise seedlings under 40-mesh insect-proof nylon net; rogue early virus-hit plants immediately.'],
    phi: 7, ref: 'ICAR-IIHR Viral Disease & Whitefly Vector Advisory'
  },
  {
    id: 33, crop: 'Tomato', key: 'Tomato___Tomato_mosaic_virus', en: 'Tomato Mosaic Virus (ToMV)', hi: 'टमाटर मोज़ेक वायरस (चितकबरा रोग)', hl: 'Tamatar Mosaic Virus (Chitkabra Rog)',
    pathogen: 'Tomato mosaic virus (Tobamovirus — Contact/Seed-borne)', sci: 'Tomato mosaic virus (ToMV)',
    symp: ['Light and dark green mottled ("mosaic") patches on leaves; fern-like narrowing of young leaflets.', 'Stunted growth and internal browning of fruit wall.'],
    weather: 'Mechanically spread across all temperatures via hands, tools, and infected seeds.',
    org: { form: 'Milk-water / Skim Milk spray (10% before pruning) + Seed trisodium phosphate wash', dose: '100 ml skimmed milk per Litre water before touching plants' },
    chem: 'No direct antiviral cure; apply Micronutrient Zinc + Boron + Seaweed to sustain uninfected plants & control aphids with Imidacloprid if co-infested.', brands: ['Multiplex Zn+B', 'Confidor'], dose: 'Chelated Zn+B: 1.5 g/L foliar boost',
    cultural: ['CRITICAL: Wash hands with soap or milk solution before handling/pruning; never touch tobacco/beedi before entering field.', 'Uproot infected plants carefully without brushing neighbors and disinfect tools.'],
    phi: 0, ref: 'ICAR-IIHR Tobamovirus Sanitation & Seed Treatment Protocol'
  }
];

const VERIFIED_TREATMENTS = [
  ...EXTENDED_MULTI_CROP_SPECS.map(makeMultiCropEntry),
  ...CORE_TOMATO_RECORDS
].sort((a, b) => a.diseaseClassId - b.diseaseClassId);

class TreatmentService {
  /**
   * Seed all 38 verified treatments into database idempotently.
   */
  async seedInitialTreatments() {
    const results = [];
    for (const item of VERIFIED_TREATMENTS) {
      const record = await TreatmentRecord.findOneAndUpdate(
        { diseaseName: item.diseaseName },
        { $set: item },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      results.push(record);
    }
    return results;
  }

  /**
   * Get treatment record by disease label (case-insensitive fallback included)
   */
  async getTreatmentByDisease(diseaseName) {
    let treatment = await TreatmentRecord.findOne({ diseaseName });
    if (!treatment) {
      const lower = String(diseaseName || '').toLowerCase();
      treatment = VERIFIED_TREATMENTS.find((t) => t.diseaseName.toLowerCase() === lower);
    }
    return treatment;
  }

  /**
   * Get all treatments in knowledge base
   */
  async getAllTreatments() {
    let list = [];
    try {
      list = await TreatmentRecord.find({}).sort({ diseaseClassId: 1 });
      if (!list || list.length < VERIFIED_TREATMENTS.length) {
        await this.seedInitialTreatments();
        list = await TreatmentRecord.find({}).sort({ diseaseClassId: 1 });
      }
    } catch (e) {
      list = VERIFIED_TREATMENTS;
    }
    return list && list.length > 0 ? list : VERIFIED_TREATMENTS;
  }

  /**
   * Filter treatments by crop name
   */
  async getTreatmentsByCrop(cropName) {
    const all = await this.getAllTreatments();
    const target = String(cropName || '').toLowerCase().trim();
    if (!target || target === 'all') return all;
    return all.filter((t) => {
      const c = String(t.cropName || '').toLowerCase();
      return c === target || c.includes(target) || (target.includes('corn') && c.includes('maize'));
    });
  }

  /**
   * Synchronous read-only access for public catalog & conversation engine
   */
  getStaticTreatments(cropFilter = null) {
    if (!cropFilter || cropFilter.toLowerCase() === 'all') return VERIFIED_TREATMENTS;
    const q = cropFilter.toLowerCase().trim();
    return VERIFIED_TREATMENTS.filter((t) =>
      t.cropName.toLowerCase().includes(q) || (q.includes('corn') && t.cropName.toLowerCase().includes('maize'))
    );
  }
}

module.exports = new TreatmentService();
