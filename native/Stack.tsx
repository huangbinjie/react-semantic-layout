/**
 * @author binmax
 * @date 2026-12-04
 * @description Stack - 堆叠布局组件，根据子组件类型自动调整尺寸
 */
import React, { Children, isValidElement, memo, useMemo } from 'react';
import { type StyleProp, StyleSheet, ViewStyle } from 'react-native';

import { Container } from './Container';
import { type LayoutDebugProbeProps } from './layoutDebug';
import { BaseLayoutProps } from './types';

// Positioned 组件的类型标识
const POSITIONED_DISPLAY_NAME = 'Positioned';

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
 * - 如果有非 Positioned 子组件（混合情况），Stack 会根据这些子组件自适应大小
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

  // 检测子组件中是否全是 Positioned 组件
  const allPositioned = useMemo(() => {
    if (fit !== undefined) {
      // 如果明确指定了 fit，不需要检测
      return fit === 'stack';
    }

    // 自动检测：遍历所有子组件
    const childrenArray = Children.toArray(children);
    if (childrenArray.length === 0) {
      return false; // 没有子组件，自适应大小
    }

    // 检查是否所有子组件都是 Positioned
    return childrenArray.every(child => {
      if (isValidElement(child)) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const displayName = (child.type as any)?.displayName;
        return displayName === POSITIONED_DISPLAY_NAME;
      }
      return false;
    });
  }, [children, fit]);

  // 根据是否全是 Positioned 决定 Stack 的尺寸
  const stackStyle = useMemo<ViewStyle>(
    () =>
      allPositioned
        ? { flex: 1 } // 全是 Positioned：占满父容器
        : {},
    [allPositioned],
  );

  const mergedStyles = useMemo<StyleProp<ViewStyle>>(() => {
    const nextStyles: StyleProp<ViewStyle>[] = [
      componentStyles.container,
      stackStyle,
    ];

    if (Array.isArray(style)) {
      nextStyles.push(...style);
    } else if (style) {
      nextStyles.push(style);
    }

    return nextStyles;
  }, [stackStyle, style]);

  return (
    <Container
      __layoutDebugProbeId={__layoutDebugProbeId}
      __onLayoutDebugProbe={__onLayoutDebugProbe}
      size="min"
      testID={testID}
      style={mergedStyles}
    >
      {children}
    </Container>
  );
});

Stack.displayName = 'Stack';

const componentStyles = StyleSheet.create({
  container: {
    position: 'relative',
  },
});
