/**
 * @author binmax
 * @date 2026-12-04
 * @description Row — horizontal layout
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

export interface RowProps extends FlexLayoutProps, LayoutDebugProbeProps {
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
 * @description Row - 水平布局组件
 *
 * 子组件沿水平方向排列，类似于 Flutter 的 Row 组件
 *
 * @example
 * ```tsx
 * <Row mainAxisAlignment="center" gap={10}>
 *   <Text>Item 1</Text>
   <Text>Item 2</Text>
 </Row>
 ```
 */
export const Row = memo(function Row({
  __layoutDebugProbeId,
  __onLayoutDebugProbe,
  children,
  style,
  mainAxisAlignment = 'start',
  crossAxisAlignment = 'center',
  mainAxisSize = 'max',
  crossAxisSize = 'min',
  gap = 0,
  testID,
  debug = false,
  rootProps,
}: RowProps) {
  const { probeLayouts, probeOrder, resolvedChildren } = useLayoutDebugProbes({
    children,
    debug,
    gap,
    probeScope: 'row',
  });

  const handleLayout = (event: LayoutChangeEvent) => {
    rootProps?.onLayout?.(event);
    reportLayoutDebugProbe(event, __layoutDebugProbeId, __onLayoutDebugProbe);
  };

  const containerStyle = useMemo<ViewStyle>(
    () => ({
      flexDirection: 'row',
      alignItems: decodeAlignItems(crossAxisAlignment),
      justifyContent: decodeJustifyContent(mainAxisAlignment),
      ...(mainAxisSize === 'max' ? { width: '100%' } : { alignSelf: 'center' }),
      // width: mainAxisSize === 'max' ? '100%' : 'auto',
      height: crossAxisSize === 'max' ? '100%' : 'auto',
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
    <DirectionContext.Provider value={resolveLayoutDirection(style, 'row')}>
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
              borderColor="#00FF00"
              componentName="Row"
              fillColor="rgba(0, 255, 0, 0.05)"
            />
            {gap > 0 ? (
              <LayoutDebugGapGuides
                direction="row"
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

Row.displayName = 'Row';

const componentStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexShrink: 1,
  },
});
