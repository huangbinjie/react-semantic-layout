import React from 'react'
import { style as jss } from 'typestyle'
import classnames from 'classnames'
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
  /** @deprecated 使用 alignment。 */
  mainAxisAlignment?: Alignment
  /** 同一行或列内，沿交叉轴对齐子项。旧版调用使用此属性对齐各行。 */
  crossAxisAlignment?: WrapCrossAlignment | 'between' | 'normal'
  /** 主轴尺寸 */
  mainAxisSize?: 'min' | 'max'
  /** 交叉轴尺寸 */
  crossAxisSize?: 'min' | 'max'
  /** @deprecated 使用 spacing。 */
  mainAxisGap?: number | string
  /** @deprecated 使用 runSpacing。 */
  crossAxisGap?: number | string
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
  direction,
  alignment,
  runAlignment,
  spacing,
  runSpacing,
  mainAxisAlignment = 'start',
  crossAxisAlignment = 'start',
  mainAxisSize = 'max',
  crossAxisSize = 'min',
  mainAxisGap = 0,
  crossAxisGap = 0,
  testID,
  debug = false,
  rootProps,
  children,
  ...restProps
}: WrapProps) {
  // The old API used crossAxisAlignment for the alignment of whole rows.
  const usesRunProps = direction !== undefined || alignment !== undefined ||
    runAlignment !== undefined || spacing !== undefined || runSpacing !== undefined
  const parentAxis = React.useContext(DirectionContext)
  const axis = direction ?? 'row'
  const isHorizontal = axis === 'row'
  const itemGap = spacing ?? mainAxisGap
  const lineGap = runSpacing ?? crossAxisGap
  const itemGapValue = typeof itemGap === 'number' ? `${itemGap}px` : itemGap
  const lineGapValue = typeof lineGap === 'number' ? `${lineGap}px` : lineGap
  const mainSize = decodeAxisSize(mainAxisSize)
  const crossSize = decodeAxisSize(crossAxisSize)
  const itemAlignment = decodeAlignment(crossAxisAlignment)

  const classname = jss({
    display: 'flex',
    flexWrap: 'wrap',
    width: isHorizontal ? mainSize : crossSize,
    height: isHorizontal ? crossSize : mainSize,
    justifyContent: decodeAlignment(alignment ?? mainAxisAlignment),
    alignContent: usesRunProps ? decodeAlignment(runAlignment ?? 'start') : itemAlignment,
    ...(usesRunProps ? {
      flexDirection: axis,
      flexShrink: 1,
      alignItems: itemAlignment === 'space-between' ? 'flex-start' : itemAlignment,
      columnGap: isHorizontal ? itemGapValue : lineGapValue,
      rowGap: isHorizontal ? lineGapValue : itemGapValue,
    } : {
      gap: `${lineGapValue} ${itemGapValue}`,
    }),
    ...(debug && { outline: '1px dashed #ff8800' }),
  })

  return (
    <DirectionContext.Provider value={usesRunProps ? axis : parentAxis}>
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
