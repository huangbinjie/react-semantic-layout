/**
 * @author binmax
 * @date 2026-12-04
 * @description Center — centers its children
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

export interface CenterProps extends BaseLayoutProps, LayoutDebugProbeProps {
  /**
   * 测试标识符
   */
  testID?: string;
}

/**
 * @author binmax
 * @description Center - 居中布局组件
 *
 * 将子组件在水平和垂直方向上都居中显示
 *
 * @example
 * ```tsx
 * <Center>
 *   <Text>居中显示的文本</Text>
 * </Center>
 * ```
 */
export const Center = memo(function Center({
  __layoutDebugProbeId,
  __onLayoutDebugProbe,
  children,
  style,
  testID,
}: CenterProps) {
  const handleLayout = (event: LayoutChangeEvent) => {
    reportLayoutDebugProbe(event, __layoutDebugProbeId, __onLayoutDebugProbe);
  };

  const mergedStyles = useMemo<StyleProp<ViewStyle>>(() => {
    const nextStyles: StyleProp<ViewStyle>[] = [componentStyles.container];

    if (Array.isArray(style)) {
      nextStyles.push(...style);
    } else if (style) {
      nextStyles.push(style);
    }

    return nextStyles;
  }, [style]);

  return (
    <View onLayout={handleLayout} testID={testID} style={mergedStyles}>
      <DirectionContext.Provider value={resolveLayoutDirection(style)}>
        {children}
      </DirectionContext.Provider>
    </View>
  );
});

Center.displayName = 'Center';

const componentStyles = StyleSheet.create({
  container: {
    flex: 1,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
