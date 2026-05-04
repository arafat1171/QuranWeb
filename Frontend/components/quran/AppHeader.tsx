import { HeartHandshake, Menu, Search, SlidersHorizontal } from "lucide-react";
import type { RefObject } from "react";
import type { FontSettings, ThemeOption } from "./types";

interface AppHeaderProps {
  activeThemeLabel: string;
  ActiveThemeIcon: ThemeOption["Icon"];
  settings: FontSettings;
  themeMenuOpen: boolean;
  themeMenuRef: RefObject<HTMLDivElement | null>;
  themeModes: ThemeOption[];
  onOpenDrawer: () => void;
  onOpenSettings: () => void;
  onToggleSearch: () => void;
  setThemeMenuOpen: (open: boolean | ((open: boolean) => boolean)) => void;
  updateSettings: (settings: Partial<FontSettings>) => void;
}

export function AppHeader({
  activeThemeLabel,
  ActiveThemeIcon,
  settings,
  themeMenuOpen,
  themeMenuRef,
  themeModes,
  onOpenDrawer,
  onOpenSettings,
  onToggleSearch,
  setThemeMenuOpen,
  updateSettings
}: AppHeaderProps) {
  return (
    <header className="appHeader">
      <div className="headerBrandRow">
        <button className="headerIconButton headerMenuButton" type="button" onClick={onOpenDrawer} aria-label="Open surahs">
          <Menu size={20} />
        </button>
        <div className="headerBrand">
          <h1>Quran Mazid</h1>
          <p>Read, Study, and Learn The Quran</p>
        </div>
      </div>

      <div className="headerActions">
        <button className="headerIconButton headerSearchButton" type="button" onClick={onToggleSearch} aria-label="Search ayahs">
          <Search size={20} />
        </button>

        <div className="themeMenu" ref={themeMenuRef}>
          <button
            className={`themeMenuButton ${themeMenuOpen ? "themeMenuButtonActive" : ""}`}
            type="button"
            onClick={() => setThemeMenuOpen((open) => !open)}
            aria-haspopup="menu"
            aria-expanded={themeMenuOpen}
            aria-label="Theme mode"
            title={`Theme: ${activeThemeLabel}`}
          >
            <ActiveThemeIcon size={18} />
          </button>
          <div className={`themeMenuList ${themeMenuOpen ? "themeMenuListOpen" : ""}`} role="menu" aria-label="Theme mode">
            {themeModes.map(({ value, label, Icon }) => (
              <button
                className={`themeMenuItem ${settings.themeMode === value ? "themeMenuItemActive" : ""}`}
                key={value}
                type="button"
                role="menuitemradio"
                aria-checked={settings.themeMode === value}
                onClick={() => {
                  updateSettings({ themeMode: value });
                  setThemeMenuOpen(false);
                }}
              >
                <Icon size={17} />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        <button className="headerIconButton headerSettingsButton" type="button" onClick={onOpenSettings} aria-label="Font settings">
          <SlidersHorizontal size={20} />
        </button>

        <button className="supportButton headerSupport" type="button">
          <span>Support Us</span>
          <HeartHandshake size={17} />
        </button>
      </div>
    </header>
  );
}
