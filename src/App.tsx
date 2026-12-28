// UI Rework: App Shell matching uploaded VerdeScan mobile mockups exactly
import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PhoneFrame } from './components/PhoneFrame';
import { BottomNav, type NavTab } from './components/BottomNav';
import { HomeView } from './features/home/HomeView';
import { DiagnosisView } from './features/diagnose/DiagnosisView';
import { AiBotanistView } from './features/ai_botanist/AiBotanistView';
import { PlantsView } from './features/garden/PlantsView';
import { HistoryView } from './features/history/HistoryView';
import { SettingsView } from './features/settings/SettingsView';
import { PlantCareHub } from './features/resources/PlantCareHub';
import { FindSeedsView } from './features/seeds/FindSeedsView';
import { GrowersCommunityHub } from './features/community/GrowersCommunityHub';
import { CropRecoveryTracker } from './features/recovery/CropRecoveryTracker';
import { OutbreakRadarView } from './features/radar/OutbreakRadarView';
import { FieldReportModal } from './features/reports/FieldReportModal';
import { SprayDosageCalculator } from './features/calculator/SprayDosageCalculator';
import { HarvestTrackerModal } from './features/garden/HarvestTrackerModal';
import { PlantDatabaseView } from './features/database/PlantDatabaseView';
import { PlantingLessonsView } from './features/lessons/PlantingLessonsView';
import { GardenSimulatorView } from './features/lessons/GardenSimulatorView';
import { SeasonalCalendarView } from './features/calendar/SeasonalCalendarView';
import { ShareableShowcaseModal } from './components/ShareableShowcaseModal';
import type { LessonId } from './lib/planting-lessons';
import { ScanModal } from './features/diagnose/ScanModal';
import { PremiumModal } from './components/PremiumModal';
import { AuthModal } from './components/AuthModal';
import { UpdateBanner } from './components/UpdateBanner';
import { queueRunner } from './lib/queue';
import { type QueuedDiagnosis } from './lib/db';
import { I18nProvider, useLocale } from './lib/i18n';
import { AuthProvider, useAuth } from './lib/auth';
import { startReminderScheduler } from './lib/notification-scheduler';
import { SplashScreen } from './components/SplashScreen';
import type { RecentIdentificationItem } from './lib/recent-identifications';

function MainAppShell() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [queuedItems, setQueuedItems] = useState<QueuedDiagnosis[]>([]);

  // Modals & Sub-views
  const [isScanOpen, setIsScanOpen] = useState(false);
  const [scanMode, setScanMode] = useState<'identify' | 'diagnose'>('identify');
  const [selectedRecentPlant, setSelectedRecentPlant] = useState<RecentIdentificationItem | null>(null);
  const [isPremiumOpen, setIsPremiumOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isPlantCareOpen, setIsPlantCareOpen] = useState(false);
  const [isFindSeedsOpen, setIsFindSeedsOpen] = useState(false);
  const [isCommunityOpen, setIsCommunityOpen] = useState(false);
  const [isDatabaseOpen, setIsDatabaseOpen] = useState(false);
  const [isLessonsOpen, setIsLessonsOpen] = useState(false);
  const [isSimulatorOpen, setIsSimulatorOpen] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [lessonInitialId, setLessonInitialId] = useState<LessonId | null>(null);
  const [simulatorInitialPlantId, setSimulatorInitialPlantId] = useState<LessonId>('tomatoes');

  // Industry-Grade Agronomy Feature States
  const [isRecoveryOpen, setIsRecoveryOpen] = useState(false);
  const [isRadarOpen, setIsRadarOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);
  const [isHarvestOpen, setIsHarvestOpen] = useState(false);
  const [botanistInitialQuery, setBotanistInitialQuery] = useState<string | undefined>(undefined);

  // High-Contrast Outdoor Sunlight Mode State
  const [isSunlightMode, setIsSunlightMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('verdescan_sunlight_mode') === 'true';
    } catch {
      return false;
    }
  });

  const toggleSunlightMode = () => {
    setIsSunlightMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('verdescan_sunlight_mode', String(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  // Evening Greenhouse Dark Mode State
  const [isEveningMode, setIsEveningMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('verdescan_evening_mode') === 'true';
    } catch {
      return false;
    }
  });

  const toggleEveningMode = () => {
    setIsEveningMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('verdescan_evening_mode', String(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const { locale, setLocale } = useLocale();

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Subscribe to Dexie offline queue
    const unsubscribe = queueRunner.subscribe((items: QueuedDiagnosis[]) => {
      setQueuedItems(items);
    });

    // Start Daily Morning Agronomy Reminder Scheduler loop
    const stopScheduler = startReminderScheduler();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      unsubscribe();
      stopScheduler();
    };
  }, []);

  const handleOpenScan = (mode: 'identify' | 'diagnose' = 'identify') => {
    setSelectedRecentPlant(null);
    setScanMode(mode);
    setIsScanOpen(true);
  };

  const handleOpenRecentPlant = (item: RecentIdentificationItem) => {
    setSelectedRecentPlant(item);
    setScanMode('identify');
    setIsScanOpen(true);
  };

  const closeAllSubviews = () => {
    setIsHistoryOpen(false);
    setIsSettingsOpen(false);
    setIsPlantCareOpen(false);
    setIsFindSeedsOpen(false);
    setIsCommunityOpen(false);
    setIsRecoveryOpen(false);
    setIsRadarOpen(false);
    setIsCalculatorOpen(false);
    setIsDatabaseOpen(false);
    setIsLessonsOpen(false);
    setIsSimulatorOpen(false);
    setIsCalendarOpen(false);
  };

  const handleGoHome = () => {
    closeAllSubviews();
    setIsReportOpen(false);
    setIsHarvestOpen(false);
    setIsScanOpen(false);
    setIsPremiumOpen(false);
    setIsAuthOpen(false);
    setActiveTab('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <PhoneFrame
      isOnline={isOnline}
      queuedCount={queuedItems.length}
      isSunlightMode={isSunlightMode}
      isEveningMode={isEveningMode}
    >
      {/* UpdateBanner (suppressed during active capture) */}
      <UpdateBanner isCapturing={isScanOpen} />

      {/* Main Feature View */}
      <main className="flex-1 pb-24">
        {/* Settings Sub-View */}
        {isSettingsOpen ? (
          <div className="p-0 sm:p-4">
            <SettingsView
              locale={locale}
              setLocale={setLocale}
              onClose={() => setIsSettingsOpen(false)}
              isEveningMode={isEveningMode}
              onToggleEveningMode={toggleEveningMode}
            />
          </div>
        ) : isHistoryOpen ? (
          /* History Sub-View */
          <HistoryView
            onBack={() => setIsHistoryOpen(false)}
            onStartNewChat={() => {
              setIsHistoryOpen(false);
              setActiveTab('ai_expert');
            }}
          />
        ) : isPlantCareOpen ? (
          /* Plant Care Resource Hub */
          <PlantCareHub
            onClose={() => setIsPlantCareOpen(false)}
            onOpenScan={() => handleOpenScan('diagnose')}
          />
        ) : isFindSeedsOpen ? (
          /* Interactive Find Seeds Map */
          <FindSeedsView onClose={() => setIsFindSeedsOpen(false)} />
        ) : isCommunityOpen ? (
          /* Interactive Growers Community Hub */
          <GrowersCommunityHub
            onClose={() => setIsCommunityOpen(false)}
            onOpenScan={() => handleOpenScan('diagnose')}
          />
        ) : isRecoveryOpen ? (
          /* Crop Recovery & Longitudinal Health Tracker */
          <CropRecoveryTracker
            onClose={() => setIsRecoveryOpen(false)}
            onOpenScan={() => handleOpenScan('diagnose')}
          />
        ) : isRadarOpen ? (
          /* Regional Outbreak Radar & Early Warning */
          <OutbreakRadarView
            onClose={() => setIsRadarOpen(false)}
            onOpenBotanist={() => {
              setIsRadarOpen(false);
              setActiveTab('ai_expert');
            }}
          />
        ) : isCalculatorOpen ? (
          /* Organic Spray & Dosage Calculator */
          <SprayDosageCalculator onClose={() => setIsCalculatorOpen(false)} />
        ) : isDatabaseOpen ? (
          /* In-App Plant Identification Database */
          <PlantDatabaseView
            onClose={() => setIsDatabaseOpen(false)}
            onOpenScan={() => handleOpenScan('diagnose')}
            onOpenBotanist={(query?: string) => {
              setIsDatabaseOpen(false);
              setBotanistInitialQuery(query);
              setActiveTab('ai_expert');
            }}
          />
        ) : isLessonsOpen ? (
          /* Planting Lessons Library & Interactive Step Player */
          <PlantingLessonsView
            initialLessonId={lessonInitialId}
            onClose={() => {
              setIsLessonsOpen(false);
              setLessonInitialId(null);
            }}
            onOpenSimulator={(plantId) => {
              setSimulatorInitialPlantId(plantId);
              setIsLessonsOpen(false);
              setIsSimulatorOpen(true);
            }}
          />
        ) : isSimulatorOpen ? (
          /* Interactive Garden & Potting Bench Simulator */
          <GardenSimulatorView
            initialPlantId={simulatorInitialPlantId}
            onClose={() => setIsSimulatorOpen(false)}
            onOpenLesson={(lessonId) => {
              setLessonInitialId(lessonId);
              setIsSimulatorOpen(false);
              setIsLessonsOpen(true);
            }}
          />
        ) : isCalendarOpen ? (
          /* Climate-Aware 12-Month Seasonal Planting Calendar */
          <SeasonalCalendarView
            onClose={() => setIsCalendarOpen(false)}
            onOpenLesson={(lessonId) => {
              setLessonInitialId(lessonId);
              setIsCalendarOpen(false);
              setIsLessonsOpen(true);
            }}
          />
        ) : (
          /* Primary Tabs with gentle cross-fade transition */
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.22, 0.8, 0.24, 1] }}
            >
              {activeTab === 'home' && (
                <HomeView
                  onOpenScan={handleOpenScan}
                  onOpenRecentPlant={handleOpenRecentPlant}
                  onOpenSettings={() => setIsSettingsOpen(true)}
                  onOpenPremium={() => setIsPremiumOpen(true)}
                  onOpenAuth={() => setIsAuthOpen(true)}
                  onOpenFindSeeds={() => setIsFindSeedsOpen(true)}
                  onOpenPlantCare={() => setIsPlantCareOpen(true)}
                  onOpenCommunity={() => setIsCommunityOpen(true)}
                  onOpenRecovery={() => setIsRecoveryOpen(true)}
                  onOpenRadar={() => setIsRadarOpen(true)}
                  onOpenReport={() => setIsReportOpen(true)}
                  onOpenCalculator={() => setIsCalculatorOpen(true)}
                  onOpenHarvest={() => setIsHarvestOpen(true)}
                  onOpenDatabase={() => setIsDatabaseOpen(true)}
                  onOpenCalendar={() => setIsCalendarOpen(true)}
                  onOpenShare={() => setIsShareOpen(true)}
                  onGoHome={handleGoHome}
                  isSunlightMode={isSunlightMode}
                  onToggleSunlightMode={toggleSunlightMode}
                  isEveningMode={isEveningMode}
                  onToggleEveningMode={toggleEveningMode}
                  onOpenBotanist={(query?: string) => {
                    closeAllSubviews();
                    setBotanistInitialQuery(query);
                    setActiveTab('ai_expert');
                  }}
                />
              )}

              {activeTab === 'diagnose' && (
                <DiagnosisView
                  onOpenScan={() => handleOpenScan('diagnose')}
                  onOpenHistory={() => setIsHistoryOpen(true)}
                  onOpenLesson={(lessonId) => {
                    setLessonInitialId(lessonId);
                    setIsLessonsOpen(true);
                  }}
                  onOpenRecovery={() => setIsRecoveryOpen(true)}
                />
              )}

              {activeTab === 'ai_expert' && (
                <AiBotanistView
                  onOpenHistory={() => setIsHistoryOpen(true)}
                  onOpenScan={() => handleOpenScan('diagnose')}
                  initialQuery={botanistInitialQuery}
                />
              )}

              {activeTab === 'plants' && (
                <PlantsView
                  onOpenScan={() => handleOpenScan('diagnose')}
                  onOpenDatabase={() => setIsDatabaseOpen(true)}
                  onOpenLessons={() => {
                    setLessonInitialId(null);
                    setIsLessonsOpen(true);
                  }}
                  onOpenSimulator={() => {
                    setSimulatorInitialPlantId('tomatoes');
                    setIsSimulatorOpen(true);
                  }}
                  onOpenCalendar={() => setIsCalendarOpen(true)}
                  onOpenShare={() => setIsShareOpen(true)}
                />
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </main>

      {/* 5-Item Bottom Navigation Bar with Center Elevated Scan Button */}
      <BottomNav
        activeTab={activeTab}
        setActiveTab={(tab) => {
          closeAllSubviews();
          setActiveTab(tab);
        }}
        onOpenScan={() => handleOpenScan('diagnose')}
        queuedCount={queuedItems.length}
      />

      {/* GlobalG.A.P. Field Scouting Report Modal */}
      <FieldReportModal
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
      />

      {/* Harvest & Days-to-Maturity Countdown Modal */}
      <HarvestTrackerModal
        isOpen={isHarvestOpen}
        onClose={() => setIsHarvestOpen(false)}
        onNavigateToPlants={() => {
          closeAllSubviews();
          setActiveTab('plants');
        }}
      />

      {/* Full-Screen Scan / Camera Wizard Modal */}
      <ScanModal
        isOpen={isScanOpen}
        onClose={() => {
          setIsScanOpen(false);
          setSelectedRecentPlant(null);
        }}
        locale={locale}
        isOnline={isOnline}
        initialMode={scanMode}
        initialPlantSelection={
          selectedRecentPlant
            ? {
                result: selectedRecentPlant.result,
                thumbnailUrl: selectedRecentPlant.thumbnailUrl,
              }
            : null
        }
        onAskBotanist={(query) => {
          closeAllSubviews();
          setIsScanOpen(false);
          setSelectedRecentPlant(null);
          setBotanistInitialQuery(query);
          setActiveTab('ai_expert');
        }}
      />

      {/* Premium Plus Modal */}
      <PremiumModal
        isOpen={isPremiumOpen}
        onClose={() => setIsPremiumOpen(false)}
      />

      {/* Robust Sign In & Sign Up Auth Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
      />

      {/* Offline Shareable Garden & Badge Showcase Card */}
      <ShareableShowcaseModal
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
      />
    </PhoneFrame>
  );
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  return (
    <I18nProvider initialLocale="en">
      <AuthProvider>
        {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
        <MainAppShell />
      </AuthProvider>
    </I18nProvider>
  );
}
