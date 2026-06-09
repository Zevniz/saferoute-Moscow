# Route Snapping UX Explanation

## Overview

This document describes the UX implementation for explaining route start/finish point snapping to users.

## Problem

Valhalla routing engine snaps user-selected start/finish points to the nearest available pedestrian graph nodes. In some locations, the nearest node can be 100+ meters away from the selected point, creating a visual "hook" that confuses users.

This is NOT a bug - it's correct routing behavior when the pedestrian graph has gaps.

## Solution

Added visual and textual explanations to help users understand why the route doesn't end exactly at their selected point.

## Implementation

### 1. New Utility File: `src/lib/snapping-utils.js`

Functions:
- `getSnappingWarningLevel(distanceMeters)` - Returns 'none', 'soft', or 'warning' based on distance thresholds (≤30m, 31-80m, >80m)
- `formatSnappingMessage(distanceMeters, endpoint)` - Full message for route cards
- `formatSnappingMessageShort(distanceMeters, endpoint)` - Short message for compact UI
- `getSnappedMarkerTooltip(endpoint, distanceMeters)` - Tooltip for snapped markers
- `getRawMarkerTooltip(endpoint)` - Tooltip for user-selected markers
- `analyzeRouteSnapping(debug)` - Analyzes debug data and returns snapping status

### 2. Map Visualization (`src/App.jsx`)

Added after destination marker (line ~1451):

**For Start Point:**
- Dashed blue line from raw start to snapped start (when distance > 30m)
- Small blue marker at snapped start point with tooltip
- Tooltip: "Маршрут начинается здесь. Выбранная точка находится примерно в X м."

**For Finish Point:**
- Dashed red line from snapped finish to raw finish (when distance > 30m)
- Small red marker at snapped finish point with tooltip
- Tooltip: "Маршрут заканчивается здесь. Выбранная точка находится примерно в X м."

**Visual Style:**
- Dashed lines use `line-dasharray: [2, 2]`
- 60% opacity to indicate "not a real route"
- 16px circular markers with white border and shadow
- Color-coded: blue for start (#0058bc), red for finish (#ba1a1a)

### 3. Route Card Warning (`src/components/AppPanels.jsx`)

Added snapping warning in RouteCard component after route-card-footer:

**Warning Levels:**
- ≤30m: No warning shown
- 31-80m: Soft hint with light blue background (#f0f9ff)
- >80m: Prominent warning with amber background (#fff4e6)

**Message Format:**
"Маршрут заканчивается примерно в X м от выбранной точки: рядом нет доступного пешеходного пути в данных карты."

### 4. Score Explanation (`src/components/RouteInsight.jsx`)

No changes needed - already uses real `score.reasons` data via `getRouteInsight()` function.

Fallback message when reasons are empty:
"Маршрут рассчитан по реальному графу; дополнительных факторов для краткого объяснения API не вернул."

## Backend Support

Uses existing `debug` field in `RouteProperties` schema (`app/schemas/routing.py`):

```python
debug: Optional[Dict[str, Any]] = None
```

Expected debug fields:
- `rawStart`: {lat, lon}
- `rawFinish`: {lat, lon}
- `snappedStart`: {lat, lon}
- `snappedFinish`: {lat, lon}
- `distanceFromRawStartToSnappedStartMeters`: float
- `distanceFromRawFinishToSnappedFinishMeters`: float

## Safety Considerations

**What we DON'T say:**
- ❌ "Пройдите пешком по прямой" - unsafe, may have obstacles
- ❌ "Продолжите маршрут" - implies it's part of the route
- ❌ "Последний участок" - misleading

**What we DO say:**
- ✅ "Участок вне данных маршрутизации"
- ✅ "Рядом нет доступного пешеходного пути в данных карты"
- ✅ "До выбранной точки около X м"

## Testing

All checks passed:
- ✅ `npm run lint` - No linting errors
- ✅ `npm run typecheck:backend` - No type errors
- ✅ UI gracefully handles missing `debug` field
- ✅ Thresholds work correctly (30m, 80m)
- ✅ Markers and lines only show when snapping > 30m

## Future Improvements

1. Add snapping distance to route summary
2. Show snapping info in navigation mode
3. Add user preference to hide/show snapping visualization
4. Improve OSM pedestrian graph coverage to reduce snapping distances
