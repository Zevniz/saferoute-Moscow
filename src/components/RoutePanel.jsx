import { Suspense } from "react";
import { AnimatePresence } from "framer-motion";
import { Loader2, Navigation2, RotateCcw, ShieldCheck } from "lucide-react";

import { RouteCard, StatusBanner } from "./AppPanels";
import { DataCoverageNote } from "./DataLayersStatus";
import { ErrorRecoveryCard, RouteEmptyState, RouteLoadingState } from "./PlannerStates";
import { SegmentedControl } from "./RouteControls";
import { LiquidGlassShell } from "./ui/LiquidGlassShell";
import { PROFILE_OPTIONS, SCORING_MODE_OPTIONS } from "../config/safeRoute";

export function RoutePanel({
  destination,
  feedback,
  isRouting,
  onResetRoute,
  onRetryRoutes,
  onRouteModeChange,
  onSelectRoute,
  onStartNavigation,
  onProfileChange,
  primaryActionBusy,
  primaryActionLabel,
  profile,
  routeEndpointSummary,
  routeMode,
  routes,
  RouteInsightPanel,
  SafetyScorePanel,
  betaSafetyDisclaimer = "не гарантия",
  selectedRoute,
  selectedRouteId,
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="mb-4">{routeEndpointSummary}</div>

      <div className="planner-control-stack mb-4 space-y-4">
        <SegmentedControl label="Профиль" options={PROFILE_OPTIONS} value={profile} onChange={onProfileChange} />
        <SegmentedControl label="Приоритет" options={SCORING_MODE_OPTIONS} value={routeMode} onChange={onRouteModeChange} compact />
      </div>

      <AnimatePresence mode="wait">
        <StatusBanner feedback={feedback} loading={isRouting} />
      </AnimatePresence>

      <div className="min-h-0 flex-1 overflow-y-auto pr-2">
        {isRouting && routes.length === 0 ? (
          <RouteLoadingState />
        ) : feedback?.type === "error" ? (
          <ErrorRecoveryCard feedback={feedback} onRetry={destination ? onRetryRoutes : null} />
        ) : routes.length > 0 ? (
          <div className="space-y-4 pb-4">
            {routes.map((route, index) => (
              <RouteCard
                key={route.id}
                route={route}
                index={index}
                isActive={route.id === selectedRouteId}
                onSelect={onSelectRoute}
              />
            ))}
            {selectedRoute ? (
              <details className="route-details-disclosure">
                <summary className="route-details-summary">
                  <span>Почему такая оценка</span>
                  <span>{selectedRoute.properties?.score?.total ?? selectedRoute.properties?.safety_index ?? "--"}/100</span>
                </summary>
                <div className="route-details-content">
                  <Suspense fallback={<div className="text-xs font-medium text-outline">Загружаем детали маршрута…</div>}>
                    <RouteInsightPanel route={selectedRoute} routes={routes} />
                    <SafetyScorePanel route={selectedRoute} />
                  </Suspense>
                  <DataCoverageNote score={selectedRoute?.properties?.score} />
                </div>
              </details>
            ) : null}
          </div>
        ) : (
          <RouteEmptyState />
        )}
      </div>

      <div className="route-action-stack mt-5 space-y-3">
        <div className="route-safety-note flex items-center gap-2 text-xs font-medium text-on-surface-variant">
          <ShieldCheck size={14} className="text-primary" />
          <span>
            {selectedRoute
              ? selectedRoute.properties?.score
                ? `Оценка маршрута: ${selectedRoute.properties?.safety_index ?? "--"}% по доступным данным, ${betaSafetyDisclaimer}`
                : "Оценка маршрута недоступна без проверенного графа"
              : "Постройте маршрут, чтобы увидеть оценку по доступным данным"}
          </span>
        </div>

        <LiquidGlassShell
          as="button"
          type="button"
          onClick={onStartNavigation}
          disabled={primaryActionBusy || !destination}
          variant="pill"
          tone="primary"
          interactive
          className="primary-route-button soul-gradient inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-4 text-sm font-bold tracking-[0.14em] text-on-primary shadow-[0_18px_36px_rgba(0,88,188,0.22)] transition-all hover:opacity-92 active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {primaryActionBusy ? <Loader2 size={16} className="animate-spin" /> : <Navigation2 size={16} />}
          <span>{primaryActionLabel}</span>
        </LiquidGlassShell>

        {selectedRoute ? (
          <LiquidGlassShell
            as="button"
            type="button"
            onClick={onResetRoute}
            variant="pill"
            tone="neutral"
            interactive
            className="secondary-route-button inline-flex w-full items-center justify-center gap-2 rounded-full bg-white/58 px-5 py-3 text-sm font-semibold text-on-surface-variant transition-all hover:bg-white/72 active:scale-[0.985]"
          >
            <RotateCcw size={14} />
            <span>Сбросить маршрут</span>
          </LiquidGlassShell>
        ) : null}
      </div>
    </div>
  );
}
