import React from 'react'
import { style as jss } from 'typestyle'
import classnames from 'classnames'
import { resolveLayoutDirection } from '../../layoutDirection'
import {
  AxisSize,
  DirectionContext,
  Alignment,
  decodeAlignment,
  decodeAxisSize,
} from '../../style'

export type ColumnProps = {
  className?: string
  /** `normal` uses the browser's CSS alignment. */
  mainAxisAlignment?: Alignment
  /** `normal` uses the browser's CSS alignment. */
  crossAxisAlignment?: Alignment
  mainAxisSize?: AxisSize
  crossAxisSize?: AxisSize
  gap?: number | string
  style?: React.CSSProperties
}

/**
 * 上下布局的组件。
 * 宽度默认最大，高度默认最小。
 */
export default function Column({
  className = '',
  crossAxisAlignment = 'stretch',
  mainAxisAlignment = 'start',
  mainAxisSize = 'min',
  crossAxisSize = 'max',
  gap = 0,
  children,
  ...restProps
}: React.PropsWithChildren<ColumnProps>) {
  const classname = jss({
    display: 'flex',
    flexDirection: 'column',
    alignItems: decodeAlignment(crossAxisAlignment === 'between' ? 'start' : crossAxisAlignment),
    justifyContent: decodeAlignment(mainAxisAlignment === 'stretch' ? 'start' : mainAxisAlignment),
    width: decodeAxisSize(crossAxisSize),
    gap: typeof gap === 'number' ? `${gap}px` : gap,
    // Percentage heights require a definite containing block in CSS.
    height: decodeAxisSize(mainAxisSize),
  })

  return (
    <DirectionContext.Provider value={resolveLayoutDirection(restProps.style)}>
      <div
        debug-label="Column"
        className={classnames(classname, className)}
        {...restProps}
      >
        {children}
      </div>
    </DirectionContext.Provider>
  )
}
