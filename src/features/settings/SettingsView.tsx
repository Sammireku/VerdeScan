// T-024 / T-022: Settings, Privacy, Consent, Data Export & Golden Set Evaluation (Verdant Earth Palette)
import React, { useState } from 'react';
import {
  Settings,
  Shield,
  Download,
  Trash2,
  Activity,
  CheckCircle2,
  AlertTriangle,
  Globe,
  Database,
  Lock,
  Bell,
  Clock,
  Snowflake,
  RotateCcw,
} from 'lucide-react';
import { runGoldenEvaluation, type GoldenRunResult } from '@verdescan/eval';
import { PHASE_1_GATES } from '@verdescan/shared';
import { db } from '../../lib/db';
import type { Locale } from '@verdescan/shared';
import { AgronomyReminderModal } from '../../components/AgronomyReminderModal';
import {
  getAgronomyReminderConfig,
  getNotificationPermissionStatus,
  requestReminderNotificationPermission,
  type AgronomyReminderConfig,
} from '../../lib/notification-scheduler';
import {
  loadWeatherAlertPrefs,
  saveWeatherAlertPrefs,
  resetWeatherAlertPrefs,
  type WeatherAlertPrefs,
} from '../../lib/weatherAlertPrefs';
import { triggerHaptic } from '../../lib/haptics';
import { PWAInstallButton } from '../../components/PWAInstallButton';
import { isSoundEnabled, setSoundEnabled, playGardenSound } from '../../lib/sound';
import { Volume2, Smartphone, Moon } from 'lucide-react';
import { SubViewHeader } from '../../components/SubViewHeader';

export interface SettingsViewProps {
  locale: Locale;
  setLocale: (loc: Locale) => void;
  onClose?: () => void;
  isEveningMode?: boolean;
  onToggleEveningMode?: () => void;
}

export function SettingsView({
  locale,
  setLocale,
  onClose,
  isEveningMode = false,
  onToggleEveningMode,
}: SettingsViewProps) {
  const [trainingConsent, setTrainingConsent] = useState(false);
  const [evalResult, setEvalResult] = useState<GoldenRunResult | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [exportComplete, setExportComplete] = useState(false);
  const [isReminderModalOpen, setIsReminderModalOpen] = useState(false);
  const [reminderConfig, setReminderConfig] = useState<AgronomyReminderConfig>(getAgronomyReminderConfig());
  const [alertPrefs, setAlertPrefs] = useState<WeatherAlertPrefs>(() => loadWeatherAlertPrefs());
  const [notifPermission, setNotifPermission] = useState<NotificationPermission | 'unsupported'>(() =>
    getNotificationPermissionStatus()
  );

  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(() => isSoundEnabled());

  const handleUpdateAlertPrefs = (updates: Partial<WeatherAlertPrefs>) => {
    const updated = saveWeatherAlertPrefs(updates);
    setAlertPrefs(updated);
  };

  const handleEnableWeatherPush = async () => {
    triggerHaptic('tap');
    const granted = await requestReminderNotificationPermission();
    setNotifPermission(getNotificationPermissionStatus());
    if (granted) {
      handleUpdateAlertPrefs({ proactiveAlertsEnabled: true });
      setStatusMessage('Proactive frost & storm browser notifications enabled.');
    }
  };

  const handleRunEvaluation = () => {
    const outcome = runGoldenEvaluation();
    setEvalResult(outcome);
  };

  const handleExportData = async () => {
    setIsExporting(true);
    setExportComplete(false);
    setStatusMessage(null);

    try {
      const history = await db.history.toArray();
      const bookmarks = await db.bookmarks.toArray();
      const queueItems = await db.queue.toArray();
      const exportArchive = {
        app: 'VerdeScan',
        version: '1.0.0',
        exportedAt: new Date().toISOString(),
        user: {
          uid: 'current-user',
          locale,
          trainingConsent,
          complianceBaseline: 'GDPR & Ghana Data Protection Act 2012 (Act 843)',
        },
        diagnoses: history,
        bookmarks,
        queue: queueItems,
      };

      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportArchive, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `verdescan_export_${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      setIsExporting(false);
      setExportComplete(true);
      setStatusMessage('Plant health archive successfully exported.');
    } catch {
      setIsExporting(false);
      setStatusMessage('Could not export data.');
    }
  };

  const handleConfirmClearData = async () => {
    try {
      await db.history.clear();
      await db.queue.clear();
      await db.bookmarks.clear();
      setShowClearConfirm(false);
      setStatusMessage('Local cache and records successfully purged.');
    } catch {
      setShowClearConfirm(false);
      setStatusMessage('Failed to clear local cache.');
    }
  };

  return (
    <div className="space-y-5 pb-6">
      <SubViewHeader
        title="App Settings & Privacy"
        subtitle="Manage language, theme, audio cues, offline install, and privacy consent."
        onBack={onClose}
      />

      <div className="px-4 sm:px-0 grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Language & Regional Preferences */}
        <div className="bg-white rounded-2xl border border-[#E5E5DC] p-6 shadow-xs space-y-4">
          <div className="flex items-center space-x-2 border-b border-[#E5E5DC] pb-3">
            <Globe className="w-5 h-5 text-[#2D6A4F]" />
            <h2 className="font-extrabold text-sm text-[#1B1B1B]">Language & Regional Voice (i18n)</h2>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-[#5A6B5E]">Preferred Field Language:</label>
            <select
              value={locale}
              onChange={(e) => setLocale(e.target.value as Locale)}
              className="w-full text-xs font-bold bg-[#FAFAF5] border border-[#E5E5DC] rounded-xl p-3"
            >
              <option value="en">🇬🇧 English (International)</option>
              <option value="nl">🇳🇱 Nederlands (Dutch)</option>
              <option value="tw">🇬🇭 Twi (Ghana Pilot)</option>
              <option value="fr">🇫🇷 Français (West Africa)</option>
              <option value="ha">🇳🇬 Hausa (Northern Region)</option>
              <option value="sw">🇹🇿 Kiswahili (East Africa)</option>
              <option value="es">🇪🇸 Español</option>
            </select>
            <p className="text-[11px] text-[#5A6B5E] font-medium leading-relaxed">
              All crop disease symptoms, confirm steps, and treatment instructions adapt immediately to this language with voice read-aloud support.
            </p>
          </div>
        </div>

        {/* Offline App Install & Tactile Sound */}
        <div className="bg-white rounded-2xl border border-[#E5E5DC] p-6 shadow-xs space-y-4">
          <div className="flex items-center space-x-2 border-b border-[#E5E5DC] pb-3">
            <Smartphone className="w-5 h-5 text-[#2D6A4F]" />
            <h2 className="font-extrabold text-sm text-[#1B1B1B]">Offline App &amp; Audio Cues</h2>
          </div>

          <div className="space-y-3">
            <PWAInstallButton variant="card" />

            <div className="flex items-center justify-between p-3 rounded-xl bg-[#FAFAF5] border border-[#E5E5DC]">
              <div className="flex items-center gap-2.5">
                <Volume2 className="w-4 h-4 text-[#2D6A4F]" />
                <div>
                  <p className="text-xs font-bold text-[#1B1B1B]">Potting Bench Sound Effects</p>
                  <p className="text-[10.5px] text-[#5A6B5E]">
                    Soft water, soil, snip &amp; badge chimes
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={soundEnabled}
                onChange={(e) => {
                  const next = e.target.checked;
                  setSoundEnabledState(next);
                  setSoundEnabled(next);
                  if (next) playGardenSound('complete');
                  triggerHaptic('tap');
                }}
                className="w-5 h-5 accent-[#2D6A4F] cursor-pointer"
              />
            </div>

            {onToggleEveningMode && (
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#FAFAF5] border border-[#E5E5DC]">
                <div className="flex items-center gap-2.5">
                  <Moon className="w-4 h-4 text-[#2D6A4F]" />
                  <div>
                    <p className="text-xs font-bold text-[#1B1B1B]">Evening Greenhouse Theme</p>
                    <p className="text-[10.5px] text-[#5A6B5E]">
                      Soft sage-charcoal mode for low-light browsing
                    </p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={isEveningMode}
                  onChange={() => {
                    triggerHaptic('tap');
                    onToggleEveningMode();
                  }}
                  className="w-5 h-5 accent-[#2D6A4F] cursor-pointer"
                />
              </div>
            )}
          </div>
        </div>

        {/* Privacy & EXIF Consent */}
        <div className="bg-white rounded-2xl border border-[#E5E5DC] p-6 shadow-xs space-y-4">
          <div className="flex items-center space-x-2 border-b border-[#E5E5DC] pb-3">
            <Shield className="w-5 h-5 text-[#2D6A4F]" />
            <h2 className="font-extrabold text-sm text-[#1B1B1B]">Privacy & Model Improvement (Section 5)</h2>
          </div>

          <div className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <span className="text-xs font-bold text-[#1B1B1B]">Opt-In Research Training:</span>
                <p className="text-[11px] text-[#5A6B5E] leading-relaxed font-medium">
                  Allow your anonymous, EXIF-stripped crop photos to assist CSIR researchers in fine-tuning detection models. Default is off.
                </p>
              </div>
              <input
                type="checkbox"
                checked={trainingConsent}
                onChange={(e) => setTrainingConsent(e.target.checked)}
                className="w-5 h-5 text-[#2D6A4F] rounded-lg focus:ring-[#2D6A4F] cursor-pointer mt-1"
              />
            </div>

            <div className="p-3 bg-[#FAFAF5] rounded-xl border border-[#E5E5DC] text-[11px] text-[#1B1B1B] space-y-1 font-medium">
              <div className="flex items-center gap-1 font-bold text-[#2D6A4F]">
                <Lock className="w-3.5 h-3.5" /> Canvas EXIF Stripper Active
              </div>
              <p className="text-[#5A6B5E]">
                Photos are re-encoded through an HTML canvas element on your device before upload, permanently deleting GPS coordinates and phone identifiers.
              </p>
            </div>
          </div>
        </div>

        {/* Data Export & Account Purge */}
        <div className="bg-white rounded-2xl border border-[#E5E5DC] p-6 shadow-xs space-y-4">
          <div className="flex items-center space-x-2 border-b border-[#E5E5DC] pb-3">
            <Database className="w-5 h-5 text-[#2D6A4F]" />
            <h2 className="font-extrabold text-sm text-[#1B1B1B]">Data Rights (exportMyData & deleteAccount)</h2>
          </div>

          <div className="space-y-3">
            <p className="text-xs text-[#5A6B5E] font-medium leading-relaxed">
              Compliant with Ghana Data Protection Act 2012 (Act 843) and GDPR. Download an unencrypted JSON archive of all your farm diagnoses or purge local data.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleExportData}
                disabled={isExporting}
                className="bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all shadow-xs flex items-center gap-1.5 min-h-[44px]"
              >
                <Download className="w-4 h-4" />
                {isExporting ? 'Exporting...' : 'Export Data (.JSON)'}
              </button>

              {!showClearConfirm ? (
                <button
                  type="button"
                  onClick={() => setShowClearConfirm(true)}
                  className="bg-stone-100 hover:bg-[#BC4749]/10 text-[#BC4749] text-xs font-bold px-4 py-2.5 rounded-xl transition-colors flex items-center gap-1.5 border border-stone-200 min-h-[44px]"
                >
                  <Trash2 className="w-4 h-4" /> Clear Local Data
                </button>
              ) : (
                <div className="flex items-center gap-2 p-2 bg-[#FEE2E2] rounded-xl border border-[#FCA5A5]">
                  <span className="text-[11px] font-bold text-[#BC4749]">Purge all records?</span>
                  <button
                    type="button"
                    onClick={handleConfirmClearData}
                    className="bg-[#BC4749] text-white text-[11px] font-bold px-3 py-1.5 rounded-lg shadow-xs"
                  >
                    Yes, Purge
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowClearConfirm(false)}
                    className="text-stone-600 hover:text-stone-900 text-[11px] font-bold px-2 py-1.5"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>

            {statusMessage && (
              <p className="text-xs text-[#2D6A4F] flex items-center gap-1 font-bold">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#2D6A4F]" /> {statusMessage}
              </p>
            )}
          </div>
        </div>

        {/* Golden-Set Evaluation Runner (Section 11) */}
        <div className="bg-white rounded-2xl border border-[#E5E5DC] p-6 shadow-xs space-y-4">
          <div className="flex items-center space-x-2 border-b border-[#E5E5DC] pb-3">
            <Activity className="w-5 h-5 text-[#2D6A4F]" />
            <h2 className="font-extrabold text-sm text-[#1B1B1B]">Golden-Set Benchmark (pnpm eval)</h2>
          </div>

          <div className="space-y-3">
            <p className="text-xs text-[#5A6B5E] font-medium leading-relaxed">
              Run the full golden set of expert-labelled African cases and verify that Top-1 and Top-3 accuracy meet Phase 1 release gates.
            </p>

            <button
              type="button"
              onClick={handleRunEvaluation}
              className="bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all shadow-xs flex items-center gap-1.5 min-h-[44px]"
            >
              <Activity className="w-4 h-4" /> Run Golden Evaluation Now
            </button>

            {evalResult && (
              <div className="p-4 bg-[#D8F3DC]/70 rounded-2xl border border-[#B7E4C7] space-y-2 text-xs">
                <div className="flex items-center justify-between font-bold text-[#2D6A4F]">
                  <span>Evaluation Gate Status:</span>
                  <span className="bg-[#2D6A4F] text-white px-2.5 py-0.5 rounded-full font-mono text-[10px]">
                    {evalResult.gatesPassed ? 'ALL GATES PASSED ✅' : 'GATES FAILED ❌'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px] text-[#1B1B1B] font-medium">
                  <div>Top-1 Accuracy: <strong className="text-[#2D6A4F]">{(evalResult.metrics.top1Accuracy * 100).toFixed(1)}%</strong> (Gate: ≥ 75%)</div>
                  <div>Top-3 Accuracy: <strong className="text-[#2D6A4F]">{(evalResult.metrics.top3Accuracy * 100).toFixed(1)}%</strong> (Gate: ≥ 90%)</div>
                  <div>Wrong-Confident: <strong className="text-[#2D6A4F]">{(evalResult.metrics.wrongConfidentRate * 100).toFixed(1)}%</strong> (Gate: ≤ 5%)</div>
                  <div>Negative Pass: <strong className="text-[#2D6A4F]">{(evalResult.metrics.negativeCasePassRate * 100).toFixed(1)}%</strong> (Gate: ≥ 98%)</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Daily Morning Agronomy Reminder Scheduler */}
        <div className="bg-white rounded-2xl border border-[#E5E5DC] p-6 shadow-xs space-y-4">
          <div className="flex items-center space-x-2 border-b border-[#E5E5DC] pb-3">
            <Bell className="w-5 h-5 text-[#2D6A4F]" />
            <h2 className="font-extrabold text-sm text-[#1B1B1B]">Daily Morning Agronomy Reminder</h2>
          </div>

          <div className="space-y-3 text-xs">
            <p className="text-[#5A6B5E] font-medium leading-relaxed">
              Scheduled local alarm that alerts you every morning with customized, extension-grounded crop care and pest prevention tips for your specific crops and region.
            </p>

            <div className="p-3 bg-[#FAFAF5] rounded-xl border border-[#E5E5DC] flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="font-extrabold text-[#1B1B1B] text-xs">
                  {reminderConfig.enabled ? `Alarm Active at ${reminderConfig.time}` : 'Reminder Disabled'}
                </span>
                <p className="text-[10px] text-[#5A6B5E]">
                  {reminderConfig.enabled ? 'Device notification scheduled' : 'Tap below to enable morning tips'}
                </p>
              </div>

              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                reminderConfig.enabled ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-600'
              }`}>
                {reminderConfig.enabled ? 'ENABLED' : 'OFF'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                triggerHaptic('tap');
                setIsReminderModalOpen(true);
              }}
              className="bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all shadow-xs flex items-center gap-1.5 min-h-[44px]"
            >
              <Clock className="w-4 h-4" /> Configure Reminder & Test Notification
            </button>
          </div>
        </div>

        {/* Custom Frost & Extreme Weather Alert Thresholds */}
        <div className="bg-white rounded-2xl border border-[#E5E5DC] p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#E5E5DC] pb-3 gap-2">
            <div className="flex items-center space-x-2">
              <Snowflake className="w-5 h-5 text-[#1D4ED8]" />
              <h2 className="font-extrabold text-sm text-[#1B1B1B]">
                Frost &amp; Extreme Weather Thresholds
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                triggerHaptic('tap');
                setAlertPrefs(resetWeatherAlertPrefs());
              }}
              className="text-[11px] font-bold text-[#5A6B5E] hover:text-[#1B1B1B] flex items-center gap-1 min-h-[32px]"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>

          <div className="space-y-3.5 text-xs">
            <div>
              <div className="flex items-center justify-between font-bold text-[#1B1B1B] mb-1">
                <label htmlFor="frost-threshold-range">Frost &amp; Chill Alert Below</label>
                <span className="tabular-nums text-[#1D4ED8]">{alertPrefs.frostThresholdC}°C</span>
              </div>
              <input
                id="frost-threshold-range"
                type="range"
                min={-2}
                max={14}
                step={1}
                value={alertPrefs.frostThresholdC}
                onChange={(e) =>
                  handleUpdateAlertPrefs({ frostThresholdC: Number(e.target.value) })
                }
                className="w-full accent-[#1D4ED8] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between font-bold text-[#1B1B1B] mb-1">
                <label htmlFor="heat-threshold-range">Extreme Heatwave Alert Above</label>
                <span className="tabular-nums text-[#C2410C]">{alertPrefs.heatThresholdC}°C</span>
              </div>
              <input
                id="heat-threshold-range"
                type="range"
                min={28}
                max={44}
                step={1}
                value={alertPrefs.heatThresholdC}
                onChange={(e) =>
                  handleUpdateAlertPrefs({ heatThresholdC: Number(e.target.value) })
                }
                className="w-full accent-[#C2410C] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between font-bold text-[#1B1B1B] mb-1">
                <label htmlFor="wind-threshold-range">Gale &amp; Trellis Wind Alert Above</label>
                <span className="tabular-nums text-[#334155]">{alertPrefs.windThresholdKmh} km/h</span>
              </div>
              <input
                id="wind-threshold-range"
                type="range"
                min={24}
                max={75}
                step={2}
                value={alertPrefs.windThresholdKmh}
                onChange={(e) =>
                  handleUpdateAlertPrefs({ windThresholdKmh: Number(e.target.value) })
                }
                className="w-full accent-[#334155] cursor-pointer"
              />
            </div>

            <div>
              <label
                htmlFor="frost-season-note"
                className="block font-bold text-[#1B1B1B] mb-1"
              >
                Local Frost Window (Optional)
              </label>
              <input
                id="frost-season-note"
                type="text"
                value={alertPrefs.frostSeasonNote}
                onChange={(e) =>
                  handleUpdateAlertPrefs({ frostSeasonNote: e.target.value })
                }
                placeholder="e.g. Nov 15 – Mar 20"
                className="w-full bg-[#FAFAF5] border border-[#E5E5DC] rounded-xl px-3 py-2 text-xs text-[#1B1B1B]"
              />
            </div>

            <div className="pt-1 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E5DC]">
              <label className="flex items-center gap-2 cursor-pointer font-bold text-[#1B1B1B]">
                <input
                  type="checkbox"
                  checked={alertPrefs.proactiveAlertsEnabled}
                  onChange={(e) =>
                    handleUpdateAlertPrefs({ proactiveAlertsEnabled: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#2D6A4F] rounded"
                />
                <span>Proactive Push Alerts</span>
              </label>

              {notifPermission !== 'granted' && notifPermission !== 'unsupported' ? (
                <button
                  type="button"
                  onClick={() => void handleEnableWeatherPush()}
                  className="bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-[11px] font-bold px-3 py-2 rounded-xl min-h-[40px] transition-colors"
                >
                  Enable Browser Push
                </button>
              ) : (
                <span className="text-[11px] font-semibold text-[#5A6B5E]">
                  {notifPermission === 'granted' ? 'Browser Push Active' : 'In-App Banner Active'}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <AgronomyReminderModal
        isOpen={isReminderModalOpen}
        onClose={() => {
          setIsReminderModalOpen(false);
          setReminderConfig(getAgronomyReminderConfig());
        }}
      />
    </div>
  );
}
