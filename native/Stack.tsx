/**
 * @author binmax
 * @date 2026-12-04
 * @description Stack - 堆叠布局组件，根据子组件类型自动调整尺寸
 */
import React, {
  Children,
  isValidElement,
  memo,
  useMemo,
  useState,
} from 'react';
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native';

import { Container } from './Container';
import { type LayoutDebugProbeProps } from './layoutDebug';
import { BaseLayoutProps, DirectionContext } from './types';

export interface StackProps extends BaseLayoutProps, LayoutDebugProbeProps {
  /**
   * 测试标识符
   */
  testID?: string;
  /**
   * 是否强制占满父容器（默认自动检测）
   * - 'stack': 强制占满父容器
   * - 'passthrough': 强制自适应大小
   * - 不指定: 自动检测（只有全是 Positioned 时才占满父容器）
   */
  fit?: 'stack' | 'passthrough';
}

/**
 * Stack - 堆叠布局组件
 *
 * 子组件会堆叠在一起,后添加的组件会覆盖在前面的组件之上
 *
 * 智能尺寸模式：
 * - 如果所有子组件都是 Positioned，Stack 会占满父容器（flex: 1）
 * - 如果有非 Positioned 子组件，Stack 根据它们的最大宽度和最大高度自适应
 * - 可以通过 fit 属性强制指定行为
 *
 * @example
 * ```tsx
 * // 自动模式：全是 Positioned，占满父容器
 * <Stack>
 *   <Positioned top={10} left={10}>
 *     <Container style={{ width: 50, height: 50, backgroundColor: 'blue' }} />
 *   </Positioned>
 *   <Positioned bottom={10} right={10}>
 *     <Container style={{ width: 30, height: 30, backgroundColor: 'green' }} />
 *   </Positioned>
 * </Stack>
 *
 * // 自动模式：Positioned + Container 混合，自适应大小
 * <Stack>
 *   <Container style={{ width: 100, height: 100, backgroundColor: 'red' }} />
 *   <Positioned top={10} left={10}>
 *     <Container style={{ width: 50, height: 50, backgroundColor: 'blue' }} />
 *   </Positioned>
 * </Stack>
 *
 * // 自动模式：全是 Container，自适应大小
 * <Stack>
 *   <Container style={{ width: 100, height: 100, backgroundColor: 'red' }} />
 *   <Container style={{ width: 50, height: 50, backgroundColor: 'blue' }} />
 * </Stack>
 *
 * // 强制模式：占满父容器
 * <Stack fit="stack">
 *   <Positioned top={10} left={10}>
 *     <Container style={{ width: 50, height: 50, backgroundColor: 'blue' }} />
 *   </Positioned>
 * </Stack>
 *
 * // 强制模式：自适应大小
 * <Stack fit="passthrough">
 *   <Container style={{ width: 100, height: 100, backgroundColor: 'red' }} />
 * </Stack>
 * ```
 */
export const Stack = memo(function Stack(props: StackProps) {
  const {
    __layoutDebugProbeId,
    __onLayoutDebugProbe,
    children,
    style,
    testID,
    fit,
  } = props;

  const layers = useMemo(
    () =>
      Children.toArray(children).map((child, index) => ({
        child,
        key: isValidElement(child) ? String(child.key) : String(index),
        positioned:
          isValidElement(child) &&
          (child.type as { displayName?: string }).displayName === 'Positioned',
      })),
    [children],
  );
  const fillsParent =
    fit === 'stack' ||
    (fit === undefined &&
      layers.length > 0 &&
      layers.every((layer) => layer.positioned));
  const direction = StyleSheet.flatten(style)?.flexDirection;
  const horizontal = direction === 'row' || direction === 'row-reverse';
  const mainAxis = horizontal ? 'width' : 'height';
  const trailingMargin = {
    row: 'marginEnd',
    'row-reverse': 'marginStart',
    column: 'marginBottom',
    'column-reverse': 'marginTop',
  } as const;

  const [sizes, setSizes] = useState<
    ReadonlyMap<string, { width: number; height: number }>
  >(() => new Map());
  const [previousLayers, setPreviousLayers] = useState(layers);
  if (previousLayers !== layers) {
    setPreviousLayers(layers);
    const retainedSizes = new Map(sizes);
    for (const { key } of previousLayers) {
      if (!layers.some((layer) => layer.key === key && !layer.positioned)) {
        retainedSizes.delete(key);
      }
    }
    setSizes(retainedSizes);
  }

  function measureLayer(key: string, event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout;
    setSizes((current) => {
      const previous = current.get(key);
      if (previous?.width === width && previous.height === height) {
        return current;
      }
      return new Map(current).set(key, { width, height });
    });
  }

  const maxMainSize = Math.max(
    0,
    ...layers.map(({ key, positioned }) =>
      positioned ? 0 : (sizes.get(key)?.[mainAxis] ?? 0),
    ),
  );

  return (
    <Container
      __layoutDebugProbeId={__layoutDebugProbeId}
      __onLayoutDebugProbe={__onLayoutDebugProbe}
      size="min"
      testID={testID}
      style={[
        componentStyles.container,
        fillsParent ? componentStyles.fill : componentStyles.shrink,
        style,
      ]}
    >
      {layers.map(({ child, key, positioned }) => {
        if (positioned) {
          return child;
        }
        return (
          <View
            key={key}
            onLayout={(event) => measureLayer(key, event)}
            pointerEvents="box-none"
            style={[
              componentStyles.layer,
              {
                [trailingMargin[direction ?? 'column']]: -(
                  sizes.get(key)?.[mainAxis] ?? 0
                ),
              },
            ]}
          >
            <DirectionContext.Provider value="column">{child}</DirectionContext.Provider>
          </View>
        );
      })}
      {maxMainSize > 0 && (
        // Keep layers in Yoga's flow for intrinsic measurement and hit testing.
        // Their margins cancel each layer's main-axis size. The spacer restores the largest size.
        <View pointerEvents="none" style={{ [mainAxis]: maxMainSize }} />
      )}
    </Container>
  );
});

Stack.displayName = 'Stack';

const componentStyles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  fill: {
    flex: 1,
  },
  shrink: {
    alignSelf: 'flex-start',
  },
  layer: {
    alignSelf: 'flex-start',
    flexShrink: 0,
  },
});
