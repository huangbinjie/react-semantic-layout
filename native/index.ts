/**
 * @author binmax
 * @date 2026-12-04
 * @description React Native 语义化布局入口
 *
 * 灵感来自 Flutter 和 react-semantic-layout
 * 提供简单易用的布局组件,让开发者专注于业务逻辑
 */

// 核心布局组件
export { Row } from './Row';
export type { RowProps } from './Row';

export { Column } from './Column';
export type { ColumnProps } from './Column';

export { Wrap } from './Wrap';
export type { WrapProps } from './Wrap';

export { Grid } from './Grid';
export type { GridProps } from './Grid';

export { Center } from './Center';
export type { CenterProps } from './Center';

export { Expanded } from './Expanded';
export type { ExpandedProps } from './Expanded';

export { Container } from './Container';
export type {
  Constraint,
  ContainerAlignment,
  ContainerProps,
  ContainerSelfAlignment,
} from './Container';

export { Spacer } from './Spacer';
export type { SpacerProps } from './Spacer';

export { Stack } from './Stack';
export type { StackProps } from './Stack';

export { Positioned } from './Positioned';
export type { PositionedProps } from './Positioned';

// 类型定义
export type {
  Alignment,
  AxisSize,
  Direction,
  BaseLayoutProps,
  FlexLayoutProps,
  LayoutRootProps,
  WrapAlignment,
  WrapCrossAlignment,
} from './types';

export { DirectionContext } from './types';

export {
  decodeAlignItems,
  decodeJustifyContent,
  decodeAlignContent,
  decodeAxisSize,
} from './types';
