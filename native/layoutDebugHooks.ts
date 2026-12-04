/**
 * @author binmax
 * @date 2026-12-04
 * @description 布局调试 Hooks
 */
import React, {
  Children,
  isValidElement,
  useCallback,
  useMemo,
  useState,
} from 'react';

import {
  type LayoutDebugOnLayoutProps,
  type LayoutDebugProbeLayout,
  type LayoutDebugProbeProps,
  composeLayoutDebugOnLayout,
  isLayoutDebugProbeableElement,
} from './layoutDebug';

interface UseLayoutDebugProbesOptions {
  children: React.ReactNode;
  debug: boolean;
  gap: number;
  probeScope: 'row' | 'column';
}

export function useLayoutDebugProbes({
  children,
  debug,
  gap,
  probeScope,
}: UseLayoutDebugProbesOptions) {
  const childArray = Children.toArray(children);
  const [probeLayouts, setProbeLayouts] = useState<
    Record<string, LayoutDebugProbeLayout>
  >({});

  const updateProbeLayout = useCallback((layout: LayoutDebugProbeLayout) => {
    setProbeLayouts(currentLayouts => {
      const prevLayout = currentLayouts[layout.id];

      if (
        prevLayout &&
        prevLayout.height === layout.height &&
        prevLayout.width === layout.width &&
        prevLayout.x === layout.x &&
        prevLayout.y === layout.y
      ) {
        return currentLayouts;
      }

      return {
        ...currentLayouts,
        [layout.id]: layout,
      };
    });
  }, []);

  const probeOrder = useMemo(
    () =>
      childArray.map((child, index) => {
        if (!isValidElement(child)) {
          return null;
        }

        const childKey = child.key == null ? index : String(child.key);
        return `${probeScope}:${index}:${childKey}`;
      }),
    [childArray, probeScope],
  );

  const resolvedChildren = useMemo(
    () =>
      childArray.map((child, index) => {
        const probeId = probeOrder[index];

        if (!debug || gap <= 0 || !probeId || !isValidElement(child)) {
          return child;
        }

        if (!isLayoutDebugProbeableElement(child)) {
          return React.cloneElement(
            child as React.ReactElement<LayoutDebugOnLayoutProps>,
            {
              onLayout: composeLayoutDebugOnLayout(
                probeId,
                updateProbeLayout,
                (child.props as LayoutDebugOnLayoutProps).onLayout,
              ),
            },
          );
        }

        return React.cloneElement(
          child as React.ReactElement<LayoutDebugProbeProps>,
          {
            __layoutDebugProbeId: probeId,
            __onLayoutDebugProbe: updateProbeLayout,
          },
        );
      }),
    [childArray, debug, gap, probeOrder, updateProbeLayout],
  );

  return {
    probeLayouts,
    probeOrder,
    resolvedChildren,
  };
}
