// Localized Frost & Extreme Agro-Climatic Alert Engine across all VerdeScan Locales
import type { Locale, Plant } from '@verdescan/shared';
import { KB_CROPS } from '@verdescan/kb';
import type { FullWeatherReport } from './weather';
import {
  DEFAULT_WEATHER_ALERT_PREFS,
  sanitizeWeatherAlertPrefs,
  type WeatherAlertPrefs,
} from './weatherAlertPrefs';

export type WeatherAlertType =
  | 'frost_freeze'
  | 'frost_risk'
  | 'heatwave'
  | 'high_wind'
  | 'heavy_rain'
  | 'extreme_uv'
  | 'fungal_risk'
  | 'drought';

export type WeatherAlertSeverity = 'critical' | 'warning' | 'advisory';

export interface LocalizedWeatherAlert {
  id: string;
  signature: string;
  type: WeatherAlertType;
  severity: WeatherAlertSeverity;
  severityLabel: string;
  timingLabel: string;
  locationShort: string;
  metricSummary: string;
  isForecastLookahead: boolean;
  title: string;
  description: string;
  checklist: string[];
  affectedCrops: string[];
  affectedCropsHeading: string;
  frostSeasonNote?: string;
  askBotanistLabel: string;
  askBotanistPrompt: string;
  careGuideLabel: string;
  showStepsLabel: string;
  hideStepsLabel: string;
  dismissLabel: string;
}

export interface EvaluateAlertOptions {
  prefs?: Partial<WeatherAlertPrefs>;
  gardenPlants?: Plant[];
}

export type SprayWindowStatus = 'safe' | 'caution' | 'avoid';

export interface SprayWindowEvaluation {
  status: SprayWindowStatus;
  badgeLabel: string;
  title: string;
  reason: string;
  windowHint: string;
  windKmh: number;
  windGustsKmh: number;
  dewSpreadC: number;
  humidityPct: number;
  rainChancePct: number;
  metricsLabels: {
    title: string;
    wind: string;
    dewSpread: string;
    rainRisk: string;
  };
}

export interface LegacyWeatherLike {
  city: string;
  temperature: number;
  humidity: number;
  windSpeed: number;
  condition: string;
  source?: 'gps' | 'manual' | 'preset';
}

interface AlertCopyBundle {
  severity: Record<WeatherAlertSeverity, string>;
  liveLabel: string;
  forecastLabel: string;
  askBotanistLabel: string;
  showStepsLabel: string;
  hideStepsLabel: string;
  dismissLabel: string;
  todayWord: string;
  tomorrowWord: string;
  alerts: Record<
    WeatherAlertType,
    {
      title: (city: string, metric: string, day?: string) => string;
      description: (city: string, metric: string, day?: string) => string;
      checklist: string[];
      careGuideLabel: string;
      botanistPrompt: (city: string, metric: string, day?: string) => string;
    }
  >;
}

const ALERT_COPY: Record<Locale, AlertCopyBundle> = {
  en: {
    severity: {
      critical: 'Critical Alert',
      warning: 'Weather Warning',
      advisory: 'Field Advisory',
    },
    liveLabel: 'Live Conditions',
    forecastLabel: '48h Forecast',
    askBotanistLabel: 'Ask AI Botanist',
    showStepsLabel: 'Protection steps',
    hideStepsLabel: 'Hide steps',
    dismissLabel: 'Dismiss alert',
    todayWord: 'Today',
    tomorrowWord: 'Tomorrow',
    alerts: {
      frost_freeze: {
        title: (city, metric, day) =>
          day
            ? `Hard Freeze Warning in ${city} (${metric} ${day})`
            : `Hard Freeze Warning in ${city} (${metric})`,
        description: (city, metric) =>
          `Sub-freezing temperatures (${metric}) detected for ${city}. Ice crystals can rupture plant cell walls in tender seedlings, tomatoes, peppers, and fruiting foliage.`,
        checklist: [
          'Cover outdoor beds with frost cloth, burlap, or straw mulch before dusk.',
          'Water dry root zones lightly mid-afternoon so moist soil retains radiant heat.',
          'Move potted tropicals and young seedlings into shelter or a cold frame.',
        ],
        careGuideLabel: 'Frost Protection',
        botanistPrompt: (city, metric) =>
          `Emergency frost protocol for ${city} at ${metric}: which sensitive crops need immediate cover and how do I treat cold-damaged leaves tomorrow?`,
      },
      frost_risk: {
        title: (city, metric, day) =>
          day
            ? `Chilling & Frost Risk in ${city} (${metric} · ${day})`
            : `Chilling & Cold Shock Risk in ${city} (${metric})`,
        description: (city, metric, day) =>
          `Overnight temperatures around ${city} are dropping to ${metric}${day ? ` (${day})` : ''}. Warm-season crops risk stunted growth and blossom drop without insulation.`,
        checklist: [
          'Drape breathable row covers over tomatoes, okra, peppers, and cucurbits tonight.',
          'Hold off nitrogen fertilizing until nighttime lows stabilize above 10°C.',
          'Avoid pruning cold-tender shoots right before a chill snap.',
        ],
        careGuideLabel: 'Cold Shock Guide',
        botanistPrompt: (city, metric) =>
          `Night temperatures in ${city} are dropping to ${metric}. Which vegetables need row covers tonight and should I irrigate beforehand?`,
      },
      heatwave: {
        title: (city, metric) => `Extreme Heatwave Warning in ${city} (${metric})`,
        description: (city, metric) =>
          `Intense heat (${metric}) around ${city} accelerates blossom drop, leaf scorch, and root stress. Shift irrigation strictly to early morning.`,
        checklist: [
          'Deep-water root zones before 7:30 AM to minimize midday evaporation.',
          'Spread 5–7 cm of organic mulch over bare soil to cool shallow roots.',
          'Rig temporary 30–50% shade cloth over leafy greens and fruiting trusses.',
        ],
        careGuideLabel: 'Heat Stress Care',
        botanistPrompt: (city, metric) =>
          `Extreme heat alert in ${city} (${metric}): how should I adjust watering frequency, mulching, and shade netting to prevent blossom drop?`,
      },
      high_wind: {
        title: (city, metric) => `Severe Wind & Gale Alert in ${city} (${metric})`,
        description: (city, metric) =>
          `High wind gusts (${metric}) in ${city} can snap trellised stems, desiccate leaves, and drift foliar sprays off-target.`,
        checklist: [
          'Reinforce tall stakes, trellises, and banana or maize props immediately.',
          'Pause all foliar nutrient or organic pesticide spraying until winds calm.',
          'Latch greenhouse vents and anchor lightweight cold frames or pots.',
        ],
        careGuideLabel: 'Windbreak Tips',
        botanistPrompt: (city, metric) =>
          `High winds (${metric}) forecasted in ${city}. How can I brace tall crops and protect leaves from windburn?`,
      },
      heavy_rain: {
        title: (city, metric) => `Heavy Rain & Storm Alert in ${city} (${metric})`,
        description: (city, metric) =>
          `Heavy downpours (${metric}) around ${city} waterlog root zones and splash soil-borne blight spores onto lower foliage.`,
        checklist: [
          'Clear drainage channels and raised-bed furrows to prevent standing water.',
          'Pause irrigation schedules and delay foliar spraying until canopies dry.',
          'Mulch bare soil around tomatoes and peppers to block rain-splash spores.',
        ],
        careGuideLabel: 'Storm Drainage',
        botanistPrompt: (city, metric) =>
          `Heavy rain alert (${metric}) in ${city}. What fungal diseases should I scout for afterward and how do I protect roots from waterlogging?`,
      },
      extreme_uv: {
        title: (city, metric) => `Extreme UV & Sunscald Alert in ${city} (${metric})`,
        description: (city, metric) =>
          `Peak UV radiation (${metric}) in ${city} risks fruit sunscald on peppers and tomatoes plus rapid topsoil drying.`,
        checklist: [
          'Keep healthy upper foliage intact so natural leaf canopies shade ripening fruit.',
          'Apply afternoon shade netting over exposed beds from 11:00 AM to 3:30 PM.',
          'Avoid foliar oil sprays in direct sun to prevent leaf burn.',
        ],
        careGuideLabel: 'Sunscald Care',
        botanistPrompt: (city, metric) =>
          `UV index reached ${metric} in ${city}. How do I protect peppers, tomatoes, and young transplants from sunscald?`,
      },
      fungal_risk: {
        title: (city, metric) => `High Fungal & Mildew Pressure in ${city} (${metric})`,
        description: (city, metric) =>
          `Warm, humid air (${metric}) in ${city} creates rapid germination conditions for downy mildew, powdery mildew, and early blight.`,
        checklist: [
          'Water strictly at soil level in the morning so foliage dries fast.',
          'Prune crowded lower leaves to boost airflow through dense canopies.',
          'Scout leaf undersides early for lesions or white spore patches.',
        ],
        careGuideLabel: 'Mildew Prevention',
        botanistPrompt: (city, metric) =>
          `Warm humid conditions (${metric}) in ${city} raise fungal risk. What organic preventive sprays and pruning steps do you recommend?`,
      },
      drought: {
        title: (city, metric) => `Dry Air & Moisture Stress Advisory in ${city} (${metric})`,
        description: (city, metric) =>
          `Low ambient humidity (${metric}) around ${city} speeds soil moisture loss and favors spider mites and thrips.`,
        checklist: [
          'Inspect leaf undersides for fine webbing or stippling from spider mites.',
          'Mulch root basins deeply to lock in residual moisture between waterings.',
          'Check irrigation drip lines for clogs during dry stretches.',
        ],
        careGuideLabel: 'Dry Air Defense',
        botanistPrompt: (city, metric) =>
          `Air humidity is very low (${metric}) in ${city}. How do I prevent spider mites and keep vegetable beds hydrated?`,
      },
    },
  },
  nl: {
    severity: {
      critical: 'Kritieke Melding',
      warning: 'Weerswaarschuwing',
      advisory: 'Teeltadvies',
    },
    liveLabel: 'Actueel',
    forecastLabel: '48u Verwachting',
    askBotanistLabel: 'Vraag AI Botanicus',
    showStepsLabel: 'Beschermingsstappen',
    hideStepsLabel: 'Verberg stappen',
    dismissLabel: 'Melding sluiten',
    todayWord: 'Vandaag',
    tomorrowWord: 'Morgen',
    alerts: {
      frost_freeze: {
        title: (city, metric, day) =>
          day
            ? `Strenge Vorstwaarschuwing in ${city} (${metric} ${day})`
            : `Strenge Vorstwaarschuwing in ${city} (${metric})`,
        description: (city, metric) =>
          `Temperaturen onder nul (${metric}) verwacht in ${city}. IJskristallen kunnen plantencellen van jonge zaailingen en nachtschaden beschadigen.`,
        checklist: [
          'Dek buitenbedden voor zonsondergang af met vliesdoek of stro.',
          'Geef droge wortelzones ’s middags licht water zodat de bodem warmte vasthoudt.',
          'Zet kwetsbare kuipplanten en zaailingen binnen of in een koude bak.',
        ],
        careGuideLabel: 'Vorstbescherming',
        botanistPrompt: (city, metric) =>
          `Noodplan vorst voor ${city} bij ${metric}: welke gewassen moeten direct worden afgedekt?`,
      },
      frost_risk: {
        title: (city, metric, day) =>
          day
            ? `Koude- & Nachtvorstrisico in ${city} (${metric} · ${day})`
            : `Koude- & Nachtvorstrisico in ${city} (${metric})`,
        description: (city, metric, day) =>
          `De nachttemperatuur rond ${city} daalt naar ${metric}${day ? ` (${day})` : ''}. Warmteminnende gewassen lopen risico op koudeschade.`,
        checklist: [
          'Plaats ademend vliesdoek over tomaten, paprika’s en komkommers voor de nacht.',
          'Stel stikstofbemesting uit tot de nachttemperatuur boven 10°C blijft.',
          'Snoei geen gevoelige scheuten vlak voor een koude nacht.',
        ],
        careGuideLabel: 'Koudebescherming',
        botanistPrompt: (city, metric) =>
          `Nachttemperatuur in ${city} daalt naar ${metric}. Hoe bescherm ik jonge gewassen het best?`,
      },
      heatwave: {
        title: (city, metric) => `Extreme Hittewaarschuwing in ${city} (${metric})`,
        description: (city, metric) =>
          `Extreme hitte (${metric}) in ${city} veroorzaakt bladverbranding en bloemval. Geef uitsluitend vroeg in de ochtend water.`,
        checklist: [
          'Geef diep water bij de wortels vóór 07:30 uur.',
          'Breng 5–7 cm organische mulch aan om de wortelzone koel te houden.',
          'Span schaduwdoek (30–50%) boven bladgroenten en jonge aanplant.',
        ],
        careGuideLabel: 'Hitteprotocol',
        botanistPrompt: (city, metric) =>
          `Hittegolf in ${city} (${metric}): hoe pas ik watergift en schaduw aan tegen verdroging?`,
      },
      high_wind: {
        title: (city, metric) => `Zware Wind- & Stormwaarschuwing in ${city} (${metric})`,
        description: (city, metric) =>
          `Sterke windstoten (${metric}) in ${city} kunnen stengels breken en kassen beschadigen.`,
        checklist: [
          'Zet hoge stokken, klimrekken en ondersteuning direct extra vast.',
          'Spuit geen bladvoeding of gewasbescherming tijdens harde wind.',
          'Sluit kasramen en verzwaar losse potten en kweekbakken.',
        ],
        careGuideLabel: 'Windbescherming',
        botanistPrompt: (city, metric) =>
          `Harde wind (${metric}) in ${city}: hoe verstevig ik hoge planten tegen windschade?`,
      },
      heavy_rain: {
        title: (city, metric) => `Zware Regenwaarschuwing in ${city} (${metric})`,
        description: (city, metric) =>
          `Hevige neerslag (${metric}) in ${city} vergroot kans op wortelrot en opspattende schimmelsporen.`,
        checklist: [
          'Maak afvoergeulen vrij zodat overtollig regenwater direct wegloopt.',
          'Sla beregening over en wacht met spuiten tot het blad droog is.',
          'Bedek kale grond rond tomaten met mulch tegen opspattend water.',
        ],
        careGuideLabel: 'Afwatering & Zorg',
        botanistPrompt: (city, metric) =>
          `Zware regen (${metric}) in ${city}: op welke schimmelziekten moet ik hierna controleren?`,
      },
      extreme_uv: {
        title: (city, metric) => `Extreme UV-Straling in ${city} (${metric})`,
        description: (city, metric) =>
          `Hoge UV-index (${metric}) in ${city} kan zonnebrand op vruchten en jonge bladeren veroorzaken.`,
        checklist: [
          'Laat voldoende loof zitten om rijpende vruchten natuurlijk te beschaduwen.',
          'Gebruik schaduwdoek tussen 11:00 en 15:30 uur op kwetsbare bedden.',
          'Gebruik geen oliesprays in felle middagzon.',
        ],
        careGuideLabel: 'Zonnebrandpreventie',
        botanistPrompt: (city, metric) =>
          `UV-index ${metric} in ${city}: hoe voorkom ik zonnebrand op tomaten en paprika’s?`,
      },
      fungal_risk: {
        title: (city, metric) => `Hoog Schimmelrisico in ${city} (${metric})`,
        description: (city, metric) =>
          `Warme, vochtige lucht (${metric}) in ${city} bevordert meeldauw en phytophthora.`,
        checklist: [
          'Geef ’s ochtends water direct op de grond en houd het blad droog.',
          'Verwijder dichte onderste bladeren voor betere luchtcirculatie.',
          'Controleer de onderzijde van bladeren op sporen of vlekken.',
        ],
        careGuideLabel: 'Schimmelpreventie',
        botanistPrompt: (city, metric) =>
          `Hoge luchtvochtigheid (${metric}) in ${city}: welke biologische maatregelen helpen tegen meeldauw?`,
      },
      drought: {
        title: (city, metric) => `Droge Lucht & Spintwaarschuwing in ${city} (${metric})`,
        description: (city, metric) =>
          `Lage luchtvochtigheid (${metric}) in ${city} versnelt uitdroging en trekt spintmijten aan.`,
        checklist: [
          'Controleer bladonderzijden op fijne spinsels of gele stipjes.',
          'Houd een dikke mulchlaag aan om bodemvocht vast te houden.',
          'Controleer druppelslangen op verstoppingen.',
        ],
        careGuideLabel: 'Droogtezorg',
        botanistPrompt: (city, metric) =>
          `Zeer droge lucht (${metric}) in ${city}: hoe voorkom ik spint en droogtestress?`,
      },
    },
  },
  fr: {
    severity: {
      critical: 'Alerte Critique',
      warning: 'Alerte Météo',
      advisory: 'Conseil Agricole',
    },
    liveLabel: 'En direct',
    forecastLabel: 'Prévision 48h',
    askBotanistLabel: 'Demander au Botaniste IA',
    showStepsLabel: 'Mesures de protection',
    hideStepsLabel: 'Masquer les étapes',
    dismissLabel: 'Fermer l’alerte',
    todayWord: 'Aujourd’hui',
    tomorrowWord: 'Demain',
    alerts: {
      frost_freeze: {
        title: (city, metric, day) =>
          day ? `Alerte Gel Sévère à ${city} (${metric} ${day})` : `Alerte Gel Sévère à ${city} (${metric})`,
        description: (city, metric) =>
          `Températures négatives (${metric}) prévues à ${city}. Le gel détruit les tissus des jeunes pousses, tomates et poivrons.`,
        checklist: [
          'Couvrez les cultures sensibles avec un voile d’hivernage ou du paillis avant la nuit.',
          'Arrosez légèrement le sol sec en fin d’après-midi pour retenir la chaleur.',
          'Rentrez les pots fragiles sous abri ou châssis.',
        ],
        careGuideLabel: 'Protection Gel',
        botanistPrompt: (city, metric) =>
          `Urgence gel à ${city} (${metric}) : quelles cultures couvrir en priorité cette nuit ?`,
      },
      frost_risk: {
        title: (city, metric, day) =>
          day
            ? `Risque de Gel & Froid à ${city} (${metric} · ${day})`
            : `Risque de Choc Thermique à ${city} (${metric})`,
        description: (city, metric, day) =>
          `Les minimales nocturnes à ${city} descendent vers ${metric}${day ? ` (${day})` : ''}. Protégez les cultures d’été contre le choc froid.`,
        checklist: [
          'Installez des voiles respirants sur les jeunes plants avant le crépuscule.',
          'Suspendez l’apport d’azote tant que les nuits restent sous 10°C.',
          'Évitez de tailler les tiges tendres avant le coup de froid.',
        ],
        careGuideLabel: 'Guide Anti-Froid',
        botanistPrompt: (city, metric) =>
          `Températures nocturnes proches de ${metric} à ${city}. Comment protéger mes semis et légumes ?`,
      },
      heatwave: {
        title: (city, metric) => `Alerte Canicule Extrême à ${city} (${metric})`,
        description: (city, metric) =>
          `Forte chaleur (${metric}) à ${city} : risque de chute des fleurs et brûlure foliaire. Arrosez uniquement tôt le matin.`,
        checklist: [
          'Arrosez abondamment au pied avant 7h30 pour limiter l’évaporation.',
          'Paillez le sol (5–7 cm) pour garder les racines fraîches.',
          'Posez un filet d’ombrage (30–50 %) sur les jeunes pousses.',
        ],
        careGuideLabel: 'Soin Canicule',
        botanistPrompt: (city, metric) =>
          `Canicule à ${city} (${metric}) : comment adapter l’arrosage et l’ombrage des cultures ?`,
      },
      high_wind: {
        title: (city, metric) => `Alerte Vents Violents à ${city} (${metric})`,
        description: (city, metric) =>
          `Rafales puissantes (${metric}) à ${city} pouvant casser les tuteurs et dessécher le feuillage.`,
        checklist: [
          'Renforcez immédiatement les tuteurs, treillis et abris.',
          'Reportez toute pulvérisation foliaire jusqu’au retour du calme.',
          'Fermez les ouvrants de serre et lestez les bacs légers.',
        ],
        careGuideLabel: 'Protection Vent',
        botanistPrompt: (city, metric) =>
          `Vents violents (${metric}) à ${city} : comment protéger les plants hauts et tuteurés ?`,
      },
      heavy_rain: {
        title: (city, metric) => `Alerte Pluies Intenses à ${city} (${metric})`,
        description: (city, metric) =>
          `Fortes précipitations (${metric}) à ${city} favorisant l’asphyxie racinaire et le mildiou par éclaboussures.`,
        checklist: [
          'Dégagez les rigoles de drainage pour éviter l’eau stagnante.',
          'Coupez l’irrigation et attendez que le feuillage sèche avant de traiter.',
          'Paillez la terre nue autour des tomates et piments.',
        ],
        careGuideLabel: 'Drainage & Soins',
        botanistPrompt: (city, metric) =>
          `Fortes pluies (${metric}) à ${city} : quelles maladies surveiller après l’averse ?`,
      },
      extreme_uv: {
        title: (city, metric) => `Alerte UV Extrêmes à ${city} (${metric})`,
        description: (city, metric) =>
          `Indice UV élevé (${metric}) à ${city} : risque d’échaudure sur les fruits exposés.`,
        checklist: [
          'Conservez le feuillage supérieur pour ombrager naturellement les fruits.',
          'Ombrez les planches exposées entre 11h00 et 15h30.',
          'Évitez les huiles horticoles en plein soleil.',
        ],
        careGuideLabel: 'Protection Solaire',
        botanistPrompt: (city, metric) =>
          `Indice UV ${metric} à ${city} : comment éviter les brûlures solaires sur mes tomates et poivrons ?`,
      },
      fungal_risk: {
        title: (city, metric) => `Risque Fongique Élevé à ${city} (${metric})`,
        description: (city, metric) =>
          `Chaleur humide (${metric}) à ${city} idéale pour l’oïdium et le mildiou.`,
        checklist: [
          'Arrosez au pied le matin sans mouiller les feuilles.',
          'Effeuillez légèrement la base pour améliorer l’aération.',
          'Inspectez le revers des feuilles dès l’aube.',
        ],
        careGuideLabel: 'Prévention Mildiou',
        botanistPrompt: (city, metric) =>
          `Humidité élevée (${metric}) à ${city} : quels soins bio préventifs contre le mildiou ?`,
      },
      drought: {
        title: (city, metric) => `Air Sec & Risque d’Acariens à ${city} (${metric})`,
        description: (city, metric) =>
          `Faible humidité (${metric}) à ${city} accélérant le stress hydrique et les tétranyques.`,
        checklist: [
          'Inspectez le dessous des feuilles pour repérer les toiles fines.',
          'Renforcez le paillage organique au pied des plantes.',
          'Vérifiez le débit des lignes de goutte-à-goutte.',
        ],
        careGuideLabel: 'Défense Sécheresse',
        botanistPrompt: (city, metric) =>
          `Air très sec (${metric}) à ${city} : comment prévenir les araignées rouges et la sécheresse ?`,
      },
    },
  },
  es: {
    severity: {
      critical: 'Alerta Crítica',
      warning: 'Aviso Meteorológico',
      advisory: 'Aviso Agrícola',
    },
    liveLabel: 'En vivo',
    forecastLabel: 'Pronóstico 48h',
    askBotanistLabel: 'Consultar Botánico IA',
    showStepsLabel: 'Pasos de protección',
    hideStepsLabel: 'Ocultar pasos',
    dismissLabel: 'Cerrar alerta',
    todayWord: 'Hoy',
    tomorrowWord: 'Mañana',
    alerts: {
      frost_freeze: {
        title: (city, metric, day) =>
          day ? `Alerta de Helada Severa en ${city} (${metric} ${day})` : `Alerta de Helada Severa en ${city} (${metric})`,
        description: (city, metric) =>
          `Temperaturas bajo cero (${metric}) en ${city}. El hielo puede dañar tejidos celulares en plántulas, tomates y chiles.`,
        checklist: [
          'Cubre los cultivos con manta térmica o paja seca antes del anochecer.',
          'Riega suavemente el suelo seco a media tarde para conservar calor.',
          'Traslada macetas y almácigos tiernos bajo techo o invernadero.',
        ],
        careGuideLabel: 'Protección Helada',
        botanistPrompt: (city, metric) =>
          `Emergencia de helada en ${city} (${metric}): ¿qué cultivos cubrir de inmediato y cómo recuperar hojas dañadas?`,
      },
      frost_risk: {
        title: (city, metric, day) =>
          day
            ? `Riesgo de Helada Nocturna en ${city} (${metric} · ${day})`
            : `Riesgo de Choque por Frío en ${city} (${metric})`,
        description: (city, metric, day) =>
          `Las mínimas en ${city} bajarán a ${metric}${day ? ` (${day})` : ''}. Protege cultivos cálidos frente al daño por frío.`,
        checklist: [
          'Coloca cubierta transpirable sobre tomates, pimientos y cucurbitáceas.',
          'Pausa fertilizantes nitrogenados hasta superar los 10°C nocturnos.',
          'Evita podas antes de noches frías.',
        ],
        careGuideLabel: 'Guía Anti-Frío',
        botanistPrompt: (city, metric) =>
          `Mínimas de ${metric} en ${city}. ¿Cómo protejo hoy los cultivos sensibles?`,
      },
      heatwave: {
        title: (city, metric) => `Alerta de Calor Extremo en ${city} (${metric})`,
        description: (city, metric) =>
          `Calor intenso (${metric}) en ${city}: riesgo de caída de flores y quemadura foliar. Riega temprano en la mañana.`,
        checklist: [
          'Riega profundamente en la base antes de las 7:30 AM.',
          'Aplica 5–7 cm de acolchado orgánico para refrescar las raíces.',
          'Instala malla sombra del 30–50% en cultivos tiernos.',
        ],
        careGuideLabel: 'Cuidado Calor',
        botanistPrompt: (city, metric) =>
          `Ola de calor (${metric}) en ${city}: ¿cómo ajustar riego y sombreado para evitar caída de flor?`,
      },
      high_wind: {
        title: (city, metric) => `Alerta de Viento Fuerte en ${city} (${metric})`,
        description: (city, metric) =>
          `Ráfagas intensas (${metric}) en ${city} pueden quebrar tutores y deshidratar el follaje.`,
        checklist: [
          'Refuerza estacas, espalderas y cultivos altos de inmediato.',
          'Suspende aplicaciones foliares hasta que baje el viento.',
          'Asegura cubiertas, macetas y ventilas de invernadero.',
        ],
        careGuideLabel: 'Guía Viento',
        botanistPrompt: (city, metric) =>
          `Vientos fuertes (${metric}) en ${city}: ¿cómo asegurar tutores y proteger los tallos?`,
      },
      heavy_rain: {
        title: (city, metric) => `Alerta de Lluvia Intensa en ${city} (${metric})`,
        description: (city, metric) =>
          `Lluvias fuertes (${metric}) en ${city} saturan las raíces y salpican esporas de tizón a las hojas bajas.`,
        checklist: [
          'Despeja surcos y drenajes para evitar encharcamientos.',
          'Detén el riego programado y no pulverices hasta que seque el follaje.',
          'Coloca acolchado alrededor de tomates y pimientos.',
        ],
        careGuideLabel: 'Drenaje y Salud',
        botanistPrompt: (city, metric) =>
          `Lluvia intensa (${metric}) en ${city}: ¿qué hongos vigilar tras el temporal?`,
      },
      extreme_uv: {
        title: (city, metric) => `Alerta de Radiación UV Extrema en ${city} (${metric})`,
        description: (city, metric) =>
          `Índice UV muy alto (${metric}) en ${city} con riesgo de golpe de sol en frutos.`,
        checklist: [
          'Mantén follaje superior sano para dar sombra natural al fruto.',
          'Usa malla sombra entre las 11:00 AM y 3:30 PM.',
          'Evita aceites foliares bajo sol directo.',
        ],
        careGuideLabel: 'Protección Solar',
        botanistPrompt: (city, metric) =>
          `Índice UV ${metric} en ${city}: ¿cómo prevenir quemaduras solares en frutos y hojas?`,
      },
      fungal_risk: {
        title: (city, metric) => `Riesgo Alto de Hongos en ${city} (${metric})`,
        description: (city, metric) =>
          `Calor húmedo (${metric}) en ${city} acelera mildiu y tizón temprano.`,
        checklist: [
          'Riega solo al pie por la mañana para secar hojas rápido.',
          'Poda hojas bajas densas para mejorar la ventilación.',
          'Revisa el envés de las hojas buscando manchas tempranas.',
        ],
        careGuideLabel: 'Control Mildiu',
        botanistPrompt: (city, metric) =>
          `Humedad alta (${metric}) en ${city}: ¿qué prevención orgánica recomiendas contra hongos?`,
      },
      drought: {
        title: (city, metric) => `Aviso de Aire Seco y Ácaros en ${city} (${metric})`,
        description: (city, metric) =>
          `Baja humedad (${metric}) en ${city} acelera la evaporación y plagas de araña roja.`,
        checklist: [
          'Revisa el envés foliar buscando telarañas finas o punteado.',
          'Acolcha alrededor de los tallos para retener humedad.',
          'Verifica goteros y líneas de riego.',
        ],
        careGuideLabel: 'Defensa Sequía',
        botanistPrompt: (city, metric) =>
          `Humedad muy baja (${metric}) en ${city}: ¿cómo evitar araña roja y estrés hídrico?`,
      },
    },
  },
  tw: {
    severity: {
      critical: 'Kɔkɔbɔ Kɛse',
      warning: 'Ewiem Nsakrae',
      advisory: 'Afotu Pa',
    },
    liveLabel: 'Seesei Tehea',
    forecastLabel: 'Nnafua 2 Nsɛm',
    askBotanistLabel: 'Bisa AI Afifideɛ Nyansafo',
    showStepsLabel: 'Ahobammɔ Kwan',
    hideStepsLabel: 'Kata so',
    dismissLabel: 'Yi kɔkɔbɔ fi hɔ',
    todayWord: 'Ɛnnɛ',
    tomorrowWord: 'Ɔkyena',
    alerts: {
      frost_freeze: {
        title: (city, metric, day) =>
          day ? `Awɔw Kɛse Kɔkɔbɔ wɔ ${city} (${metric} ${day})` : `Awɔw Kɛse Kɔkɔbɔ wɔ ${city} (${metric})`,
        description: (city, metric) =>
          `Awɔw ano yɛ den (${metric}) wɔ ${city}. Ebetumi asɛe afifideɛ nketewa, ntoosi ne mako nhaban.`,
        checklist: [
          'Fa ntoma anaa wura a aho kata afifideɛ so ansa na ade asa.',
          'Gugu nsuo kakra wɔ ntini ase awia na asase no akura hyew mu.',
          'Fa nkuku mu afifideɛ hyɛ dan mu anaa baabi a awɔw nni.',
        ],
        careGuideLabel: 'Awɔw Ahobammɔ',
        botanistPrompt: (city, metric) =>
          `Awɔw kɛse wɔ ${city} (${metric}): afifideɛ bɛn na ɛhia ahobammɔ ntɛm?`,
      },
      frost_risk: {
        title: (city, metric, day) =>
          day ? `Anadwo Awɔw Kɔkɔbɔ wɔ ${city} (${metric} · ${day})` : `Awɔw Ho Kɔkɔbɔ wɔ ${city} (${metric})`,
        description: (city, metric, day) =>
          `Anadwo awɔw wɔ ${city} rebɛsi ${metric}${day ? ` (${day})` : ''}. Bɔ afifideɛ a ɛmpɛ awɔw ho ban.`,
        checklist: [
          'Kata ntoosi ne mako so anadwo yi na awɔw anka wɔn.',
          'Twɛn na nwunu no nkɔ soro ansa na wode nnuru agu so.',
          'Ntwitwa nhaban ansa na awɔw aba.',
        ],
        careGuideLabel: 'Awɔw Akwan',
        botanistPrompt: (city, metric) =>
          `Anadwo awɔw rebɛsi ${metric} wɔ ${city}. Mɛyɛ dɛn abɔ me afifideɛ ho ban?`,
      },
      heatwave: {
        title: (city, metric) => `Owia Hyew Kɛse wɔ ${city} (${metric})`,
        description: (city, metric) =>
          `Owia ano yɛ den (${metric}) wɔ ${city}. Gugu afifideɛ so nsuo anɔpahema na nhwiren anhwe ase.`,
        checklist: [
          'Gugu nsuo pii wɔ ntini ase ansa na 7:30 AM aduru.',
          'Fa wura a aho kata asase no so na ntini no anya nwunu.',
          'Siw owia ano kakra ma afifideɛ nketewa.',
        ],
        careGuideLabel: 'Owia Ahobammɔ',
        botanistPrompt: (city, metric) =>
          `Hyew kɛse wɔ ${city} (${metric}): sɛn na mɛhwɛ nsuogugu ne nwunu so?`,
      },
      high_wind: {
        title: (city, metric) => `Mframa Kɛse Kɔkɔbɔ wɔ ${city} (${metric})`,
        description: (city, metric) =>
          `Mframa a ano yɛ den (${metric}) wɔ ${city} betumi abu afifideɛ nnuaba ne mpampam.`,
        checklist: [
          'Hyɛ nnua ne afifideɛ akɛse akyi den ntɛm.',
          'Gyae nnuru pɛtɛ kosi sɛ mframa bɛbrɛ ase.',
          'To afuw mu nneɛma a emu nyɛ duru mu.',
        ],
        careGuideLabel: 'Mframa Ahobammɔ',
        botanistPrompt: (city, metric) =>
          `Mframa kɛse (${metric}) wɔ ${city}: sɛn na mɛbɔ me afifideɛ atenten ho ban?`,
      },
      heavy_rain: {
        title: (city, metric) => `Osu Kɛse Kɔkɔbɔ wɔ ${city} (${metric})`,
        description: (city, metric) =>
          `Osu tɔ kɛse (${metric}) wɔ ${city} ma nsuo taa ntini ase na ɛde nyarewa ba nhaban so.`,
        checklist: [
          'Bue nsuokwan mu na nsuo nntaa afuw no mu.',
          'Gyae nsuogugu kosi sɛ nhaban bɛho.',
          'Fa wura kata asase ho na dɔteɛ amfa nyarewa ammɔ nhaban so.',
        ],
        careGuideLabel: 'Osu Ahobammɔ',
        botanistPrompt: (city, metric) =>
          `Osu kɛse (${metric}) wɔ ${city}: nhaban nyarewa bɛn na ɛsɛ sɛ mehwɛ yiye wɔ ho?`,
      },
      extreme_uv: {
        title: (city, metric) => `Owia Hann Den Kɔkɔbɔ wɔ ${city} (${metric})`,
        description: (city, metric) =>
          `Owia hyew (${metric}) wɔ ${city} betumi ahye nnuaba ne nhaban foforɔ.`,
        checklist: [
          'Gyae nhaban a ɛwɔ soro ma ɛmmɔ nnuaba ho ban.',
          'Bɔ nwunu ma afifideɛ fi 11:00 AM kosi 3:30 PM.',
          'Mmpɛtɛ ngo nnuru awia ketee.',
        ],
        careGuideLabel: 'Owia Ho Banbɔ',
        botanistPrompt: (city, metric) =>
          `Owia UV (${metric}) wɔ ${city}: sɛn na mɛsiw owia hye ano?`,
      },
      fungal_risk: {
        title: (city, metric) => `Nhaban Nyarewa Kɔkɔbɔ wɔ ${city} (${metric})`,
        description: (city, metric) =>
          `Hyew ne nwunu (${metric}) wɔ ${city} ma fungus nyarewa trɛ ntɛm.`,
        checklist: [
          'Gugu nsuo wɔ ntini ase anɔpa nko ara.',
          'Yi nhaban a ɛkyere wɔ ase na mframa afa mu.',
          'Hwɛ nhaban ase anɔpa biara.',
        ],
        careGuideLabel: 'Nyarewa Ahobammɔ',
        botanistPrompt: (city, metric) =>
          `Nwunu pii (${metric}) wɔ ${city}: aduru bɛn na ɛsiw nhaban nyarewa ano?`,
      },
      drought: {
        title: (city, metric) => `Ewiem Aho Kɔkɔbɔ wɔ ${city} (${metric})`,
        description: (city, metric) =>
          `Ewiem aho (${metric}) wɔ ${city} ma asase ho ntɛm na ɛma nkoaa ba.`,
        checklist: [
          'Hwɛ nhaban ase sɛ nkoaa wɔ hɔ anaa.',
          'Fa wura kata ntini ho ma asase nkura nsuo.',
          'Hwɛ nsuo nkwan mu na asi.',
        ],
        careGuideLabel: 'Ewiem Aho Banbɔ',
        botanistPrompt: (city, metric) =>
          `Ewiem aho (${metric}) wɔ ${city}: sɛn na mɛbɔ afifideɛ ho ban afi nkoaa ho?`,
      },
    },
  },
  ha: {
    severity: {
      critical: 'Gargaɗin Gaggawa',
      warning: 'Gargaɗin Yanayi',
      advisory: 'Shawarar Gona',
    },
    liveLabel: 'Yanzu-Yanzu',
    forecastLabel: 'Hasashen Awa 48',
    askBotanistLabel: 'Tambayi Masanin AI',
    showStepsLabel: 'Matakan kariya',
    hideStepsLabel: 'Ɓoye matakai',
    dismissLabel: 'Rufe gargaɗi',
    todayWord: 'Yau',
    tomorrowWord: 'Gobe',
    alerts: {
      frost_freeze: {
        title: (city, metric, day) =>
          day ? `Gargaɗin Sanyi Mai Tsauri a ${city} (${metric} ${day})` : `Gargaɗin Sanyi Mai Tsauri a ${city} (${metric})`,
        description: (city, metric) =>
          `Matsanancin sanyi (${metric}) a ${city} na iya lalata ƙwayoyin shuka a kan tumatur, barkono da sabbin dashe.`,
        checklist: [
          'Rufe shukoki da mayafi mai sauƙi ko busasshiyar ciyawa kafin faɗuwar rana.',
          'Shayar da ƙasa kaɗan da yamma don ƙasa ta riƙe ɗumi.',
          'Shigar da tukwanen shuka masu rauni cikin gida.',
        ],
        careGuideLabel: 'Kariyar Sanyi',
        botanistPrompt: (city, metric) =>
          `Gargaɗin sanyi (${metric}) a ${city}: waɗanne shukoki ne ke buƙatar rufewa nan take?`,
      },
      frost_risk: {
        title: (city, metric, day) =>
          day ? `Barazanar Sanyin Dare a ${city} (${metric} · ${day})` : `Gargaɗin Sanyi a ${city} (${metric})`,
        description: (city, metric, day) =>
          `Zafin dare a ${city} zai sauka zuwa ${metric}${day ? ` (${day})` : ''}. A kare shukokin rani daga sanyi.`,
        checklist: [
          'Rufe tumatur, kuɓewa da barkono da mayafin gona da dare.',
          'Dakatar da zuba takin nitrogen har sanyi ya rage.',
          'Guji datse ganye kafin daren sanyi.',
        ],
        careGuideLabel: 'Shirin Sanyi',
        botanistPrompt: (city, metric) =>
          `Sanyi zai kai ${metric} da dare a ${city}. Ta yaya zan kare shukokina?`,
      },
      heatwave: {
        title: (city, metric) => `Gargaɗin Zafi Mai Tsanani a ${city} (${metric})`,
        description: (city, metric) =>
          `Zafi mai tsanani (${metric}) a ${city} na sa furen shuka faɗuwa da ƙonewar ganye. Shayar da safe kawai.`,
        checklist: [
          'Shayar da tushen shuka sosai kafin ƙarfe 7:30 na safe.',
          'Sanya busasshiyar ciyawa a kan ƙasa don sanyaya saiwoyi.',
          'Sanya inuwa (30–50%) a kan sabbin dashe.',
        ],
        careGuideLabel: 'Kariyar Zafi',
        botanistPrompt: (city, metric) =>
          `Zafi (${metric}) a ${city}: ta yaya zan tsara ban ruwa da inuwa?`,
      },
      high_wind: {
        title: (city, metric) => `Gargaɗin Iska Mai Ƙarfi a ${city} (${metric})`,
        description: (city, metric) =>
          `Iska mai ƙarfi (${metric}) a ${city} na iya karya dogayen shukoki da turaku.`,
        checklist: [
          'Ƙarfafa turaku da igiyoyin tallafi na shukoki nan take.',
          'Dakatar da feshin magani har iska ta lafa.',
          'Rufe tagogin gidan shuka kuma a ɗaure tukwane masu sauƙi.',
        ],
        careGuideLabel: 'Kariyar Iska',
        botanistPrompt: (city, metric) =>
          `Iska mai ƙarfi (${metric}) a ${city}: yaya zan kare dogayen shukoki?`,
      },
      heavy_rain: {
        title: (city, metric) => `Gargaɗin Ruwan Sama Mai Ƙarfi a ${city} (${metric})`,
        description: (city, metric) =>
          `Ruwa mai yawa (${metric}) a ${city} na tara ruwa a saiwa kuma yana watsa cutar fungus.`,
        checklist: [
          'Buɗe magudanar ruwa don kada ruwa ya kwanta a gona.',
          'Dakatar da ban ruwa har ganye su bushe.',
          'Rufe ƙasa da ciyawa kusa da tumatur don hana feshin ƙasa.',
        ],
        careGuideLabel: 'Magudanar Ruwa',
        botanistPrompt: (city, metric) =>
          `Ruwan sama (${metric}) a ${city}: waɗanne cututtuka zan duba bayan ruwan?`,
      },
      extreme_uv: {
        title: (city, metric) => `Gargaɗin Hasashen Rana Mai Zafi a ${city} (${metric})`,
        description: (city, metric) =>
          `Hasken UV mai ƙarfi (${metric}) a ${city} na ƙona ’ya’yan tumatur da barkono.`,
        checklist: [
          'Bar ganyen sama su rufe ’ya’yan itace daga rana.',
          'Sanya inuwa tsakanin ƙarfe 11:00 na safe zuwa 3:30 na yamma.',
          'Guji feshin mai a tsakiyar rana.',
        ],
        careGuideLabel: 'Kariyar Rana',
        botanistPrompt: (city, metric) =>
          `Hasken UV (${metric}) a ${city}: yaya zan hana ƙonewar rana a gona?`,
      },
      fungal_risk: {
        title: (city, metric) => `Barazanar Cutar Fungus a ${city} (${metric})`,
        description: (city, metric) =>
          `Danshi da ɗumi (${metric}) a ${city} na sa cutar ganye ta yaɗu da sauri.`,
        checklist: [
          'Shayar da ruwa a tushe da safe kawai.',
          'Rage cunkoson ganyen ƙasa don iska ta shiga.',
          'Duba ƙasan ganye akai-akai.',
        ],
        careGuideLabel: 'Rigakafin Fungus',
        botanistPrompt: (city, metric) =>
          `Danshi mai yawa (${metric}) a ${city}: wane maganin ganyaye ne mafi kyau?`,
      },
      drought: {
        title: (city, metric) => `Gargaɗin Bushewar Iska a ${city} (${metric})`,
        description: (city, metric) =>
          `Bushewar iska (${metric}) a ${city} na jawo ƙwari da bushewar ƙasa.`,
        checklist: [
          'Duba ƙasan ganye don gani ko akwai ƙananan yanar gizo.',
          'Ƙara ciyawa a gindin shuka don riƙe danshi.',
          'Duba bututun ban ruwa ko sun toshe.',
        ],
        careGuideLabel: 'Kariyar Fari',
        botanistPrompt: (city, metric) =>
          `Iska ta bushe (${metric}) a ${city}: ta yaya zan kare shukoki daga ƙwari?`,
      },
    },
  },
  sw: {
    severity: {
      critical: 'Tahadhari Kuu',
      warning: 'Onyo la Hali ya Hewa',
      advisory: 'Ushauri wa Shamba',
    },
    liveLabel: 'Hali ya Sasa',
    forecastLabel: 'Utabiri Saa 48',
    askBotanistLabel: 'Uliza Mtaalamu wa AI',
    showStepsLabel: 'Hatua za ulinzi',
    hideStepsLabel: 'Ficha hatua',
    dismissLabel: 'Funga tahadhari',
    todayWord: 'Leo',
    tomorrowWord: 'Kesho',
    alerts: {
      frost_freeze: {
        title: (city, metric, day) =>
          day ? `Onyo la Baridi Kali ${city} (${metric} ${day})` : `Onyo la Baridi Kali ${city} (${metric})`,
        description: (city, metric) =>
          `Halijoto ya kuganda (${metric}) huko ${city} inaweza kuharibu seli za miche midogo, nyanya na pilipili.`,
        checklist: [
          'Funika matuta kwa nguo ya baridi au nyasi kavu kabla ya machweo.',
          'Mwagilia kiasi mchana udongo ukihitaji joto la ardhi.',
          'Hamisha vyungu dhaifu ndani au kwenye chafu.',
        ],
        careGuideLabel: 'Ulinzi wa Baridi',
        botanistPrompt: (city, metric) =>
          `Dharura ya baridi kali ${city} (${metric}): mazao gani yanahitaji kufunikwa haraka?`,
      },
      frost_risk: {
        title: (city, metric, day) =>
          day
            ? `Hatari ya Baridi ya Usiku ${city} (${metric} · ${day})`
            : `Hatari ya Mshtuko wa Baridi ${city} (${metric})`,
        description: (city, metric, day) =>
          `Halijoto ya usiku ${city} itashuka hadi ${metric}${day ? ` (${day})` : ''}. Linda mazao ya joto dhidi ya baridi.`,
        checklist: [
          'Weka vifuniko vyepesi juu ya nyanya na pilipili usiku huu.',
          'Subiri kuweka mbolea ya naitrojeni hadi usiku uwe na joto >10°C.',
          'Epuka kupogoa kabla ya wimbi la baridi.',
        ],
        careGuideLabel: 'Mwongozo wa Baridi',
        botanistPrompt: (city, metric) =>
          `Halijoto ya usiku itashuka hadi ${metric} huko ${city}. Nilindeje mazao?`,
      },
      heatwave: {
        title: (city, metric) => `Onyo la Joto Kali ${city} (${metric})`,
        description: (city, metric) =>
          `Joto kali (${metric}) huko ${city} husababisha maua kuanguka na majani kuungua. Mwagilia asubuhi tu.`,
        checklist: [
          'Mwagilia mizizi kwa kina kabla ya saa 1:30 asubuhi.',
          'Tandaza matandazo (cm 5–7) kupoza udongo.',
          'Weka wavu wa kivuli (30–50%) juu ya miche michanga.',
        ],
        careGuideLabel: 'Huduma ya Joto',
        botanistPrompt: (city, metric) =>
          `Joto kali ${city} (${metric}): nirekebisheje umwagiliaji na kivuli?`,
      },
      high_wind: {
        title: (city, metric) => `Onyo la Upepo Mkali ${city} (${metric})`,
        description: (city, metric) =>
          `Upepo mkali (${metric}) huko ${city} unaweza kuvunja mashina na kuegemea miti ya msaada.`,
        checklist: [
          'Imarisha miti ya kuegemea na kamba shambani mara moja.',
          'Sitisha upuliziaji wa dawa hadi upepo utulie.',
          'Funga madirisha ya chafu na shikilia vyungu vyepesi.',
        ],
        careGuideLabel: 'Ulinzi wa Upepo',
        botanistPrompt: (city, metric) =>
          `Upepo mkali (${metric}) ${city}: nilindeje mimea mirefu?`,
      },
      heavy_rain: {
        title: (city, metric) => `Onyo la Mvua Kubwa ${city} (${metric})`,
        description: (city, metric) =>
          `Mvua kubwa (${metric}) huko ${city} hujaa kwenye mizizi na kurusha fangasi kwenye majani ya chini.`,
        checklist: [
          'Safisha mifereji ili maji yasituame kwenye matuta.',
          'Sitisha umwagiliaji hadi majani yakauke.',
          'Weka matandazo chini ya nyanya kuzuia tope kuruka.',
        ],
        careGuideLabel: 'Mifereji & Afya',
        botanistPrompt: (city, metric) =>
          `Mvua kubwa (${metric}) ${city}: nichunguze magonjwa gani baadaye?`,
      },
      extreme_uv: {
        title: (city, metric) => `Onyo la Mionzi Mikali ya Jua ${city} (${metric})`,
        description: (city, metric) =>
          `Mionzi ya UV (${metric}) huko ${city} inaweza kuunguza matunda yaliyo wazi.`,
        checklist: [
          'Acha majani ya juu yafunike matunda kwa kawaida.',
          'Tumia wavu wa kivuli kati ya saa 5 asubuhi na saa 9 alasiri.',
          'Epuka kupuliza mafuta ya mimea juani.',
        ],
        careGuideLabel: 'Kinga ya Jua',
        botanistPrompt: (city, metric) =>
          `Kiwango cha UV ${metric} huko ${city}: nizuieje kuungua kwa nyanya na pilipili?`,
      },
      fungal_risk: {
        title: (city, metric) => `Hatari Kubwa ya Fangasi ${city} (${metric})`,
        description: (city, metric) =>
          `Unyevu na joto (${metric}) huko ${city} huongeza ukungu wa majani na blight.`,
        checklist: [
          'Mwagilia chini tu asubuhi ili majani yakauke haraka.',
          'Punguza majani ya chini yaliyosongamana kwa hewa nzuri.',
          'Kagua chini ya majani kuona madoa mapema.',
        ],
        careGuideLabel: 'Kinga ya Fangasi',
        botanistPrompt: (city, metric) =>
          `Unyevu mwingi (${metric}) ${city}: dawa gani za asili zinazuia ukungu?`,
      },
      drought: {
        title: (city, metric) => `Ushauri wa Hewa Kavu & Utitiri ${city} (${metric})`,
        description: (city, metric) =>
          `Hewa kavu (${metric}) huko ${city} hukausha udongo na kuleta wadudu wa buibui.`,
        checklist: [
          'Kagua chini ya majani kuona utando mdogo.',
          'Ongeza matandazo kuzunguka mizizi kuhifadhi unyevu.',
          'Kagua mirija ya matone kama imeziba.',
        ],
        careGuideLabel: 'Ulinzi wa Ukame',
        botanistPrompt: (city, metric) =>
          `Hewa ni kavu sana (${metric}) ${city}: nizuieje utitiri mwekundu?`,
      },
    },
  },
};

function getBundle(locale: Locale): AlertCopyBundle {
  return ALERT_COPY[locale] || ALERT_COPY.en;
}

function formatDayReference(dayLabel: string | undefined, idx: number, bundle: AlertCopyBundle): string {
  if (idx === 0) return bundle.todayWord;
  if (idx === 1) return bundle.tomorrowWord;
  return dayLabel || bundle.tomorrowWord;
}

export function fromLegacyWeatherData(legacy: LegacyWeatherLike): FullWeatherReport {
  const cond = (legacy.condition || 'Sunny').toLowerCase();
  const isRain = cond.includes('rain') || cond.includes('shower') || cond.includes('downpour') || cond.includes('storm');
  const isFrost = cond.includes('snow') || cond.includes('frost') || cond.includes('freez');
  const temp = Math.round(legacy.temperature);
  return {
    locationName: legacy.city || 'Local Field',
    lat: 0,
    lon: 0,
    source: legacy.source || 'preset',
    fetchedAt: new Date().toISOString(),
    condition: legacy.condition || 'Sunny',
    sceneMode: isRain ? 'rain' : legacy.windSpeed >= 24 ? 'windy' : isFrost ? 'cloudy' : 'sunny',
    summaryLine: '',
    temperature: temp,
    feelsLike: temp,
    humidity: Math.round(legacy.humidity),
    dewPoint: Math.round(temp - (100 - legacy.humidity) / 5),
    windSpeed: Math.round(legacy.windSpeed),
    windGusts: Math.round(legacy.windSpeed * 1.4),
    windDirectionDeg: 0,
    windDirectionCompass: 'N',
    rainChance: isRain ? 85 : 10,
    rainExpectedMm: cond.includes('downpour') || cond.includes('heavy') ? 22 : isRain ? 10 : 0,
    uvIndex: 5,
    uvLabel: 'Moderate',
    hourlyTemps: [temp],
    daily: [],
  };
}

interface CropClimateProfile {
  frostSensitive: boolean;
  heatSensitive: boolean;
  windSensitive: boolean;
  fungalSensitive: boolean;
}

const CROP_CLIMATE_PROFILES: Record<string, CropClimateProfile> = {
  tomato: { frostSensitive: true, heatSensitive: true, windSensitive: true, fungalSensitive: true },
  pepper: { frostSensitive: true, heatSensitive: true, windSensitive: false, fungalSensitive: true },
  okra: { frostSensitive: true, heatSensitive: false, windSensitive: true, fungalSensitive: false },
  maize: { frostSensitive: true, heatSensitive: false, windSensitive: true, fungalSensitive: false },
  cassava: { frostSensitive: true, heatSensitive: false, windSensitive: false, fungalSensitive: false },
  plantain: { frostSensitive: true, heatSensitive: false, windSensitive: true, fungalSensitive: true },
  banana: { frostSensitive: true, heatSensitive: false, windSensitive: true, fungalSensitive: true },
  cabbage: { frostSensitive: false, heatSensitive: true, windSensitive: false, fungalSensitive: true },
  onion: { frostSensitive: false, heatSensitive: false, windSensitive: false, fungalSensitive: true },
  potato: { frostSensitive: true, heatSensitive: true, windSensitive: false, fungalSensitive: true },
  eggplant: { frostSensitive: true, heatSensitive: false, windSensitive: false, fungalSensitive: true },
  carrot: { frostSensitive: false, heatSensitive: true, windSensitive: false, fungalSensitive: false },
  beans: { frostSensitive: true, heatSensitive: true, windSensitive: true, fungalSensitive: true },
  cowpea: { frostSensitive: true, heatSensitive: false, windSensitive: false, fungalSensitive: false },
  cocoa: { frostSensitive: true, heatSensitive: true, windSensitive: true, fungalSensitive: true },
  mango: { frostSensitive: true, heatSensitive: false, windSensitive: true, fungalSensitive: true },
};

const AFFECTED_CROPS_HEADING: Record<Locale, string> = {
  en: 'Vulnerable in your garden',
  nl: 'Kwetsbaar in jouw tuin',
  fr: 'Vulnérables dans votre jardin',
  es: 'Vulnerables en tu huerto',
  tw: 'Afifideɛ a ɛwɔ asiane mu wɔ wo turo mu',
  ha: 'Shukokin da ke cikin haɗari a gonarka',
  sw: 'Mazao yaliyo hatarini bustanini mwako',
};

const PLANT_LOCATION_LABELS: Record<Locale, Record<string, string>> = {
  en: { bed: 'Bed', container: 'Pot', field: 'Field', indoor: 'Indoor', greenhouse: 'Polytunnel' },
  nl: { bed: 'Bed', container: 'Pot', field: 'Akker', indoor: 'Binnen', greenhouse: 'Kas' },
  fr: { bed: 'Planche', container: 'Pot', field: 'Champ', indoor: 'Intérieur', greenhouse: 'Serre' },
  es: { bed: 'Bancal', container: 'Maceta', field: 'Campo', indoor: 'Interior', greenhouse: 'Invernadero' },
  tw: { bed: 'Mpa so', container: 'Kukuo', field: 'Afuw', indoor: 'Dan mu', greenhouse: 'Nwunu dan' },
  ha: { bed: 'Kwano', container: 'Tukunya', field: 'Gona', indoor: 'Cikin gida', greenhouse: 'Gidan raga' },
  sw: { bed: 'Tuta', container: 'Chungu', field: 'Shamba', indoor: 'Ndani', greenhouse: 'Chafu' },
};

function resolveCropDisplayName(cropId: string, nickname: string | undefined, locale: Locale): string {
  if (nickname && nickname.trim().length > 0) {
    return nickname.trim();
  }
  const kb = KB_CROPS.find((c) => c.id === cropId);
  if (kb) {
    const names = kb.name as Record<string, string | undefined>;
    return names[locale] || kb.name.en;
  }
  return cropId
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function matchGardenCropsToHazard(
  gardenPlants: Plant[] | undefined,
  alertType: WeatherAlertType,
  locale: Locale = 'en'
): string[] {
  if (!gardenPlants || gardenPlants.length === 0) return [];

  const matched: string[] = [];
  const seen = new Set<string>();
  const locDict = PLANT_LOCATION_LABELS[locale] || PLANT_LOCATION_LABELS.en;

  for (const plant of gardenPlants) {
    // Indoor crops are generally buffered from frost/wind/rain/UV
    if (plant.location === 'indoor' && alertType !== 'fungal_risk' && alertType !== 'drought') {
      continue;
    }

    const cropKey = plant.cropId.toLowerCase();
    const profileKey = Object.keys(CROP_CLIMATE_PROFILES).find((k) => cropKey.includes(k));
    const profile: CropClimateProfile = profileKey
      ? CROP_CLIMATE_PROFILES[profileKey]
      : { frostSensitive: true, heatSensitive: true, windSensitive: false, fungalSensitive: true };

    let isVulnerable = false;
    switch (alertType) {
      case 'frost_freeze':
        // Hard freeze threatens outdoor beds/containers even for moderate crops; greenhouse buffers mild chill
        isVulnerable = plant.location !== 'greenhouse' || profile.frostSensitive;
        break;
      case 'frost_risk':
        isVulnerable = profile.frostSensitive && plant.location !== 'greenhouse';
        break;
      case 'heatwave':
      case 'extreme_uv':
        isVulnerable = profile.heatSensitive || plant.location === 'container' || plant.location === 'greenhouse';
        break;
      case 'high_wind':
        isVulnerable = profile.windSensitive || plant.location === 'field' || plant.location === 'container';
        break;
      case 'heavy_rain':
      case 'fungal_risk':
        isVulnerable = profile.fungalSensitive || plant.location === 'bed' || plant.location === 'field';
        break;
      case 'drought':
        isVulnerable = plant.location === 'container' || plant.location === 'bed' || profile.heatSensitive;
        break;
    }

    if (isVulnerable) {
      const name = resolveCropDisplayName(plant.cropId, plant.nickname, locale);
      const locLabel = locDict[plant.location] || plant.location;
      const entry = `${name} (${locLabel})`;
      if (!seen.has(entry)) {
        seen.add(entry);
        matched.push(entry);
      }
    }
  }

  return matched.slice(0, 4);
}

export function evaluateExtremeWeatherAlert(
  weather: FullWeatherReport | null | undefined,
  locale: Locale = 'en',
  options?: EvaluateAlertOptions
): LocalizedWeatherAlert | null {
  if (!weather) return null;

  const prefs = sanitizeWeatherAlertPrefs(options?.prefs ?? DEFAULT_WEATHER_ALERT_PREFS);
  const frostTrigger = prefs.frostThresholdC;
  const hardFreezeTrigger = Math.min(2, frostTrigger - 2);
  const heatTrigger = prefs.heatThresholdC;
  const windTrigger = prefs.windThresholdKmh;
  const gustTrigger = Math.round(windTrigger * 1.42);

  const bundle = getBundle(locale);
  const locationShort = (weather.locationName || 'Local Field').split(',')[0].trim() || 'Local Field';
  const temp = Math.round(weather.temperature);
  const feelsLike = Math.round(weather.feelsLike ?? temp);
  const humidity = Math.round(weather.humidity);
  const windSpeed = Math.round(weather.windSpeed);
  const windGusts = Math.round(weather.windGusts ?? Math.round(windSpeed * 1.4));
  const uvIndex = Math.round(weather.uvIndex ?? 5);
  const condLower = (weather.condition || '').toLowerCase();
  const upcomingDays = Array.isArray(weather.daily) ? weather.daily.slice(0, 3) : [];

  const buildResult = (
    type: WeatherAlertType,
    severity: WeatherAlertSeverity,
    metricSummary: string,
    isForecastLookahead: boolean,
    dayRef?: string
  ): LocalizedWeatherAlert => {
    const template = bundle.alerts[type];
    const affectedCrops = matchGardenCropsToHazard(options?.gardenPlants, type, locale);
    const cropSuffix =
      affectedCrops.length > 0 ? ` (${affectedCrops.join(', ')})` : '';
    return {
      id: `${type}-alert`,
      signature: `${locationShort.toLowerCase()}:${type}:${metricSummary}`,
      type,
      severity,
      severityLabel: bundle.severity[severity],
      timingLabel: isForecastLookahead ? bundle.forecastLabel : bundle.liveLabel,
      locationShort,
      metricSummary,
      isForecastLookahead,
      title: template.title(locationShort, metricSummary, dayRef),
      description: template.description(locationShort, metricSummary, dayRef),
      checklist: template.checklist,
      affectedCrops,
      affectedCropsHeading: AFFECTED_CROPS_HEADING[locale] || AFFECTED_CROPS_HEADING.en,
      frostSeasonNote:
        (type === 'frost_freeze' || type === 'frost_risk') && prefs.frostSeasonNote.trim()
          ? prefs.frostSeasonNote.trim()
          : undefined,
      askBotanistLabel: bundle.askBotanistLabel,
      askBotanistPrompt: `${template.botanistPrompt(locationShort, metricSummary, dayRef)}${cropSuffix}`,
      careGuideLabel: template.careGuideLabel,
      showStepsLabel: bundle.showStepsLabel,
      hideStepsLabel: bundle.hideStepsLabel,
      dismissLabel: bundle.dismissLabel,
    };
  };

  // 1. Hard Freeze (current <= hardFreezeTrigger, freezing condition, or <= hardFreezeTrigger in next 48h)
  const isFreezingCondition =
    condLower.includes('snow') || condLower.includes('frost') || condLower.includes('freez');
  const hardFreezeForecastIdx = upcomingDays
    .slice(0, 2)
    .findIndex((d) => typeof d.tempMin === 'number' && d.tempMin <= hardFreezeTrigger);

  if (temp <= hardFreezeTrigger || isFreezingCondition) {
    return buildResult('frost_freeze', 'critical', `${temp}°C`, false);
  }
  if (hardFreezeForecastIdx >= 0) {
    const forecastDay = upcomingDays[hardFreezeForecastIdx];
    const minT = Math.round(forecastDay.tempMin);
    const dayRef = formatDayReference(forecastDay.dayLabel, hardFreezeForecastIdx, bundle);
    return buildResult('frost_freeze', 'critical', `${minT}°C`, true, dayRef);
  }

  // 2. Frost & Cold Shock Risk (current <= frostTrigger OR upcoming 48h/72h overnight minimum <= Math.max(0, frostTrigger - 2))
  const forecastFrostTrigger = Math.max(0, frostTrigger - 2);
  const frostForecastIdx = upcomingDays.findIndex(
    (d) => typeof d.tempMin === 'number' && d.tempMin <= forecastFrostTrigger
  );

  if (temp <= frostTrigger) {
    return buildResult('frost_risk', temp <= Math.min(4, frostTrigger - 2) ? 'critical' : 'warning', `${temp}°C`, false);
  }
  if (frostForecastIdx >= 0) {
    const forecastDay = upcomingDays[frostForecastIdx];
    const minT = Math.round(forecastDay.tempMin);
    const dayRef = formatDayReference(forecastDay.dayLabel, frostForecastIdx, bundle);
    return buildResult(
      'frost_risk',
      minT <= 4 ? 'critical' : 'warning',
      `${minT}°C`,
      true,
      dayRef
    );
  }

  // 3. Extreme Heatwave (current >= heatTrigger, feelsLike >= heatTrigger + 3, or today's max >= heatTrigger + 1)
  const todayMax = upcomingDays[0]?.tempMax;
  if (temp >= heatTrigger || feelsLike >= heatTrigger + 3) {
    return buildResult('heatwave', 'critical', `${Math.max(temp, feelsLike)}°C`, false);
  }
  if (typeof todayMax === 'number' && todayMax >= heatTrigger + 1) {
    return buildResult('heatwave', 'critical', `${Math.round(todayMax)}°C`, true);
  }

  // 4. Severe Wind / Gale Gusts (>= gustTrigger gusts or >= windTrigger sustained)
  if (windGusts >= gustTrigger || windSpeed >= windTrigger) {
    const peakWind = Math.max(windGusts, windSpeed);
    return buildResult('high_wind', 'warning', `${peakWind} km/h`, false);
  }

  // 5. Heavy Rain / Thunderstorm / Downpour
  const todayRainMm = Math.max(weather.rainExpectedMm ?? 0, upcomingDays[0]?.rainMm ?? 0);
  const isStormCondition =
    condLower.includes('thunder') ||
    condLower.includes('storm') ||
    condLower.includes('downpour') ||
    condLower.includes('heavy');

  if (isStormCondition || todayRainMm >= 18 || weather.rainChance >= 80) {
    const metric = todayRainMm >= 1 ? `${Math.round(todayRainMm)} mm` : `${weather.rainChance}%`;
    return buildResult('heavy_rain', 'warning', metric, false);
  }

  // 6. Extreme UV Index (>= 8 current or >= 9 daily max)
  const maxUv = Math.max(uvIndex, upcomingDays[0]?.uvIndexMax ?? 0);
  if (uvIndex >= 8 || maxUv >= 9) {
    return buildResult('extreme_uv', 'warning', `UV ${maxUv}`, uvIndex < 8);
  }

  // 7. Warm High-Humidity Fungal Pressure (humidity >= 80% and temp >= 23°C)
  if (humidity >= 80 && temp >= 23) {
    return buildResult('fungal_risk', 'warning', `${humidity}%`, false);
  }

  // 8. Severe Arid Drought (humidity <= 32%)
  if (humidity <= 32) {
    return buildResult('drought', 'advisory', `${humidity}%`, false);
  }

  return null;
}

interface SprayWindowLocaleCopy {
  title: string;
  wind: string;
  dewSpread: string;
  rainRisk: string;
  safeBadge: string;
  cautionBadge: string;
  avoidBadge: string;
  safeReason: string;
  safeHint: string;
  avoidRainReason: string;
  avoidWindReason: string;
  avoidHeatUvReason: string;
  avoidDewReason: string;
  avoidHint: string;
  cautionWindReason: string;
  cautionUvReason: string;
  cautionHumidityReason: string;
  cautionHint: string;
}

const SPRAY_COPY: Record<Locale, SprayWindowLocaleCopy> = {
  en: {
    title: 'Foliar Spray Window',
    wind: 'Wind',
    dewSpread: 'Dew spread',
    rainRisk: 'Rain risk',
    safeBadge: 'Optimal to spray',
    cautionBadge: 'Marginal window',
    avoidBadge: 'Avoid spraying',
    safeReason: 'Light airflow and dry foliage maximize organic spray adhesion with low drift.',
    safeHint: 'Ideal now or 6:00–9:00 AM',
    avoidRainReason: 'Imminent rain will wash foliar neem or copper treatments off leaves.',
    avoidWindReason: 'High gusts cause spray drift onto non-target beds.',
    avoidHeatUvReason: 'Peak UV or heat risks foliar scorch from oil or soap sprays.',
    avoidDewReason: 'Foliage is near dew saturation; droplets will run off wet leaves.',
    avoidHint: 'Wait for calm dawn (6:00–8:00 AM) or dry evening breeze',
    cautionWindReason: 'Moderate breeze — spray low near canopy with coarse nozzle.',
    cautionUvReason: 'Rising UV index — postpone neem oil sprays until late afternoon.',
    cautionHumidityReason: 'Elevated humidity slows leaf drying; apply lightly.',
    cautionHint: 'Best window: 6:00–8:30 AM or after 5:00 PM',
  },
  nl: {
    title: 'Spuitvenster Bladvoeding',
    wind: 'Wind',
    dewSpread: 'Dauwverschil',
    rainRisk: 'Regenkans',
    safeBadge: 'Ideaal spuitweer',
    cautionBadge: 'Matig venster',
    avoidBadge: 'Niet spuiten',
    safeReason: 'Rustige wind en droog blad zorgen voor optimale hechting zonder drift.',
    safeHint: 'Nu geschikt of 06:00–09:00',
    avoidRainReason: 'Aankomende regen spoelt middelen direct van het blad.',
    avoidWindReason: 'Sterke windstoten veroorzaken spuitdrift naast het perceel.',
    avoidHeatUvReason: 'Sterke zon en hitte veroorzaken bladverbranding bij oliemiddelen.',
    avoidDewReason: 'Bladeren zijn te nat bij het dauwpunt; druppels rollen af.',
    avoidHint: 'Wacht op windstille ochtend (06:00–08:00) of droge avond',
    cautionWindReason: 'Matige wind — spuit laag boven het gewas met grove druppel.',
    cautionUvReason: 'Hoge UV — stel oliebespuitingen uit tot de namiddag.',
    cautionHumidityReason: 'Hoge luchtvochtigheid vertraagt droging; spuit dun.',
    cautionHint: 'Beste tijd: 06:00–08:30 of na 17:00',
  },
  fr: {
    title: 'Fenêtre de Pulvérisation',
    wind: 'Vent',
    dewSpread: 'Écart rosée',
    rainRisk: 'Risque pluie',
    safeBadge: 'Optimal pour traiter',
    cautionBadge: 'Fenêtre limite',
    avoidBadge: 'Éviter de traiter',
    safeReason: 'Vent faible et feuillage sec favorisent une adhérence optimale.',
    safeHint: 'Idéal maintenant ou 6h00–9h00',
    avoidRainReason: 'La pluie annoncée lessivera les traitements foliaires.',
    avoidWindReason: 'Les rafales dispersent le produit hors des planches ciblées.',
    avoidHeatUvReason: 'Fort soleil/UV : risque de brûlure foliaire avec les huiles.',
    avoidDewReason: 'Humidité proche du point de rosée : le feuillage ruisselle.',
    avoidHint: 'Attendez l’aube calme (6h00–8h00) ou fin d’après-midi sèche',
    cautionWindReason: 'Brise modérée — pulvérisez près du feuillage.',
    cautionUvReason: 'UV en hausse — reportez le neem après 17h00.',
    cautionHumidityReason: 'Air humide : séchage lent, appliquez légèrement.',
    cautionHint: 'Meilleure fenêtre : 6h00–8h30 ou après 17h00',
  },
  es: {
    title: 'Ventana de Pulverización',
    wind: 'Viento',
    dewSpread: 'Margen rocío',
    rainRisk: 'Riesgo lluvia',
    safeBadge: 'Óptimo para aplicar',
    cautionBadge: 'Ventana justa',
    avoidBadge: 'Evitar pulverizar',
    safeReason: 'Brisa suave y hoja seca aseguran buena adherencia sin deriva.',
    safeHint: 'Ideal ahora o 6:00–9:00 AM',
    avoidRainReason: 'La lluvia lavará los tratamientos foliares antes de absorberse.',
    avoidWindReason: 'Ráfagas altas desvían el producto fuera del cultivo.',
    avoidHeatUvReason: 'UV o calor intenso puede quemar hojas tratadas con aceites.',
    avoidDewReason: 'Follaje muy cerca del punto de rocío; las gotas escurrirán.',
    avoidHint: 'Espera al amanecer en calma (6:00–8:00 AM) o tarde seca',
    cautionWindReason: 'Brisa moderada — aplica cerca del follaje con boquilla gruesa.',
    cautionUvReason: 'UV elevado — pospón aceites hasta última hora de la tarde.',
    cautionHumidityReason: 'Humedad alta frena el secado; aplica dosis ligera.',
    cautionHint: 'Mejor franja: 6:00–8:30 AM o después de 5:00 PM',
  },
  tw: {
    title: 'Nhaban Aduru Pɛtɛ Bere',
    wind: 'Mframa',
    dewSpread: 'Nwunu Nsonsonoe',
    rainRisk: 'Osu Tɔ Ho Hu',
    safeBadge: 'Ɛyɛ sɛ wopɛtɛ',
    cautionBadge: 'Hwɛ yiye kakra',
    avoidBadge: 'Mmpɛtɛ seesei',
    safeReason: 'Mframa brɛoo ne nhaban a aho ma aduru no tare yiye.',
    safeHint: 'Ɛyɛ seesei anaa 6:00–9:00 AM',
    avoidRainReason: 'Osu rebɛtɔ ahoro aduru no afi nhaban so.',
    avoidWindReason: 'Mframa a ano yɛ den bɛbɔ aduru no agu baabi foforɔ.',
    avoidHeatUvReason: 'Owia hyew no betumi ahye nhaban bere a wopɛtɛ ngo nnuru.',
    avoidDewReason: 'Nhaban so ayɛ nwunu dodo; aduru no bɛsene agu.',
    avoidHint: 'Twɛn anɔpahema (6:00–8:00 AM) anaa anwummere a ɛho yɛ kɔmm',
    cautionWindReason: 'Mframa kakra wɔ hɔ — pɛtɛ bɛn nhaban no.',
    cautionUvReason: 'Owia reyɛ den — twɛn kosi anwummere ansa na wode ngo apɛtɛ.',
    cautionHumidityReason: 'Nwunu no dɔɔso kakra — pɛtɛ no kakra.',
    cautionHint: 'Bere pa: 6:00–8:30 AM anaa 5:00 PM akyi',
  },
  ha: {
    title: 'Lokacin Feshin Ganye',
    wind: 'Iska',
    dewSpread: 'Rarrabin Raɓa',
    rainRisk: 'Ruwan Sama',
    safeBadge: 'Ya dace a fesa',
    cautionBadge: 'A yi taka-tsantsan',
    avoidBadge: 'Kar a fesa',
    safeReason: 'Iska mai sauƙi da busasshen ganye na sa magani ya manne sosai.',
    safeHint: 'Ya dace yanzu ko 6:00–9:00 AM',
    avoidRainReason: 'Ruwan sama zai wanke maganin daga ganyen.',
    avoidWindReason: 'Iska mai ƙarfi za ta kawar da feshin daga kan shuka.',
    avoidHeatUvReason: 'Zafin rana mai ƙarfi na iya ƙona ganye idan an fesa mai.',
    avoidDewReason: 'Ganye ya kusa cika da raɓa; maganin zai zube ƙasa.',
    avoidHint: 'Jira safiya mai natsuwa (6:00–8:00 AM) ko busasshen yamma',
    cautionWindReason: 'Matsakaicin iska — fesa kusa da ganye da babban baki.',
    cautionUvReason: 'Hasken UV ya ƙaru — jinkirta feshin neem zuwa yamma.',
    cautionHumidityReason: 'Danshi ya yi yawa; fesa kaɗan-kaɗan.',
    cautionHint: 'Lokaci mafi kyau: 6:00–8:30 AM ko bayan 5:00 PM',
  },
  sw: {
    title: 'Muda wa Kupulizia Dawa',
    wind: 'Upepo',
    dewSpread: 'Tofauti Umande',
    rainRisk: 'Uwezekano Mvua',
    safeBadge: 'Salama kupulizia',
    cautionBadge: 'Tumia uangalifu',
    avoidBadge: 'Usipulizie sasa',
    safeReason: 'Upepo mwanana na majani makavu husaidia dawa kushika vizuri.',
    safeHint: 'Bora sasa au saa 12:00–3:00 asubuhi',
    avoidRainReason: 'Mvua inayotarajiwa itaosha dawa kwenye majani.',
    avoidWindReason: 'Upepo mkali utapeperusha dawa nje ya mazao.',
    avoidHeatUvReason: 'Jua kali linaweza kuunguza majani yakipuliziwa mafuta.',
    avoidDewReason: 'Majani yana unyevu wa umande; dawa itatiririka.',
    avoidHint: 'Subiri alfajiri tulivu au jioni kavu isiyo na upepo',
    cautionWindReason: 'Upepo wa wastani — pulizia karibu na majani.',
    cautionUvReason: 'Mionzi ya UV iko juu — subiri jioni kwa dawa za mafuta.',
    cautionHumidityReason: 'Unyevu upo juu; pulizia kwa kiasi kidogo.',
    cautionHint: 'Wakati bora: saa 12:00–2:30 asubuhi au baada ya saa 11 jioni',
  },
};

export function evaluateSprayWindow(
  weather: FullWeatherReport,
  locale: Locale = 'en'
): SprayWindowEvaluation {
  const copy = SPRAY_COPY[locale] || SPRAY_COPY.en;
  const windKmh = Math.round(weather.windSpeed);
  const windGustsKmh = Math.round(weather.windGusts ?? Math.round(windKmh * 1.4));
  const dewSpreadC = Math.max(0, Math.round(weather.temperature - weather.dewPoint));
  const humidityPct = Math.round(weather.humidity);
  const rainChancePct = Math.round(weather.rainChance);
  const rainMm = Number(weather.rainExpectedMm ?? 0);
  const uv = Math.round(weather.uvIndex ?? 5);
  const temp = Math.round(weather.temperature);
  const condLower = (weather.condition || '').toLowerCase();

  let status: SprayWindowStatus = 'safe';
  let reason = copy.safeReason;
  let windowHint = copy.safeHint;

  if (
    condLower.includes('rain') ||
    condLower.includes('storm') ||
    rainMm >= 2 ||
    rainChancePct >= 60
  ) {
    status = 'avoid';
    reason = copy.avoidRainReason;
    windowHint = copy.avoidHint;
  } else if (windKmh >= 20 || windGustsKmh >= 32) {
    status = 'avoid';
    reason = copy.avoidWindReason;
    windowHint = copy.avoidHint;
  } else if (uv >= 8 || temp >= 32) {
    status = 'avoid';
    reason = copy.avoidHeatUvReason;
    windowHint = copy.avoidHint;
  } else if (dewSpreadC <= 2 || humidityPct >= 90) {
    status = 'avoid';
    reason = copy.avoidDewReason;
    windowHint = copy.avoidHint;
  } else if (windKmh >= 13 || windGustsKmh >= 22) {
    status = 'caution';
    reason = copy.cautionWindReason;
    windowHint = copy.cautionHint;
  } else if (uv >= 6 || temp >= 29) {
    status = 'caution';
    reason = copy.cautionUvReason;
    windowHint = copy.cautionHint;
  } else if (humidityPct >= 78) {
    status = 'caution';
    reason = copy.cautionHumidityReason;
    windowHint = copy.cautionHint;
  }

  return {
    status,
    badgeLabel:
      status === 'safe'
        ? copy.safeBadge
        : status === 'caution'
        ? copy.cautionBadge
        : copy.avoidBadge,
    title: copy.title,
    reason,
    windowHint,
    windKmh,
    windGustsKmh,
    dewSpreadC,
    humidityPct,
    rainChancePct,
    metricsLabels: {
      title: copy.title,
      wind: copy.wind,
      dewSpread: copy.dewSpread,
      rainRisk: copy.rainRisk,
    },
  };
}

