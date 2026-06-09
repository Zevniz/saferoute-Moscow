import { Loader2, Layers as LayersIcon, Navigation2, RotateCcw, Route } from "lucide-react";

import { EmptyState } from "./AppPanels";
import { LiquidGlassShell } from "./ui/LiquidGlassShell";
import { formatDistance, formatInstructionMeta } from "../lib/route-utils";
import { cn } from "../lib/ui";

export function NavigationPanel({
  activeInstructionIndex,
  gpsStatus,
  isRerouting,
  navigationHint,
  onResetRoute,
  onSelectInstruction,
  onShowMap,
  onShowRouteOptions,
  selectedRoute,
}) {
  const instructions = selectedRoute?.properties?.instructions ?? [];
  const currentInstruction = instructions[activeInstructionIndex] ?? instructions[0] ?? null;
  const nextPanelInstruction = instructions[activeInstructionIndex + 1] ?? null;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {selectedRoute ? (
        <>
          <div className="navigation-overview quiet-panel mb-4 rounded-[1.2rem] px-4 py-4">
            <div className="flex items-start gap-3">
              <div className="navigation-overview-icon inline-flex h-11 w-11 items-center justify-center rounded-[0.9rem] bg-primary text-on-primary">
                {isRerouting ? <Loader2 size={19} className="animate-spin" /> : <Navigation2 size={19} />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-outline">
                  {isRerouting ? "Перестраиваем" : "Следующий манёвр"}
                </div>
                <div className="mt-1 line-clamp-2 text-base font-black leading-5 tracking-tight text-on-surface">
                  {isRerouting ? "Ищем лучший путь" : navigationHint.title}
                </div>
                <div className="mt-2 text-sm font-medium leading-5 text-on-surface-variant">
                  {gpsStatus || navigationHint.subtitle}
                </div>
                <div className="navigation-overview-metrics mt-3 grid grid-cols-2 gap-2 text-sm font-bold text-on-surface">
                  <span>{selectedRoute.properties?.estimated_mins ?? "--"} мин</span>
                  <span>{formatDistance(selectedRoute.properties?.distance_m)}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="navigation-panel-actions mb-4 grid grid-cols-2 gap-3">
            <LiquidGlassShell
              as="button"
              type="button"
              onClick={onShowRouteOptions}
              variant="pill"
              tone="neutral"
              interactive
              className="secondary-route-button inline-flex items-center justify-center gap-2 rounded-full bg-white/62 px-4 py-3 text-sm font-bold text-on-surface-variant transition-all hover:bg-white/78 active:scale-[0.985]"
            >
              <Route size={15} />
              Варианты
            </LiquidGlassShell>
            <LiquidGlassShell
              as="button"
              type="button"
              onClick={onShowMap}
              variant="pill"
              tone="neutral"
              interactive
              className="secondary-route-button inline-flex items-center justify-center gap-2 rounded-full bg-white/62 px-4 py-3 text-sm font-bold text-on-surface-variant transition-all hover:bg-white/78 active:scale-[0.985]"
            >
              <LayersIcon size={15} />
              Карта
            </LiquidGlassShell>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto pr-2">
            {nextPanelInstruction ? (
              <div className="instruction-next-card mb-3 rounded-[1rem] bg-white/58 px-4 py-3">
                <div className="text-xs font-bold text-outline">После этого</div>
                <div className="mt-1 text-sm font-bold text-on-surface">{nextPanelInstruction.text}</div>
                <div className="mt-1 text-xs font-medium text-outline">{formatInstructionMeta(nextPanelInstruction)}</div>
              </div>
            ) : null}

            <details className="maneuver-list-details" open={false}>
              <summary className="maneuver-list-summary">
                <span>Все манёвры</span>
                <span>{instructions.length || 0}</span>
              </summary>
              <div className="mt-2 space-y-2 pb-4">
                {instructions.slice(0, 24).map((instruction, index) => (
                  <button
                    key={`${instruction.index}-${instruction.begin_shape_index}-${index}`}
                    type="button"
                    onClick={() => onSelectInstruction(index)}
                    className={cn(
                      "instruction-row flex w-full items-start gap-3 rounded-[1rem] px-4 py-3 text-left transition-all",
                      index === activeInstructionIndex ? "bg-white/82 text-on-surface" : "hover:bg-white/55",
                    )}
                  >
                    <span className={cn("mt-1 h-2.5 w-2.5 rounded-full", index === activeInstructionIndex ? "bg-primary" : "bg-outline-variant")} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-bold text-on-surface">{instruction.text}</span>
                      <span className="mt-1 block text-xs font-medium text-outline">
                        {formatInstructionMeta(instruction)}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </details>
            {currentInstruction ? (
              <p className="mt-3 text-xs font-medium leading-5 text-outline">
                Подсказки взяты из рассчитанного маршрута. SafeRoute не добавляет выдуманные повороты.
              </p>
            ) : null}
          </div>

          <div className="mt-4">
            <LiquidGlassShell
              as="button"
              type="button"
              onClick={onResetRoute}
              variant="pill"
              tone="danger"
              interactive
              className="primary-route-button inline-flex w-full items-center justify-center gap-2 rounded-full bg-error px-4 py-4 text-sm font-bold text-on-error transition-all active:scale-[0.985]"
            >
              Завершить
            </LiquidGlassShell>
          </div>
        </>
      ) : (
        <EmptyState title="Навигация появится после маршрута" icon={Navigation2}>
          Сначала выберите точку назначения и реальную альтернативу. Здесь появятся манёвры без эвристических подсказок.
        </EmptyState>
      )}
    </div>
  );
}
