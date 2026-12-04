/**
 * @author binmax
 * @date 2026-12-04
 * @description Column — vertical layout
 */
import React, { memo, useMemo } from 'react';
import {
  LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';

import {
  LayoutDebugFrame,
  LayoutDebugGapGuides,
  type LayoutDebugProbeProps,
  reportLayoutDebugProbe,
} from './layoutDebug';
import { useLayoutDebugProbes } from './layoutDebugHooks';
import {
  DirectionContext,
  FlexLayoutProps,
  LayoutRootProps,
  decodeAlignItems,
  decodeJustifyContent,
  resolveLayoutDirection,
} from './types';

export interface ColumnProps extends FlexLayoutProps, LayoutDebugProbeProps {
  /**
   * 测试标识符
   */
  testID?: string;
  /**
   * 调试模式，显示高亮边框
   */
  debug?: boolean;
  /**
   * 透传给根节点 View 的原生属性
   */
  rootProps?: LayoutRootProps;
}

/**
 * @author binmax
 * @description Column - 垂直布局组件
 *
 * 子组件沿垂直方向排列,类似于 Flutter 的 Column 组件
 *
 * @example
 * ```tsx
 * <Column mainAxisAlignment="center" gap={10}>
 *   <Text>Item 1</Text>
 *   <Text>Item 2</Text>
 * </Column>
 * ```
 */
export const Column = memo(function Column({
  __layoutDebugProbeId,
  __onLayoutDebugProbe,
  children,
  style,
  mainAxisAlignment = 'start',
  // TODO: 默认此属性应该改变内容的对齐方式，但是 RN alignItems 不设置为 stretch width 100% 不生效
  crossAxisAlignment = 'stretch',
  mainAxisSize = 'min',
  crossAxisSize = 'max',
  gap = 0,
  testID,
  debug = false,
  rootProps,
}: ColumnProps) {
  const { probeLayouts, probeOrder, resolvedChildren } = useLayoutDebugProbes({
    children,
    debug,
    gap,
    probeScope: 'column',
  });

  const handleLayout = (event: LayoutChangeEvent) => {
    rootProps?.onLayout?.(event);
    reportLayoutDebugProbe(event, __layoutDebugProbeId, __onLayoutDebugProbe);
  };

  const containerStyle = useMemo<ViewStyle>(
    () => ({
      flexDirection: 'column',
      alignItems: decodeAlignItems(crossAxisAlignment),
      justifyContent: decodeJustifyContent(mainAxisAlignment),
      width: crossAxisSize === 'max' ? '100%' : 'auto',
      height: mainAxisSize === 'max' ? '100%' : 'auto',
      ...(gap > 0 && { gap }),
      ...(debug && { position: 'relative' }),
    }),
    [
      crossAxisAlignment,
      crossAxisSize,
      debug,
      gap,
      mainAxisAlignment,
      mainAxisSize,
    ],
  );

  const mergedStyles = useMemo<StyleProp<ViewStyle>>(() => {
    const nextStyles: StyleProp<ViewStyle>[] = [
      componentStyles.container,
      containerStyle,
    ];

    if (Array.isArray(style)) {
      nextStyles.push(...style);
    } else if (style) {
      nextStyles.push(style);
    }

    return nextStyles;
  }, [containerStyle, style]);

  return (
    <DirectionContext.Provider value={resolveLayoutDirection(style)}>
      <View
        {...rootProps}
        onLayout={handleLayout}
        testID={testID}
        style={mergedStyles}
      >
        {resolvedChildren}
        {debug && (
          <>
            <LayoutDebugFrame
              borderColor="#FF00FF"
              componentName="Column"
              fillColor="rgba(255, 0, 255, 0.05)"
            />
            {gap > 0 ? (
              <LayoutDebugGapGuides
                direction="column"
                probeLayouts={probeLayouts}
                probeOrder={probeOrder}
              />
            ) : null}
          </>
        )}
      </View>
    </DirectionContext.Provider>
  );
});

Column.displayName = 'Column';

const componentStyles = StyleSheet.create({
  container: {
    flexShrink: 1,
  },
});
