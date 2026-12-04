/**
 * @author binmax
 * @date 2026-12-04
 * @description Expanded - 填充剩余空间组件
 */
import React, { memo, useMemo } from 'react';
import {
  LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';

import {
  type LayoutDebugProbeProps,
  reportLayoutDebugProbe,
} from './layoutDebug';
import { BaseLayoutProps, DirectionContext, resolveLayoutDirection } from './types';

export interface ExpandedProps extends BaseLayoutProps, LayoutDebugProbeProps {
  /**
   * 扩展因子,默认为 1
   * 值越大,占据的剩余空间越多
   */
  flex?: number;
  /**
   * 测试标识符
   */
  testID?: string;
}

/**
 * Expanded - 扩展组件
 *
 * 在 Row 或 Column 中,Expanded 会占据主轴方向上所有可用的剩余空间
 * 类似于 Flutter 的 Expanded 组件
 *
 * @example
 * ```tsx
 * <Row>
 *   <Text>固定宽度</Text>
 *   <Expanded flex={1}>
 *     <Text>占据剩余空间</Text>
 *   </Expanded>
 * </Row>
 * ```
 */
export const Expanded = memo(function Expanded({
  __layoutDebugProbeId,
  __onLayoutDebugProbe,
  children,
  style,
  flex = 1,
  testID,
}: ExpandedProps) {
  const handleLayout = (event: LayoutChangeEvent) => {
    reportLayoutDebugProbe(event, __layoutDebugProbeId, __onLayoutDebugProbe);
  };

  const containerStyle = useMemo<ViewStyle>(
    () => ({
      flex,
      flexGrow: flex,
    }),
    [flex],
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
    <View onLayout={handleLayout} testID={testID} style={mergedStyles}>
      <DirectionContext.Provider value={resolveLayoutDirection(style)}>
        {children}
      </DirectionContext.Provider>
    </View>
  );
});

Expanded.displayName = 'Expanded';

const componentStyles = StyleSheet.create({
  container: {
    // flex: 1 会在 containerStyle 中设置
  },
});
