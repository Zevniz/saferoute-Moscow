import { AnimatePresence, motion } from "framer-motion";

import { APP_TABS, PAGE_TRANSITION } from "../config/safeRoute";
import { cn } from "../lib/ui";

export function SectionMenu({ activeAppTab, activeTab, open, onSelectTab }) {
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="section-menu material-panel"
          role="dialog"
          aria-label="Меню разделов SafeRoute"
          initial={{ opacity: 0, x: -18, scale: 0.985 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: -14, scale: 0.99 }}
          transition={PAGE_TRANSITION}
        >
          <div className="section-menu-header">
            <div>
              <p className="section-menu-kicker">SafeRoute</p>
              <p className="section-menu-title">Разделы</p>
            </div>
            <span className="section-menu-current">{activeAppTab.shortLabel ?? activeAppTab.label}</span>
          </div>
          <nav className="section-menu-list" aria-label="Разделы SafeRoute">
            {APP_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectTab(tab.id)}
                  className={cn("section-menu-item", active && "section-menu-item-active")}
                  aria-current={active ? "page" : undefined}
                >
                  <span className="section-menu-item-icon" aria-hidden="true">
                    <Icon size={18} />
                  </span>
                  <span className="section-menu-item-copy">
                    <span className="section-menu-item-title">{tab.label}</span>
                    <span className="section-menu-item-subtitle">
                      {tab.id === "route"
                        ? "Поиск, режим и варианты пути"
                        : tab.id === "map"
                          ? "Видимость маршрута и точек"
                          : "Бета, источники и честные ограничения"}
                    </span>
                  </span>
                </button>
              );
            })}
          </nav>
          <p className="section-menu-note">
            Главный экран остаётся картой и поиском. Детали маршрута и данных открываются только по запросу.
          </p>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
