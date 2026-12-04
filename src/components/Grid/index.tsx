import React from 'react'
import { style as jss } from 'typestyle'
import classnames from 'classnames'
import { Direction, DirectionContext } from '../../style'

export type GridProps = React.HTMLAttributes<HTMLDivElement> & {
  /** 主轴方向。纵向 Grid 先填满一行，横向 Grid 先填满一列。 */
  direction?: Direction
  /** 交叉轴上的格子数，必须是正整数。 */
  crossAxisCount: number
  /** 主轴上相邻行或列之间的间距。 */
  mainAxisSpacing?: number | string
  /** 同一行或列内相邻格子之间的间距。 */
  crossAxisSpacing?: number | string
  /** 格子交叉轴尺寸与主轴尺寸的比例，默认 1。 */
  childAspectRatio?: number
  /** 格子的固定主轴尺寸，单位 px。设置后以此尺寸为准。 */
  mainAxisExtent?: number
}

/** 沿主轴自动增加行或列的等尺寸网格。 */
export default function Grid({
  className,
  direction = 'column',
  crossAxisCount,
  mainAxisSpacing = 0,
  crossAxisSpacing = 0,
  childAspectRatio = 1,
  mainAxisExtent,
  children,
  ...restProps
}: GridProps) {
  const isHorizontal = direction === 'row'
  const mainGap = typeof mainAxisSpacing === 'number' ? `${mainAxisSpacing}px` : mainAxisSpacing
  const crossGap = typeof crossAxisSpacing === 'number' ? `${crossAxisSpacing}px` : crossAxisSpacing
  const crossTracks = `repeat(${crossAxisCount}, minmax(0, 1fr))`
  // Keep implicit tracks at their tile size when they extend beyond the grid.
  const mainTrack = mainAxisExtent === undefined ? 'max-content' : `${mainAxisExtent}px`

  const gridClass = jss({
    display: 'grid',
    gridAutoFlow: isHorizontal ? 'column' : 'row',
    alignContent: 'start',
    justifyContent: 'start',
    columnGap: isHorizontal ? mainGap : crossGap,
    rowGap: isHorizontal ? crossGap : mainGap,
    ...(isHorizontal
      ? { gridTemplateRows: crossTracks, gridAutoColumns: mainTrack }
      : { gridTemplateColumns: crossTracks, gridAutoRows: mainTrack }),
  })

  const cellClass = jss({
    minWidth: 0,
    minHeight: 0,
    overflow: 'hidden',
    overflowWrap: 'anywhere',
    ...(mainAxisExtent === undefined && {
      // CSS aspect-ratio uses width / height. Grid uses cross axis / main axis.
      aspectRatio: isHorizontal ? `1 / ${childAspectRatio}` : `${childAspectRatio} / 1`,
    }),
  })

  return (
    <div debug-label="Grid" className={classnames(gridClass, className)} {...restProps}>
      {React.Children.map(children, child => child == null ? null : (
        <div className={cellClass}>
          <DirectionContext.Provider value="column">{child}</DirectionContext.Provider>
        </div>
      ))}
    </div>
  )
}
