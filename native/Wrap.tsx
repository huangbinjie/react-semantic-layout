/**
 * @author binmax
 * @date 2026-11-13
 * @description Wrap - 支持多 run 的流式布局组件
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
  type LayoutDebugProbeProps,
  reportLayoutDebugProbe,
} from './layoutDebug';
import {
  Direction,
  DirectionContext,
  LayoutRootProps,
  WrapAlignment,
  WrapCrossAlignment,
  decodeAlignContent,
  decodeAlignItems,
  decodeJustifyContent,
  resolveLayoutDirection,
} from './types';

export interface WrapProps extends LayoutDebugProbeProps {
  /**
   * 主轴方向；默认沿水平方向流动，放不下时向下创建新的 run。
   */
  direction?: Direction;
  /**
   * 每个 run 内 children 沿主轴的排列方式。
   *
   * 这里的 run 是 Wrap 根据可用空间自动生成的排版单元，不是一个实际的
   * React 子节点：direction="row" 时 run 是一行，direction="column" 时 run 是一列。
   */
  alignment?: WrapAlignment;
  /**
   * 多个 run 沿交叉轴的排列方式。
   *
   * 也就是多行（横向 Wrap）或多列（纵向 Wrap）之间的整体排列方式。
   */
  runAlignment?: WrapAlignment | 'stretch';
  /**
   * 单个 run 内 children 沿交叉轴的对齐方式。
   *
   * 例如横向 Wrap 中，它控制同一行内 children 的垂直对齐。
   */
  crossAxisAlignment?: WrapCrossAlignment;
  /**
   * 同一 run 内相邻 children 的间距。
   *
   * 例如横向 Wrap 中是同一行内的水平间距。
   */
  spacing?: number;
  /**
   * 相邻 run 之间的间距。
   *
   * 例如横向 Wrap 中是行与行之间的垂直间距。
   */
  runSpacing?: number;
  /**
   * 自定义样式。布局组件保留该属性用于布局覆盖，业务样式请使用 Container。
   */
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
  /**
   * 测试标识符。
   */
  testID?: string;
  /**
   * 调试模式，显示 Wrap 边框。
   */
  debug?: boolean;
  /**
   * 透传给根节点 View 的原生属性。
   */
  rootProps?: LayoutRootProps;
}

/**
 * Wrap - 支持多 run 的流式布局组件
 *
 * 语义对齐 Flutter Wrap：
 * - run：Wrap 自动生成的一行（横向）或一列（纵向），不是实际的 React 子节点
 * - alignment：每个 run 内 children 沿主轴的排列
 * - runAlignment：多个 run（多行或多列）沿交叉轴的排列
 * - crossAxisAlignment：run 内 children 的交叉轴对齐
 *
 * 组件直接使用 React Native 的 flexWrap，不负责固定列宽、跨列或滚动网格。
 */
export const Wrap = memo(function Wrap({
  __layoutDebugProbeId,
  __onLayoutDebugProbe,
  children,
  style,
  direction = 'row',
  alignment = 'start',
  runAlignment = 'start',
  crossAxisAlignment = 'start',
  spacing = 0,
  runSpacing = 0,
  testID,
  debug = false,
  rootProps,
}: WrapProps) {
  const isHorizontal = direction === 'row';

  const handleLayout = (event: LayoutChangeEvent) => {
    rootProps?.onLayout?.(event);
    reportLayoutDebugProbe(event, __layoutDebugProbeId, __onLayoutDebugProbe);
  };

  const containerStyle = useMemo<ViewStyle>(
    () => ({
      flexDirection: direction,
      flexWrap: 'wrap',
      alignItems: decodeAlignItems(crossAxisAlignment),
      alignContent: decodeAlignContent(runAlignment),
      justifyContent: decodeJustifyContent(alignment),
      // Horizontal Wrap needs a finite width to create horizontal runs;
      // vertical Wrap follows the same rule with height.
      ...(isHorizontal ? { width: '100%' } : { height: '100%' }),
      ...(spacing > 0 &&
        (isHorizontal ? { columnGap: spacing } : { rowGap: spacing })),
      ...(runSpacing > 0 &&
        (isHorizontal ? { rowGap: runSpacing } : { columnGap: runSpacing })),
      ...(debug && { position: 'relative' }),
    }),
    [
      alignment,
      crossAxisAlignment,
      debug,
      direction,
      isHorizontal,
      runAlignment,
      runSpacing,
      spacing,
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
    <DirectionContext.Provider value={resolveLayoutDirection(style, direction)}>
      <View
        {...rootProps}
        onLayout={handleLayout}
        testID={testID}
        style={mergedStyles}
      >
        {children}
        {debug && (
          <LayoutDebugFrame
            borderColor="#FF8800"
            componentName="Wrap"
            fillColor="rgba(255, 136, 0, 0.05)"
          />
        )}
      </View>
    </DirectionContext.Provider>
  );
});

Wrap.displayName = 'Wrap';

const componentStyles = StyleSheet.create({
  container: {
    flexShrink: 1,
  },
});
