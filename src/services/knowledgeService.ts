import buttonData from '../data/buttonMushroom.json';
import oysterData from '../data/oysterMushroom.json';
import {
  ConditionStatus,
  DayInfo,
  EnvironmentalWarning,
  GrowthStage,
  MushroomKnowledgeBase,
  MushroomVarietyId,
} from '../types/mushroom';

const KNOWLEDGE_BASES: Record<MushroomVarietyId, MushroomKnowledgeBase> = {
  button: buttonData as MushroomKnowledgeBase,
  oyster: oysterData as MushroomKnowledgeBase,
};

export function getKnowledgeBase(variety: MushroomVarietyId): MushroomKnowledgeBase {
  return KNOWLEDGE_BASES[variety];
}

export function getTodayLocalISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function calculateDaysSincePlantation(plantationDateISO: string): number {
  const [y, m, d] = plantationDateISO.split('-').map(Number);
  if (!y || !m || !d) return 1;
  const planted = new Date(y, m - 1, d);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.floor((today.getTime() - planted.getTime()) / (1000 * 60 * 60 * 24));
  // Day 1 is plantation day itself
  return Math.max(1, diffDays + 1);
}

export function getLifecycleDayClamped(
  variety: MushroomVarietyId,
  plantationDateISO: string
): { rawDay: number; displayDay: number; isBeyondCycle: boolean } {
  const kb = getKnowledgeBase(variety);
  const rawDay = calculateDaysSincePlantation(plantationDateISO);
  const isBeyondCycle = rawDay > kb.totalDays;
  const displayDay = Math.min(Math.max(1, rawDay), kb.totalDays);
  return { rawDay, displayDay, isBeyondCycle };
}

export function getDayInfo(variety: MushroomVarietyId, day: number): DayInfo {
  const kb = getKnowledgeBase(variety);
  const clamped = Math.min(Math.max(1, day), kb.totalDays);
  return kb.days.find((d) => d.day === clamped) ?? kb.days[0];
}

export function getStageForDay(variety: MushroomVarietyId, day: number): GrowthStage {
  const kb = getKnowledgeBase(variety);
  const clamped = Math.min(Math.max(1, day), kb.totalDays);
  return (
    kb.stages.find((s) => clamped >= s.dayStart && clamped <= s.dayEnd) ??
    kb.stages[kb.stages.length - 1]
  );
}

export function evaluateMetric(value: number, min: number, max: number): ConditionStatus {
  if (value < min) return 'too_low';
  if (value > max) return 'too_high';
  return 'suitable';
}

export function generateStageWarnings(
  variety: MushroomVarietyId,
  stage: GrowthStage,
  temp: number,
  humidity: number
): EnvironmentalWarning[] {
  const warnings: EnvironmentalWarning[] = [];
  const tempStatus = evaluateMetric(temp, stage.tempMin, stage.tempMax);
  const humStatus = evaluateMetric(humidity, stage.humidityMin, stage.humidityMax);

  if (tempStatus === 'too_high') {
    const isCriticalHeat = temp >= stage.tempMax + 4;
    warnings.push({
      id: 'temp_high',
      severity: isCriticalHeat ? 'high' : 'medium',
      title: {
        en: `Temperature is too high (${temp}°C vs ${stage.tempMin}–${stage.tempMax}°C)`,
        mr: `तापमान शिफारस मर्यादेपेक्षा जास्त आहे (${temp}°C / योग्य: ${stage.tempMin}–${stage.tempMax}°C)`,
      },
      explanation: {
        en:
          stage.id === 'pinning' || stage.id === 'button_growth' || stage.id === 'slitting_pinning'
            ? 'Warm air prevents pinheads from forming, causes elongated weak stems, and encourages green or orange mold.'
            : 'Excess heat can overheat the substrate core, slow or kill healthy mycelium, and invite competitor molds.',
        mr:
          stage.id === 'pinning' || stage.id === 'button_growth' || stage.id === 'slitting_pinning'
            ? 'जास्त उष्णतेमुळे कोंब फुटणे थांबते, देठ लांब व कमकुवत होतात आणि हिरवी/नारिंगी बुरशी वाढते.'
            : 'जास्त उष्णतेमुळे बॅग/कंपोस्टच्या आत गरमी वाढून चांगली बुरशी कमकुवत होते व खराब बुरशी येऊ शकते.',
      },
      action: {
        en: 'Open cool night ventilation, dampen gunny bags on windows, sprinkle cool water on shed floor (not directly on spawn beds), and shade the roof.',
        mr: 'रात्रीची थंड हवा खोलीत घ्या, खिडक्यांवर ओले गोणपाट लावा, फरशीवर थंड पाणी शिंपडा (थेट बेडवर नाही) व छतावर सावली करा.',
      },
    });
  } else if (tempStatus === 'too_low') {
    warnings.push({
      id: 'temp_low',
      severity: temp <= stage.tempMin - 4 ? 'high' : 'medium',
      title: {
        en: `Temperature is too low (${temp}°C vs ${stage.tempMin}–${stage.tempMax}°C)`,
        mr: `तापमान शिफारस मर्यादेपेक्षा कमी आहे (${temp}°C / योग्य: ${stage.tempMin}–${stage.tempMax}°C)`,
      },
      explanation: {
        en: 'Cold air slows down mycelial metabolism and delays fruiting body expansion, stretching out harvest days.',
        mr: 'अति थंड हवेमुळे बुरशीची वाढ मंदावते आणि अळिंबी तयार होण्यास जास्त दिवस लागतात.',
      },
      action: {
        en: 'Close cold drafts at night, seal door gaps with plastic curtains, and allow gentle midday warmth without drying the air.',
        mr: 'रात्रीचे थंड वारे रोखण्यासाठी दरवाजे व फटी बंद ठेवा आणि दिवसा सौम्य उबदारपणा टिकवा.',
      },
    });
  }

  if (humStatus === 'too_low') {
    warnings.push({
      id: 'hum_low',
      severity: humidity <= stage.humidityMin - 12 ? 'high' : 'medium',
      title: {
        en: `Humidity is too low (${humidity}% vs ${stage.humidityMin}–${stage.humidityMax}%)`,
        mr: `आर्द्रता खूप कमी आहे (${humidity}% / योग्य: ${stage.humidityMin}–${stage.humidityMax}%)`,
      },
      explanation: {
        en:
          stage.id === 'spawn_run' || stage.id === 'colonization'
            ? 'Dry room air can dry out exposed compost surfaces or straw around breathing holes.'
            : 'Dry air dries out delicate mushroom pinheads and caps, causing cracked, curled, or aborted mushrooms.',
        mr:
          stage.id === 'spawn_run' || stage.id === 'colonization'
            ? 'कोरड्या हवेमुळे कंपोस्टचा वरचा थर किंवा पिशवीतील छिद्रांजवळचा पेंढा सुकू शकतो.'
            : 'कोरड्या हवेमुळे लहान कोंब सुकून मरतात किंवा टोप्यांना तडे जाऊन वाढ खुंटते.',
      },
      action: {
        en:
          variety === 'button' && stage.id === 'spawn_run'
            ? 'Keep compost covered/undisturbed and wet the walls, floor, or hanging wet sacks to raise room humidity without soaking the compost.'
            : 'Use a fine nozzle mist sprayer to mist the air, walls, and wet floor cloths 2–3 times daily. Avoid blasting heavy water jets directly onto pinheads.',
        mr:
          variety === 'button' && stage.id === 'spawn_run'
            ? 'कंपोस्टवर थेट पाणी न मारता खोलीच्या भिंती, फरशी आणि लटकवलेले गोणपाट ओले करून आर्द्रता वाढवा.'
            : 'सूक्ष्म फवाऱ्याने (Mist sprayer) दिवसातून २–३ वेळा हवेत, भिंतींवर व फरशीवर धुके फवारा. थेट कोंबांवर जोरात धार मारू नका.',
      },
    });
  } else if (humStatus === 'too_high') {
    warnings.push({
      id: 'hum_high',
      severity: humidity >= 94 ? 'high' : 'medium',
      title: {
        en: `Humidity is very high (${humidity}% vs ${stage.humidityMin}–${stage.humidityMax}%)`,
        mr: `आर्द्रता अति जास्त आहे (${humidity}% / योग्य: ${stage.humidityMin}–${stage.humidityMax}%)`,
      },
      explanation: {
        en: 'Excess standing moisture prevents evaporation from mushroom caps, triggering bacterial blotch (brown spots), cobweb mold, and waterlogged substrate.',
        mr: 'जास्त साचलेल्या ओलाव्यामुळे अळिंबीवर पाणी साचून तपकिरी डाग, कॉबवेब बुरशी आणि कुजवा होऊ शकतो.',
      },
      action: {
        en: 'Stop water spraying immediately, drain any floor puddles, and gently increase fresh air circulation until droplets evaporate cleanly.',
        mr: 'पाणी फवारणी तात्काळ थांबवा, फरशीवरील पाणी पुसून टाका आणि ताज्या हवेचा प्रवाह थोडा वाढवा.',
      },
    });
  }

  // Always add stage-specific ventilation reminder if in fruiting stages
  if (
    (variety === 'button' && (stage.id === 'pinning' || stage.id === 'button_growth')) ||
    (variety === 'oyster' && (stage.id === 'slitting_pinning' || stage.id === 'fruiting_fanning'))
  ) {
    if (tempStatus === 'suitable' && humStatus === 'suitable') {
      warnings.push({
        id: 'ventilation_reminder',
        severity: 'medium',
        title: {
          en: 'Fresh air circulation is critical during fruiting',
          mr: 'फळधारणेवेळी ताजी हवा खेळती ठेवणे अत्यंत आवश्यक आहे',
        },
        explanation: {
          en: 'Even when temperature and humidity look ideal, trapped CO₂ causes tall deformed stems and small caps.',
          mr: 'तापमान व आर्द्रता योग्य असली तरी बंद खोलीत CO₂ साचल्यास देठ लांब होतात आणि टोप्या लहान राहतात.',
        },
        action: {
          en: 'Ensure regular fresh air exchange through screened vents while keeping humidity steady.',
          mr: 'जाळीदार खिडक्यांतून नियमित ताजी हवा आत येऊ द्या आणि सोबत आर्द्रता टिकवून ठेवा.',
        },
      });
    }
  }

  return warnings;
}
