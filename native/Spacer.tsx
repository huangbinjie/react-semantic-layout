/**
 * @author binmax
 * @date 2026-12-04
 * @description Spacer — fixed or flexible space along the current axis
 */
import React, { memo, useContext, useMemo } from 'react';
import { LayoutChangeEvent, StyleSheet, View, ViewStyle } from 'react-native';

import {
  type LayoutDebugProbeProps,
  reportLayoutDebugProbe,
} from './layoutDebug';
import { DirectionContext } from './types';

export interface SpacerProps extends LayoutDebugProbeProps {
  /**
   * 间距大小（如果不指定，则占满剩余空间）
   */
  size?: number;
  /**
   * 测试标识符
   */
  testID?: string;
}

/**
 * @author binmax
 * @description Spacer - 间距组件
 *
 * 用于在布局中创建固定大小的空白间距，或占满剩余空间
 * 自动从父组件 Row/Column 获取方向信息
 *
 * @example
 * ```tsx
 * // 固定大小间距
 * <Column>
 *   <Text>Item 1</Text>
 *   <Spacer size={20} />
 *   <Text>Item 2</Text>
 * </Column>
 *
 * // 占满剩余空间
 * <Column>
 *   <Text>Item 1</Text>
 *   <Spacer />
 *   <Text>Item 2</Text>
 * </Column>
 *
 * // 或手动指定方向
 * <Row>
 *   <Text>Item 1</Text>
 *   <Spacer size={20} />
 *   <Text>Item 2</Text>
 * </Row>
 * ```
 */
export const Spacer = memo(function Spacer({
  __layoutDebugProbeId,
  __onLayoutDebugProbe,
  size,
  testID,
}: SpacerProps) {
  // 从 Context 获取方向,如果没有指定 direction prop
  const contextDirection = useContext(DirectionContext);
  const direction = contextDirection === 'row' ? 'horizontal' : 'vertical';

  // 如果指定了 size，使用固定大小；否则占满剩余空间（flex: 1）
  const spacerStyle = useMemo<ViewStyle>(() => {
    if (size !== undefined) {
      return direction === 'horizontal' ? { width: size } : { height: size };
    }

    return { flex: 1 };
  }, [direction, size]);

  const mergedStyles = useMemo(
    () => [componentStyles.container, spacerStyle],
    [spacerStyle],
  );

  const handleLayout = (event: LayoutChangeEvent) => {
    reportLayoutDebugProbe(event, __layoutDebugProbeId, __onLayoutDebugProbe);
  };

  return <View onLayout={handleLayout} testID={testID} style={mergedStyles} />;
});

Spacer.displayName = 'Spacer';

const componentStyles = StyleSheet.create({
  container: {
    // 尺寸由 props 决定
  },
});
