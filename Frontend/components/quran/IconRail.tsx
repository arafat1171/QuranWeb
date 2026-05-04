import { Bookmark, BookOpen, Grid2X2, Home, LayoutGrid, Send, Settings } from "lucide-react";

interface IconRailProps {
  onOpenSettings: () => void;
}

export function IconRail({ onOpenSettings }: IconRailProps) {
  return (
    <aside className="iconRail" aria-label="Primary navigation">
      <div className="brandIcon" aria-hidden="true">
        <BookOpen size={24} />
      </div>
      <nav className="railNav">
        <button className="railButton" type="button" aria-label="Home">
          <Home size={22} />
        </button>
        <button className="railButton railButtonActive" type="button" aria-label="Surahs">
          <Grid2X2 size={22} />
        </button>
        <button className="railButton" type="button" aria-label="Send">
          <Send size={22} />
        </button>
        <button className="railButton" type="button" aria-label="Bookmarks">
          <Bookmark size={22} />
        </button>
        <button className="railButton" type="button" aria-label="Collections">
          <LayoutGrid size={22} />
        </button>
      </nav>
      <button className="railButton railSettings" type="button" onClick={onOpenSettings} aria-label="Settings">
        <Settings size={22} />
      </button>
    </aside>
  );
}
