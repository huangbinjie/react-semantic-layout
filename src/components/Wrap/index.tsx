import React from 'react'
import { style as jss } from 'typestyle'
import classnames from 'classnames'
import { resolveLayoutDirection } from '../../layoutDirection'
import { Alignment, Direction, DirectionContext, decodeAlignment, decodeAxisSize } from '../../style'

export type WrapAlignment = Exclude<Alignment, 'stretch' | 'normal'>
export type WrapCrossAlignment = Exclude<Alignment, 'between' | 'normal'>

export type WrapProps = React.HTMLAttributes<HTMLDivElement> & {
  /** 主轴方向。默认水平排列，空间不足时换行。 */
  direction?: Direction
  /** 同一行或列内，沿主轴排列子项。 */
  alignment?: WrapAlignment
  /** 沿交叉轴排列各行或各列。 */
  runAlignment?: WrapAlignment | 'stretch'
  /** 同一行或列内的子项间距，数字单位为 px。 */
  spacing?: number | string
  /** 行与行或列与列之间的间距，数字单位为 px。 */
  runSpacing?: number | string
  /** 同一行或列内，沿交叉轴对齐子项。 */
  crossAxisAlignment?: WrapCrossAlignment
  /** 主轴尺寸 */
  mainAxisSize?: 'min' | 'max'
  /** 交叉轴尺寸 */
  crossAxisSize?: 'min' | 'max'
  testID?: string
  debug?: boolean
  rootProps?: Omit<React.HTMLAttributes<HTMLDivElement>, 'children' | 'className' | 'style'>
}

/**
 * Wrap 组件，提供灵活的换行布局
 * 使用 flexbox + flex-wrap 实现自适应的换行布局
 */
export default function Wrap({
  className = '',
  direction = 'row',
  alignment = 'start',
  runAlignment = 'start',
  spacing = 0,
  runSpacing = 0,
  crossAxisAlignment = 'start',
  mainAxisSize = 'max',
  crossAxisSize = 'min',
  testID,
  debug = false,
  rootProps,
  children,
  ...restProps
}: WrapProps) {
  const isHorizontal = direction === 'row'
  const itemGap = typeof spacing === 'number' ? `${spacing}px` : spacing
  const lineGap = typeof runSpacing === 'number' ? `${runSpacing}px` : runSpacing
  const mainSize = decodeAxisSize(mainAxisSize)
  const crossSize = decodeAxisSize(crossAxisSize)

  const classname = jss({
    display: 'flex',
    flexDirection: direction,
    flexShrink: 1,
    flexWrap: 'wrap',
    width: isHorizontal ? mainSize : crossSize,
    height: isHorizontal ? crossSize : mainSize,
    justifyContent: decodeAlignment(alignment),
    alignContent: decodeAlignment(runAlignment),
    alignItems: decodeAlignment(crossAxisAlignment),
    columnGap: isHorizontal ? itemGap : lineGap,
    rowGap: isHorizontal ? lineGap : itemGap,
    ...(debug && { outline: '1px dashed #ff8800' }),
  })

  return (
    <DirectionContext.Provider value={resolveLayoutDirection(restProps.style, direction)}>
      <div
        debug-label="Wrap"
        className={classnames(classname, className)}
        {...rootProps}
        {...(testID !== undefined && { 'data-testid': testID })}
        {...restProps}
      >
        {children}
      </div>
    </DirectionContext.Provider>
  )
}
