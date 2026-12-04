/**
 * @author binmax
 * @date 2026-12-04
 * @description 布局类型定义
 */
import React from 'react';
import { StyleProp, StyleSheet, type ViewProps, ViewStyle } from 'react-native';

/**
 * 对齐方式
 */
export type Alignment = 'start' | 'end' | 'center' | 'stretch' | 'between';

/**
 * 主轴尺寸
 */
export type AxisSize = 'max' | 'min';

/**
 * 布局方向
 */
export type Direction = 'row' | 'column';

/**
 * 方向 Context - 用于子组件获取当前布局方向
 */
export const DirectionContext = React.createContext<Direction>('row');

export function resolveLayoutDirection(
  style: StyleProp<ViewStyle>,
  fallback: Direction = 'column',
): Direction {
  const direction = StyleSheet.flatten(style)?.flexDirection;
  if (direction === undefined) return fallback;
  return direction.startsWith('row') ? 'row' : 'column';
}

/**
 * 布局属性基础接口
 */
export interface BaseLayoutProps {
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}

export type LayoutRootProps = Omit<ViewProps, 'children' | 'style' | 'testID'>;

/**
 * Flex 布局属性
 */
export interface FlexLayoutProps extends BaseLayoutProps {
  mainAxisAlignment?: Alignment;
  crossAxisAlignment?: Alignment;
  mainAxisSize?: AxisSize;
  crossAxisSize?: AxisSize;
  gap?: number;
}

/**
 * Wrap 的主轴对齐方式。
 *
 * `stretch` 不适用于主轴上的 justifyContent，因此从通用 Alignment 中排除。
 */
export type WrapAlignment = Exclude<Alignment, 'stretch'>;

/**
 * Wrap 的单个 run 内交叉轴对齐方式。
 *
 * `between` 不适用于单个 run 的 alignItems，因此从通用 Alignment 中排除。
 */
export type WrapCrossAlignment = Exclude<Alignment, 'between'>;

/**
 * 解码对齐方式为 React Native alignItems 的值
 */
export function decodeAlignItems(
  alignment: Alignment,
): 'flex-start' | 'center' | 'flex-end' | 'stretch' {
  switch (alignment) {
    case 'start':
      return 'flex-start';
    case 'center':
      return 'center';
    case 'end':
      return 'flex-end';
    case 'between':
      return 'flex-start';
    default:
      return 'stretch';
  }
}

/**
 * 解码对齐方式为 React Native justifyContent 的值
 */
export function decodeJustifyContent(
  alignment: Alignment,
): 'flex-start' | 'center' | 'flex-end' | 'space-between' {
  switch (alignment) {
    case 'start':
      return 'flex-start';
    case 'center':
      return 'center';
    case 'end':
      return 'flex-end';
    case 'between':
      return 'space-between';
    default:
      return 'flex-start';
  }
}

/**
 * 解码 run 对齐方式为 React Native 的 alignContent 值。
 */
export function decodeAlignContent(
  alignment: Alignment,
): 'flex-start' | 'center' | 'flex-end' | 'stretch' | 'space-between' {
  switch (alignment) {
    case 'start':
      return 'flex-start';
    case 'center':
      return 'center';
    case 'end':
      return 'flex-end';
    case 'between':
      return 'space-between';
    default:
      return 'stretch';
  }
}

/**
 * 解码轴尺寸为 React Native 的值
 */
export function decodeAxisSize(size: AxisSize): 'auto' | number {
  if (size === 'min') {
    return 'auto';
  }
  return 1; // flex: 1 for max
}
