import { BookOpen, Check, ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from "lucide-react";
import type { FontOption, FontScript, FontSettings, SettingsView } from "./types";

interface SettingsPanelProps {
  fontScript: FontScript;
  selectedArabicFontLabel: string;
  settings: FontSettings;
  settingsOpen: boolean;
  settingsView: SettingsView;
  setFontScript: (fontScript: FontScript) => void;
  setSettingsOpen: (open: boolean) => void;
  setSettingsView: (view: SettingsView) => void;
  showFontFaceView: () => void;
  updateSettings: (settings: Partial<FontSettings>) => void;
  visibleFonts: FontOption[];
}

export function SettingsPanel({
  fontScript,
  selectedArabicFontLabel,
  settings,
  settingsOpen,
  settingsView,
  setFontScript,
  setSettingsOpen,
  setSettingsView,
  showFontFaceView,
  updateSettings,
  visibleFonts
}: SettingsPanelProps) {
  return (
    <>
      <aside className={`settingsPanel ${settingsOpen ? "settingsPanelOpen" : ""}`} aria-label="Font settings">
        {settingsView === "fontFace" ? (
          <div className="fontFaceView">
            <div className="fontFaceHeader">
              <button className="fontFaceBack" type="button" onClick={() => setSettingsView("main")} aria-label="Back to settings">
                <ChevronLeft size={21} />
              </button>
              <h2>Select Font Face</h2>
            </div>

            <div className="fontFaceTabs" aria-label="Font script">
              <button
                className={fontScript === "uthmani" ? "fontFaceTabActive" : ""}
                type="button"
                onClick={() => setFontScript("uthmani")}
              >
                Uthmani
              </button>
              <button
                className={fontScript === "indopak" ? "fontFaceTabActive" : ""}
                type="button"
                onClick={() => setFontScript("indopak")}
              >
                Indopak
              </button>
            </div>

            <div className="fontOptionList">
              {visibleFonts.map((font) => (
                <button
                  className={`fontOption ${settings.arabicFont === font.value ? "fontOptionActive" : ""}`}
                  key={font.value}
                  type="button"
                  onClick={() => updateSettings({ arabicFont: font.value })}
                >
                  <span>{font.label}</span>
                  {settings.arabicFont === font.value ? <Check size={17} /> : null}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            <div className="settingsHeader">
              <button
                className="iconButton settingsCloseButton"
                type="button"
                onClick={() => setSettingsOpen(false)}
                aria-label="Close settings"
              >
                <ChevronLeft size={20} />
              </button>
              <div className="settingsTabs" aria-label="Settings mode">
                <button className="settingsTabActive" type="button">
                  Translation
                </button>
                <button type="button">Reading</button>
              </div>
            </div>

            <div className="settingsContent">
              <button className="settingsSectionHeader" type="button">
                <BookOpen size={19} />
                <span>Reading Settings</span>
                <ChevronDown size={18} />
              </button>

              <div className="settingsSectionHeader settingsSectionHeaderActive">
                <span className="settingsSectionIcon">T</span>
                <span>Font Settings</span>
                <ChevronUp size={18} />
              </div>

              <div className="settingsControl">
                <div className="settingsControlLabel">
                  <label htmlFor="arabicFontSize">Arabic Font Size</label>
                  <span>{settings.arabicFontSize}</span>
                </div>
                <input
                  id="arabicFontSize"
                  className="arabicSizeRange"
                  type="range"
                  min="24"
                  max="100"
                  step="1"
                  value={settings.arabicFontSize}
                  onChange={(event) => updateSettings({ arabicFontSize: Number(event.target.value) })}
                />
              </div>

              <div className="settingsControl">
                <div className="settingsControlLabel">
                  <label htmlFor="translationFontSize">Translation Font Size</label>
                  <span>{settings.translationFontSize}</span>
                </div>
                <input
                  id="translationFontSize"
                  className="translationSizeRange"
                  type="range"
                  min="13"
                  max="24"
                  step="1"
                  value={settings.translationFontSize}
                  onChange={(event) => updateSettings({ translationFontSize: Number(event.target.value) })}
                />
              </div>

              <div className="settingsControl">
                <span className="settingsControlTitle">Arabic Font Face</span>
                <button className="fontSelectRow" type="button" onClick={showFontFaceView}>
                  <span>{selectedArabicFontLabel}</span>
                  <ChevronRight size={18} aria-hidden="true" />
                </button>
              </div>

              <div className="supportCard">
                <h3>Help spread the knowledge of Islam</h3>
                <p>
                  Your regular support helps us reach our religious brothers and sisters with the message of Islam.
                  Join our mission and be part of the big change.
                </p>
                <button className="supportButton supportCardButton" type="button">
                  Support Us
                </button>
              </div>
            </div>
          </>
        )}
      </aside>

      <button
        className={`settingsScrim ${settingsOpen ? "settingsScrimVisible" : ""}`}
        type="button"
        onClick={() => setSettingsOpen(false)}
        aria-label="Close settings panel"
      />
    </>
  );
}
