// T-001 / T-003: Shared models and canonical data schemas
import { z } from 'zod';

export const LocaleSchema = z.enum(['en', 'tw', 'fr', 'ha', 'sw', 'es', 'nl']);
export type Locale = z.infer<typeof LocaleSchema>;

export const ProblemCategorySchema = z.enum(['disease', 'pest', 'deficiency', 'stress']);
export type ProblemCategory = z.infer<typeof ProblemCategorySchema>;

export const PlantPartSchema = z.enum(['leaf', 'stem', 'fruit', 'flower', 'root', 'whole']);
export type PlantPart = z.infer<typeof PlantPartSchema>;

export const ExtendedPlantPartSchema = z.enum(['leaf', 'stem', 'fruit', 'flower', 'root', 'whole', 'unknown']);
export type ExtendedPlantPart = z.infer<typeof ExtendedPlantPartSchema>;

export const DiagnosisStatusSchema = z.enum([
  'pending_upload',
  'processing',
  'needs_info',
  'complete',
  'failed',
  'flagged',
]);
export type DiagnosisStatus = z.infer<typeof DiagnosisStatusSchema>;

export const TimestampSchema = z.union([
  z.string(),
  z.number(),
  z.object({
    seconds: z.number(),
    nanoseconds: z.number().optional(),
    toDate: z.function().optional(),
  }),
]);
export type Timestamp = z.infer<typeof TimestampSchema>;

export const UserRoleSchema = z.enum(['grower', 'extension', 'reviewer', 'admin']);
export type UserRole = z.infer<typeof UserRoleSchema>;

export const UserPlanSchema = z.enum(['free', 'plus', 'org']);
export type UserPlan = z.infer<typeof UserPlanSchema>;

export const UserProfileSchema = z.object({
  uid: z.string(),
  displayName: z.string().optional(),
  locale: LocaleSchema,
  country: z.string().length(2).optional(), // ISO 3166-1 alpha-2
  regionGeohash: z.string().max(4).optional(), // precision 4 max (about 20 km); never exact location
  crops: z.array(z.string()), // kb_crops ids
  role: UserRoleSchema,
  plan: UserPlanSchema,
  trainingConsent: z.boolean(), // opt-in use of photos for model improvement
  createdAt: TimestampSchema,
});
export type UserProfile = z.infer<typeof UserProfileSchema>;

export const PlantLocationSchema = z.enum(['bed', 'container', 'field', 'indoor', 'greenhouse']);
export type PlantLocation = z.infer<typeof PlantLocationSchema>;

export const SunExposureSchema = z.enum(['full', 'partial', 'shade']);
export type SunExposure = z.infer<typeof SunExposureSchema>;

// T-085: Plant Life Stages from Seedling to Mature
export const PlantLifeStageSchema = z.enum([
  'seedling', // Sprout / cotyledons / 1st-2nd true leaves
  'vegetative', // Active foliar growth & tillering/branching
  'flowering', // Flower buds / anthesis
  'fruiting', // Pod/berry development
  'mature', // Full blown adult plant / harvest ready
]);
export type PlantLifeStage = z.infer<typeof PlantLifeStageSchema>;

// T-090: Longitudinal Plant Growth Milestones with Photos & Botanical Markers
export const PlantGrowthMilestoneSchema = z.object({
  id: z.string(),
  plantId: z.string(),
  stage: PlantLifeStageSchema,
  title: z.string(),
  notes: z.string().optional(),
  photoUrl: z.string().optional(),
  heightCm: z.number().optional(),
  healthStatus: z.enum(['healthy', 'attention_needed', 'stressed']).default('healthy'),
  aiIdentified: z.boolean().optional(),
  aiConfidence: z.number().min(0).max(1).optional(),
  aiBotanicalFeatures: z.array(z.string()).optional(),
  loggedAt: z.string(), // ISO date string (YYYY-MM-DD or ISO timestamp)
  createdAt: TimestampSchema.optional(),
});
export type PlantGrowthMilestone = z.infer<typeof PlantGrowthMilestoneSchema>;

export const PlantSchema = z.object({
  id: z.string(),
  cropId: z.string(), // kb_crops id
  nickname: z.string().optional(),
  plantedOn: TimestampSchema.optional(),
  location: PlantLocationSchema,
  sunExposure: SunExposureSchema.optional(),
  cropVariety: z.string().optional(),
  plantingDate: z.string().optional(),
  source: z.string().optional(),
  environment: z.string().optional(),
  currentStage: PlantLifeStageSchema.optional(),
  stageUpdatedAt: z.string().optional(),
  stageConfidence: z.number().min(0).max(1).optional(),
  primaryPhotoUrl: z.string().optional(),
  milestones: z.array(PlantGrowthMilestoneSchema).optional(),
  createdAt: TimestampSchema,
});
export type Plant = z.infer<typeof PlantSchema>;

export const DiagnosisImageSchema = z.object({
  storagePath: z.string(), // users/{uid}/diagnoses/{id}/{n}.jpg
  part: PlantPartSchema,
  widthPx: z.number(),
  heightPx: z.number(),
});
export type DiagnosisImage = z.infer<typeof DiagnosisImageSchema>;

export const DiagnosisContextSchema = z.object({
  cropId: z.string().optional(), // may be unknown; plant ID can fill it
  plantId: z.string().optional(),
  symptomsText: z.string().max(500).optional(),
  daysSinceSymptoms: z.number().int().min(0).max(365).optional(),
  recentWeather: z.enum(['dry', 'wet', 'hot', 'cold', 'mixed']).optional(),
  wateringFrequency: z.enum(['daily', 'weekly', 'rare']).optional(),
  recentFertilizer: z.boolean().optional(),
  followUpAnswers: z.record(z.string(), z.string()).optional(), // questionId -> answer
});
export type DiagnosisContext = z.infer<typeof DiagnosisContextSchema>;

export const CandidateSchema = z.object({
  problemId: z.string(), // kb_problems id; MUST exist in KB
  category: ProblemCategorySchema,
  confidence: z.number().min(0).max(1), // 0..1
  evidence: z.array(z.string()), // visible signs that support this candidate
  rulesOut: z.array(z.string()), // signs that would argue against it
});
export type Candidate = z.infer<typeof CandidateSchema>;

export const FollowUpQuestionSchema = z.object({
  id: z.string(),
  text: z.string().max(140),
  options: z.array(z.string().max(40)).max(5).optional(),
});
export type FollowUpQuestion = z.infer<typeof FollowUpQuestionSchema>;

export const UserFeedbackOutcomeSchema = z.enum(['resolved', 'improving', 'no_change', 'worse']);
export type UserFeedbackOutcome = z.infer<typeof UserFeedbackOutcomeSchema>;

export const DiagnosisSchema = z.object({
  id: z.string(),
  uid: z.string(),
  status: DiagnosisStatusSchema,
  images: z.array(DiagnosisImageSchema),
  context: DiagnosisContextSchema,
  candidates: z.array(CandidateSchema).max(4), // sorted by confidence desc; max 4
  topProblemId: z.string().optional(),
  followUpQuestions: z.array(FollowUpQuestionSchema),
  treatmentIds: z.array(z.string()), // kb_treatments ids
  safetyNotes: z.array(z.string()),
  modelId: z.string(), // value used from Remote Config
  kbVersion: z.string(),
  promptVersion: z.string(),
  latencyMs: z.number().optional(),
  userFeedback: z
    .object({
      helpful: z.boolean(),
      confirmedProblemId: z.string().optional(),
      outcome: UserFeedbackOutcomeSchema.optional(),
      at: TimestampSchema,
    })
    .optional(),
  createdAt: TimestampSchema,
  updatedAt: TimestampSchema,
});
export type Diagnosis = z.infer<typeof DiagnosisSchema>;

export const LocalizedStringSchema = z.record(LocaleSchema, z.string());
export type LocalizedString = z.infer<typeof LocalizedStringSchema>;

export const LocalizedStringListSchema = z.record(LocaleSchema, z.array(z.string()));
export type LocalizedStringList = z.infer<typeof LocalizedStringListSchema>;

export const KbProblemSchema = z.object({
  id: z.string(), // slug, e.g. tomato-early-blight
  category: ProblemCategorySchema,
  cropIds: z.array(z.string()), // crops it affects
  names: LocalizedStringSchema,
  summary: LocalizedStringSchema,
  symptoms: z.array(z.string()).min(3), // plain-language visible signs
  lookAlikes: z.array(z.string()), // problem ids easily confused with this one
  confirmSteps: z.array(z.string()).min(1), // how a grower can verify at home
  treatmentIds: z.array(z.string()).min(1),
  preventionIds: z.array(z.string()),
  referenceImages: z.array(z.string()), // storage paths, licence-cleared
  reviewedBy: z.string().optional(), // expert id
  reviewedAt: TimestampSchema.optional(),
  version: z.number(),
});
export type KbProblem = z.infer<typeof KbProblemSchema>;

export const TreatmentKindSchema = z.enum(['cultural', 'biological', 'organic_input', 'chemical']);
export type TreatmentKind = z.infer<typeof TreatmentKindSchema>;

export const CostTierSchema = z.enum(['free', 'low', 'medium', 'high']);
export type CostTier = z.infer<typeof CostTierSchema>;

export const KbTreatmentSchema = z.object({
  id: z.string(),
  kind: TreatmentKindSchema,
  title: LocalizedStringSchema,
  steps: LocalizedStringListSchema,
  materials: z.array(z.string()),
  costTier: CostTierSchema,
  safety: LocalizedStringListSchema,
  labelReferenceRequired: z.boolean(), // true for chemical kind
  reviewedBy: z.string(),
  version: z.number(),
});
export type KbTreatment = z.infer<typeof KbTreatmentSchema>;

export const GuideTopicSchema = z.enum([
  'propagation',
  'seed',
  'scrap_regrow',
  'compost',
  'water',
  'recycled_plastic',
  'season_extension',
  'companion',
  'soil',
]);
export type GuideTopic = z.infer<typeof GuideTopicSchema>;

export const GuideDifficultySchema = z.enum(['easy', 'medium', 'hard']);
export type GuideDifficulty = z.infer<typeof GuideDifficultySchema>;

export const KbGuideSchema = z.object({
  id: z.string(),
  topic: GuideTopicSchema,
  title: LocalizedStringSchema,
  body: LocalizedStringSchema, // markdown
  materials: z.array(z.string()),
  difficulty: GuideDifficultySchema,
  timeEstimate: z.string(),
  safetyNotes: LocalizedStringListSchema, // e.g. which plastic types are safe for food crops
  version: z.number(),
});
export type KbGuide = z.infer<typeof KbGuideSchema>;

export const KbChunkSchema = z.object({
  id: z.string(),
  sourceType: z.enum(['problem', 'treatment', 'guide']),
  sourceId: z.string(),
  locale: LocaleSchema,
  text: z.string(),
  embedding: z.array(z.number()), // stored as Firestore vector
  cropIds: z.array(z.string()),
});
export type KbChunk = z.infer<typeof KbChunkSchema>;

// Observation schema (Stage 1 Vision output)
export const ObservationSchema = z.object({
  imageQuality: z.object({
    usable: z.boolean(),
    issues: z.array(z.enum(['blurry', 'dark', 'overexposed', 'no_plant', 'too_far', 'other'])),
  }),
  plantPart: ExtendedPlantPartSchema,
  cropGuess: z.object({
    cropId: z.string().nullable(),
    confidence: z.number().min(0).max(1),
  }),
  symptoms: z
    .array(
      z.object({
        descriptor: z.string().max(120), // e.g. brown concentric rings on lower leaves
        location: z.string().max(60),
        extent: z.enum(['isolated', 'scattered', 'widespread']),
      }),
    )
    .max(8),
  organismsVisible: z
    .array(
      z.object({
        kind: z.enum(['insect', 'egg', 'larva', 'mite', 'web', 'fungal_growth', 'other']),
        description: z.string().max(100),
      }),
    )
    .max(5),
});
export type Observation = z.infer<typeof ObservationSchema>;

// Model reasoning output schema (Stage 2 Vision + Text output)
export const ModelOutputSchema = z.object({
  candidates: z
    .array(
      z.object({
        problemId: z.string(),
        category: ProblemCategorySchema,
        confidence: z.number().min(0).max(1),
        evidence: z.array(z.string().max(160)).min(1).max(4),
        rulesOut: z.array(z.string().max(160)).max(3),
      }),
    )
    .max(4),
  followUpQuestions: z
    .array(
      z.object({
        id: z.string(),
        text: z.string().max(140),
        options: z.array(z.string().max(40)).max(5).optional(),
      }),
    )
    .max(3),
});
export type ModelOutput = z.infer<typeof ModelOutputSchema>;

// T-025: Industry-grade Agronomy Schemas (Recovery Tracker, Outbreak Radar, Field Scouting, Spray Dosage, Harvest Tracker)
export const TreatmentEventSchema = z.object({
  id: z.string(),
  date: z.string(),
  action: z.string(),
  notes: z.string().optional(),
  symptomsResolved: z.array(z.string()),
  photoUrl: z.string().optional(),
});
export type TreatmentEvent = z.infer<typeof TreatmentEventSchema>;

export const CropRecoveryLogSchema = z.object({
  id: z.string(),
  plantId: z.string(),
  cropName: z.string(),
  diagnosisTitle: z.string(),
  initialSeverity: z.enum(['mild', 'moderate', 'severe']),
  initialDate: z.string(),
  recoveryScore: z.number().min(0).max(100), // 0 to 100%
  beforePhotoUrl: z.string(),
  afterPhotoUrl: z.string().optional(),
  treatmentTimeline: z.array(TreatmentEventSchema),
  resolved: z.boolean(),
  lastUpdated: z.string(),
});
export type CropRecoveryLog = z.infer<typeof CropRecoveryLogSchema>;

export const OutbreakAlertSchema = z.object({
  id: z.string(),
  pestOrDiseaseName: z.string(),
  category: ProblemCategorySchema,
  cropTarget: z.string(),
  riskLevel: z.enum(['low', 'moderate', 'high', 'critical']),
  distanceKm: z.number(),
  reportedCases: z.number(),
  vectorConditions: z.string(),
  preventiveChecklist: z.array(z.string()),
  recommendedBiocontrol: z.string(),
  coordinates: z.object({
    lat: z.number(),
    lng: z.number(),
    locationName: z.string(),
  }),
});
export type OutbreakAlert = z.infer<typeof OutbreakAlertSchema>;

export const FieldScoutingReportSchema = z.object({
  id: z.string(),
  reportNumber: z.string(),
  farmOrPlotName: z.string(),
  scoutName: z.string(),
  inspectionDate: z.string(),
  cropName: z.string(),
  cropVariety: z.string().optional(),
  totalPlantsInspected: z.number(),
  affectedPlantsCount: z.number(),
  severityIndex: z.number().min(0).max(100), // percentage
  primaryDiagnosis: z.string(),
  secondarySuspects: z.array(z.string()),
  evidencePhotos: z.array(z.string()),
  environmentalConditions: z.object({
    temperatureC: z.number().optional(),
    humidityPercent: z.number().optional(),
    soilMoistureStatus: z.string().optional(),
  }),
  fieldNotes: z.string(),
  voiceNotesTranscript: z.string().optional(),
  culturalPrescription: z.array(z.string()),
  organicInterventions: z.array(z.string()),
  globalGapCompliant: z.boolean(),
  inspectorSignature: z.string(),
});
export type FieldScoutingReport = z.infer<typeof FieldScoutingReportSchema>;

export const SprayDosageRecipeSchema = z.object({
  id: z.string(),
  name: z.string(),
  pestOrDiseaseTarget: z.string(),
  dilutionRatio: z.string(),
  baseUnit: z.enum(['per_liter', 'per_gallon', 'per_sqm', 'per_acre']),
  ingredients: z.array(
    z.object({
      name: z.string(),
      amountPerBaseUnit: z.number(),
      unit: z.string(),
    })
  ),
  mixingSafety: z.array(z.string()),
  applicationWindow: z.string(), // e.g., "Late afternoon / twilight to prevent leaf scorch"
  maxFrequencyDays: z.number(),
  reentryIntervalHours: z.number(),
});
export type SprayDosageRecipe = z.infer<typeof SprayDosageRecipeSchema>;

export const MaturityStageSchema = z.enum([
  'seedling',
  'vegetative',
  'flowering',
  'fruiting',
  'harvest_ready',
  'overripe',
]);
export type MaturityStage = z.infer<typeof MaturityStageSchema>;

export const HarvestTrackerSchema = z.object({
  id: z.string(),
  plantId: z.string(),
  cropName: z.string(),
  variety: z.string(),
  plantingDate: z.string(),
  daysToMaturity: z.number(),
  expectedHarvestDate: z.string(),
  daysRemaining: z.number(),
  progressPercentage: z.number().min(0).max(100),
  currentStage: MaturityStageSchema,
  visualRipeningCues: z.array(z.string()),
  harvestTechnique: z.string(),
  storageConditions: z.string(),
});
export type HarvestTracker = z.infer<typeof HarvestTrackerSchema>;

// T-026: Soil Moisture Sensor IoT Telemetry & Proactive Alerts
export const MoistureStatusSchema = z.enum(['optimal', 'adequate', 'low', 'critical']);
export type MoistureStatus = z.infer<typeof MoistureStatusSchema>;

export const SoilSensorReadingSchema = z.object({
  sensorId: z.string(),
  cropId: z.string(),
  cropName: z.string(),
  plotName: z.string(),
  vwcPercentage: z.number().min(0).max(100),
  minOptimalThreshold: z.number().min(0).max(100),
  criticalThreshold: z.number().min(0).max(100),
  soilTempC: z.number().optional(),
  electricalConductivity: z.number().optional(),
  batteryLevel: z.number().min(0).max(100).optional(),
  lastUpdated: z.string(),
  status: MoistureStatusSchema,
});
export type SoilSensorReading = z.infer<typeof SoilSensorReadingSchema>;

export const SoilMoistureAlertSchema = z.object({
  id: z.string(),
  sensorId: z.string(),
  cropName: z.string(),
  plotName: z.string(),
  currentVwc: z.number(),
  targetVwc: z.number(),
  urgency: z.enum(['critical', 'warning']),
  timestamp: z.string(),
  recommendedWaterLiters: z.number(),
  dismissed: z.boolean(),
});
export type SoilMoistureAlert = z.infer<typeof SoilMoistureAlertSchema>;

// T-085: Plant Species Identification Output Schema

export const PlantIdentificationResultSchema = z.object({
  id: z.string(),
  commonName: z.string(),
  scientificName: z.string(),
  family: z.string(),
  genus: z.string().optional(),
  growthStage: PlantLifeStageSchema,
  stageConfidence: z.number().min(0).max(1),
  confidence: z.number().min(0).max(1),
  stageDescription: z.string(),
  botanicalFeatures: z.array(z.string()),
  careRecommendations: z.object({
    sunlight: z.string(),
    watering: z.string(),
    soilAndNutrition: z.string(),
    stageWatchouts: z.string(),
  }),
  healthAssessment: z.enum(['healthy', 'attention_needed', 'stressed']).default('healthy'),
  healthNotes: z.string().optional(),
  detectedConcerns: z
    .array(
      z.object({
        name: z.string(),
        severity: z.enum(['low', 'moderate', 'high']).default('moderate'),
        symptoms: z.string(),
        organicFixes: z.array(z.string()),
        preventionTip: z.string().optional(),
      })
    )
    .optional(),
  suggestedCropId: z.string().optional(),
  alternativeMatches: z
    .array(
      z.object({
        commonName: z.string(),
        scientificName: z.string(),
        family: z.string().optional(),
        genus: z.string().optional(),
        confidence: z.number().min(0).max(1),
        referenceImageUrl: z.string().optional(),
        source: z.string().optional(),
        suggestedCropId: z.string().optional(),
      })
    )
    .optional(),
  closeMatches: z
    .array(
      z.object({
        commonName: z.string(),
        scientificName: z.string(),
        family: z.string().optional(),
        genus: z.string().optional(),
        confidence: z.number().min(0).max(1),
        referenceImageUrl: z.string().optional(),
        source: z.string().optional(),
        suggestedCropId: z.string().optional(),
      })
    )
    .optional(),
  source: z.string().optional(),
  referenceImageUrl: z.string().optional(),
  isSeedling: z.boolean(),
  timestamp: z.number().optional(),
});
export type PlantIdentificationResult = z.infer<typeof PlantIdentificationResultSchema>;


