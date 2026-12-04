/**
 * @author binmax
 * @date 2026-12-04
 * @description 布局调试工具
 */
import React, { memo } from 'react';
import {
  LayoutChangeEvent,
  LayoutRectangle,
  StyleSheet,
  Text,
  View,
} from 'react-native';

type LayoutDebugComponentName = 'Container' | 'Row' | 'Column' | 'Wrap';

export interface LayoutDebugProbeLayout extends LayoutRectangle {
  id: string;
}

export interface LayoutDebugProbeProps {
  __layoutDebugProbeId?: string;
  __onLayoutDebugProbe?: (layout: LayoutDebugProbeLayout) => void;
}

interface LayoutDebugFrameProps {
  componentName: LayoutDebugComponentName;
  borderColor: string;
  fillColor: string;
}

export interface LayoutDebugOnLayoutProps {
  onLayout?: (event: LayoutChangeEvent) => void;
}

interface LayoutDebugGapGuidesProps {
  direction: 'row' | 'column';
  probeOrder: ReadonlyArray<string | null>;
  probeLayouts: Readonly<Record<string, LayoutDebugProbeLayout>>;
}

interface GapGuide {
  key: string;
  left: number;
  top: number;
  width: number;
  height: number;
  label: string;
}

const GAP_LABEL_MIN_SIZE = 18;

const PROBEABLE_COMPONENT_NAMES = new Set([
  'Center',
  'Column',
  'Container',
  'Expanded',
  'Grid',
  'Positioned',
  'Row',
  'Wrap',
  'Spacer',
  'Stack',
]);

export function isLayoutDebugProbeableElement(
  element: React.ReactElement,
): boolean {
  const elementType = element.type as {
    displayName?: string;
    name?: string;
  };
  const displayName = elementType.displayName ?? elementType.name ?? '';

  return PROBEABLE_COMPONENT_NAMES.has(displayName);
}

export function reportLayoutDebugProbe(
  event: LayoutChangeEvent,
  probeId?: string,
  onProbe?: (layout: LayoutDebugProbeLayout) => void,
) {
  if (!probeId || !onProbe) {
    return;
  }

  const { height, width, x, y } = event.nativeEvent.layout;
  onProbe({ id: probeId, x, y, width, height });
}

export function composeLayoutDebugOnLayout(
  probeId: string,
  onProbe: (layout: LayoutDebugProbeLayout) => void,
  originalOnLayout?: (event: LayoutChangeEvent) => void,
) {
  return (event: LayoutChangeEvent) => {
    originalOnLayout?.(event);
    reportLayoutDebugProbe(event, probeId, onProbe);
  };
}

export const LayoutDebugFrame = memo(function LayoutDebugFrame({
  componentName,
  borderColor,
  fillColor,
}: LayoutDebugFrameProps) {
  return (
    <View pointerEvents="none" style={styles.absoluteFill}>
      <View
        style={[
          styles.frameOverlay,
          { backgroundColor: fillColor, borderColor },
        ]}
      />
      <Text style={[styles.badgeText, { color: borderColor }]}>
        {componentName}
      </Text>
    </View>
  );
});

export const LayoutDebugGapGuides = memo(function LayoutDebugGapGuides({
  direction,
  probeOrder,
  probeLayouts,
}: LayoutDebugGapGuidesProps) {
  const guides = buildGapGuides(direction, probeOrder, probeLayouts);

  if (guides.length === 0) {
    return null;
  }

  return (
    <View pointerEvents="none" style={styles.absoluteFill}>
      {guides.map(guide => {
        const canShowLabel =
          guide.width >= GAP_LABEL_MIN_SIZE ||
          guide.height >= GAP_LABEL_MIN_SIZE;

        return (
          <View
            key={guide.key}
            style={[
              styles.gapGuide,
              {
                height: guide.height,
                left: guide.left,
                top: guide.top,
                width: guide.width,
              },
            ]}
          >
            {canShowLabel ? (
              <Text style={styles.gapLabelText}>{guide.label}</Text>
            ) : null}
          </View>
        );
      })}
    </View>
  );
});

function buildGapGuides(
  direction: 'row' | 'column',
  probeOrder: ReadonlyArray<string | null>,
  probeLayouts: Readonly<Record<string, LayoutDebugProbeLayout>>,
): GapGuide[] {
  const guides: GapGuide[] = [];

  for (let index = 0; index < probeOrder.length - 1; index += 1) {
    const currentProbeId = probeOrder[index];
    const nextProbeId = probeOrder[index + 1];

    if (!currentProbeId || !nextProbeId) {
      continue;
    }

    const currentLayout = probeLayouts[currentProbeId];
    const nextLayout = probeLayouts[nextProbeId];

    if (!currentLayout || !nextLayout) {
      continue;
    }

    if (direction === 'row') {
      const left = currentLayout.x + currentLayout.width;
      const width = nextLayout.x - left;

      if (width <= 0) {
        continue;
      }

      const overlapTop = Math.max(currentLayout.y, nextLayout.y);
      const overlapBottom = Math.min(
        currentLayout.y + currentLayout.height,
        nextLayout.y + nextLayout.height,
      );
      const hasOverlap = overlapBottom > overlapTop;

      guides.push({
        height: hasOverlap
          ? overlapBottom - overlapTop
          : Math.max(currentLayout.height, nextLayout.height),
        key: `${currentProbeId}:${nextProbeId}`,
        label: `${Math.round(width)}`,
        left,
        top: hasOverlap ? overlapTop : Math.min(currentLayout.y, nextLayout.y),
        width,
      });

      continue;
    }

    const top = currentLayout.y + currentLayout.height;
    const height = nextLayout.y - top;

    if (height <= 0) {
      continue;
    }

    const overlapLeft = Math.max(currentLayout.x, nextLayout.x);
    const overlapRight = Math.min(
      currentLayout.x + currentLayout.width,
      nextLayout.x + nextLayout.width,
    );
    const hasOverlap = overlapRight > overlapLeft;

    guides.push({
      height,
      key: `${currentProbeId}:${nextProbeId}`,
      label: `${Math.round(height)}`,
      left: hasOverlap ? overlapLeft : Math.min(currentLayout.x, nextLayout.x),
      top,
      width: hasOverlap
        ? overlapRight - overlapLeft
        : Math.max(currentLayout.width, nextLayout.width),
    });
  }

  return guides;
}

const styles = StyleSheet.create({
  absoluteFill: {
    ...StyleSheet.absoluteFill,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    left: 4,
    lineHeight: 13,
    opacity: 0.68,
    position: 'absolute',
    top: 4,
  },
  frameOverlay: {
    ...StyleSheet.absoluteFill,
    borderWidth: 2,
  },
  gapGuide: {
    alignItems: 'center',
    backgroundColor: '#FFE2B4',
    borderColor: '#FB8F00',
    borderStyle: 'dashed',
    borderWidth: 1,
    justifyContent: 'center',
    position: 'absolute',
  },
  gapLabelText: {
    color: '#F67E00',
    fontSize: 10,
    fontWeight: '700',
    lineHeight: 11,
    opacity: 0.88,
  },
});
