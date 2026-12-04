/**
 * @author binmax
 * @date 2026-12-04
 * @description Container - 容器组件
 *
 * 默认只应该有一个子组件， 默认压缩自己以适应子组件大小
 */
import React, { memo, useMemo } from 'react';
import {
  DimensionValue,
  LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';

import {
  LayoutDebugFrame,
  type LayoutDebugProbeProps,
  reportLayoutDebugProbe,
} from './layoutDebug';
import {
  Alignment,
  AxisSize,
  BaseLayoutProps,
  DirectionContext,
  decodeAlignItems,
  decodeJustifyContent,
} from './types';

export type ContainerAlignment = 'start' | 'center' | 'end';
export type ContainerSelfAlignment = Exclude<Alignment, 'between'> | 'auto';

type ConstraintDimension = number | `${number}%`;

export interface Constraint {
  minWidth?: ConstraintDimension;
  maxWidth?: ConstraintDimension;
  minHeight?: ConstraintDimension;
  maxHeight?: ConstraintDimension;
}

export interface ContainerProps extends BaseLayoutProps, LayoutDebugProbeProps {
  /** 子节点在主轴和交叉轴上的对齐方式。 */
  alignment?: ContainerAlignment;
  /**
   * 容器自身在父布局交叉轴上的对齐方式，对应 React Native 的 alignSelf。
   * @default 'stretch'
   */
  selfAlignment?: ContainerSelfAlignment;
  /**
   * 宽度
   */
  width?: DimensionValue;
  /**
   * 高度
   */
  height?: DimensionValue;
  constraints?: Constraint;
  /**
   * 内边距
   */
  p?: number;
  /**
   * 顶部内边距
   */
  pt?: number;
  /**
   * 底部内边距
   */
  pb?: number;
  /**
   * 左侧内边距
   */
  pl?: number;
  /**
   * 右侧内边距
   */
  pr?: number;
  /**
   * 水平内边距 (Tailwind 风格)
   */
  px?: number;
  /**
   * 垂直内边距 (Tailwind 风格)
   */
  py?: number;
  /**
   * 外边距
   */
  m?: number;
  /**
   * 顶部外边距
   */
  mt?: number;
  /**
   * 底部外边距
   */
  mb?: number;
  /**
   * 左侧外边距
   */
  ml?: number;
  /**
   * 右侧外边距
   */
  mr?: number;
  /**
   * 水平外边距 (Tailwind 风格)
   */
  mx?: number;
  /**
   * 垂直外边距 (Tailwind 风格)
   */
  my?: number;
  /**
   * 背景色
   */
  color?: string;
  /**
   * 圆角
   */
  radius?: number;
  /** 控制内容裁切。Native 滚动由 ScrollView 提供。 */
  overflow?: 'visible' | 'hidden';
  /**
   * 边框宽度 (Tailwind 风格)
   */
  border?: true | number;
  /**
   * 边框颜色
   */
  borderColor?: string;
  /**
   * 测试标识符
   */
  testID?: string;
  /**
   * 调试模式，显示高亮边框
   * @default false
   */
  debug?: boolean;
  /**
   * 是否禁止收缩, 默认压缩自己
   * @default false
   */
  noShrink?: boolean;
  /**
   * 尺寸模式
   * @default 'min'
   */
  size?: AxisSize;
}

/**
 * Container - 容器组件
 *
 * 提供常用的布局和样式属性,类似于 Flutter 的 Container 组件
 *
 * @example
 * ```tsx
 * <Container
 *   p={16}
 *   color="#f0f0f0"
 *   radius={8}
 * >
 *   <Text>内容</Text>
 * </Container>
 * ```
 */
export const Container = memo(function Container({
  __layoutDebugProbeId,
  __onLayoutDebugProbe,
  children,
  style,
  width,
  height,
  constraints,
  p,
  pt,
  pb,
  pl,
  pr,
  px,
  py,
  m,
  mt,
  mb,
  ml,
  mr,
  mx,
  my,
  color,
  radius,
  overflow = radius === undefined ? undefined : 'hidden',
  border,
  borderColor,
  testID,
  alignment,
  selfAlignment = 'stretch',
  debug = false,
  noShrink = false,
  size = 'min',
}: ContainerProps) {
  const handleLayout = (event: LayoutChangeEvent) => {
    reportLayoutDebugProbe(event, __layoutDebugProbeId, __onLayoutDebugProbe);
  };

  const containerStyle: ViewStyle = useMemo(
    () => ({
      boxSizing: 'border-box',
      alignSelf:
        selfAlignment === 'auto' ? 'auto' : decodeAlignItems(selfAlignment),
      ...(alignment !== undefined && {
        alignItems: decodeAlignItems(alignment),
        justifyContent: decodeJustifyContent(alignment),
      }),
      ...(size === 'max' && { flexGrow: 1 }),
      ...(width !== undefined && { width, flexShrink: 0 }),
      ...(height !== undefined && { height, flexShrink: 0 }),
      ...constraints,
      ...(p !== undefined && { padding: p }),
      ...(pt !== undefined && { paddingTop: pt }),
      ...(pb !== undefined && { paddingBottom: pb }),
      ...(pl !== undefined && { paddingLeft: pl }),
      ...(pr !== undefined && { paddingRight: pr }),
      ...(px !== undefined && { paddingHorizontal: px }),
      ...(py !== undefined && { paddingVertical: py }),
      ...(m !== undefined && { margin: m }),
      ...(mt !== undefined && { marginTop: mt }),
      ...(mb !== undefined && { marginBottom: mb }),
      ...(ml !== undefined && { marginLeft: ml }),
      ...(mr !== undefined && { marginRight: mr }),
      ...(mx !== undefined && { marginHorizontal: mx }),
      ...(my !== undefined && { marginVertical: my }),
      ...(color !== undefined && { backgroundColor: color }),
      ...(radius !== undefined && { borderRadius: radius }),
      ...(overflow !== undefined && { overflow }),
      ...(border && { borderWidth: typeof border === 'number' ? border : 1 }),
      ...(borderColor !== undefined && { borderColor }),
      ...(debug && { position: 'relative' }),
      ...(noShrink && { flexShrink: 0 }),
    }),
    [
      alignment,
      border,
      borderColor,
      color,
      constraints,
      debug,
      height,
      m,
      mb,
      ml,
      mr,
      mt,
      mx,
      my,
      noShrink,
      overflow,
      p,
      pb,
      pl,
      pr,
      pt,
      px,
      py,
      radius,
      selfAlignment,
      size,
      width,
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

  const direction = StyleSheet.flatten(style)?.flexDirection?.startsWith('row')
    ? 'row'
    : 'column';

  return (
    <DirectionContext.Provider value={direction}>
      <View onLayout={handleLayout} testID={testID} style={mergedStyles}>
        {children}
        {debug && (
          <LayoutDebugFrame
            borderColor="#0000FF"
            componentName="Container"
            fillColor="rgba(0, 0, 255, 0.05)"
          />
        )}
      </View>
    </DirectionContext.Provider>
  );
});

Container.displayName = 'Container';

const componentStyles = StyleSheet.create({
  container: {
    // 默认无样式
    flexShrink: 1,
  },
});
