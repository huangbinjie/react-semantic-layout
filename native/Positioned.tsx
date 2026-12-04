/**
 * @author binmax
 * @date 2026-12-04
 * @description Positioned - 绝对定位组件
 *
 * 创建日期：2025-01-05
 * 作者：AI Assistant
 * 描述：在 Stack 中使用的绝对定位组件
 */
import React, { memo, useMemo } from 'react';
import { type StyleProp, StyleSheet, ViewStyle } from 'react-native';

import { Container } from './Container';
import { type LayoutDebugProbeProps } from './layoutDebug';
import { BaseLayoutProps } from './types';

type PositionedOffset = number | `${number}%`;

export interface PositionedProps
  extends BaseLayoutProps, LayoutDebugProbeProps {
  /**
   * 顶部距离
   */
  top?: PositionedOffset;
  /**
   * 左侧距离
   */
  left?: PositionedOffset;
  /**
   * 底部距离
   */
  bottom?: PositionedOffset;
  /**
   * 右侧距离
   */
  right?: PositionedOffset;
  /**
   * 层级
   */
  zIndex?: number;
  /**
   * 测试标识符
   */
  testID?: string;
}

/**
 * Positioned - 定位组件
 *
 * 在 Stack 中使用,用于绝对定位子组件
 * 类似于 Flutter 的 Positioned 组件
 *
 * @example
 * ```tsx
 * <Stack>
 *   <Container style={{ width: 100, height: 100, backgroundColor: 'red' }} />
 *   <Positioned top={10} left={10}>
 *     <Container style={{ width: 50, height: 50, backgroundColor: 'blue' }} />
 *   </Positioned>
 * </Stack>
 * ```
 */
export const Positioned = memo(function Positioned({
  __layoutDebugProbeId,
  __onLayoutDebugProbe,
  children,
  style,
  top,
  left,
  bottom,
  right,
  zIndex,
  testID,
}: PositionedProps) {
  const positionedStyle = useMemo<ViewStyle>(
    () => ({
      position: 'absolute',
      ...(top !== undefined && { top }),
      ...(left !== undefined && { left }),
      ...(bottom !== undefined && { bottom }),
      ...(right !== undefined && { right }),
      ...(zIndex !== undefined && { zIndex }),
    }),
    [bottom, left, right, top, zIndex],
  );

  const mergedStyles = useMemo<StyleProp<ViewStyle>>(() => {
    const nextStyles: StyleProp<ViewStyle>[] = [
      componentStyles.container,
      positionedStyle,
    ];

    if (Array.isArray(style)) {
      nextStyles.push(...style);
    } else if (style) {
      nextStyles.push(style);
    }

    return nextStyles;
  }, [positionedStyle, style]);

  return (
    <Container
      __layoutDebugProbeId={__layoutDebugProbeId}
      __onLayoutDebugProbe={__onLayoutDebugProbe}
      testID={testID}
      style={mergedStyles}
    >
      {children}
    </Container>
  );
});

Positioned.displayName = 'Positioned';

const componentStyles = StyleSheet.create({
  container: {
    // 默认无样式
  },
});
