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

export type RowProps = {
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
 * 水平布局的组件。
 * 高度是最高的子组件的高度。
 * 宽度默认最大
 * 高度默认最小
 */
export default function Row({
  className = '',
  crossAxisAlignment = 'center',
  mainAxisAlignment = 'start',
  mainAxisSize = 'max',
  crossAxisSize = 'min',
  gap = 0,
  children,
  ...restProps
}: React.PropsWithChildren<RowProps>) {
  const classname = jss({
    display: 'flex',
    flexDirection: 'row',
    alignItems: decodeAlignment(crossAxisAlignment === 'between' ? 'start' : crossAxisAlignment),
    justifyContent: decodeAlignment(mainAxisAlignment === 'stretch' ? 'start' : mainAxisAlignment),
    width: mainAxisSize === 'min' ? 'fit-content' : '100%',
    alignSelf: mainAxisSize === 'min' ? 'center' : undefined,
    // Percentage heights require a definite containing block in CSS.
    height: decodeAxisSize(crossAxisSize),
    gap: typeof gap === 'number' ? `${gap}px` : gap,
  })

  return (
    <DirectionContext.Provider value={resolveLayoutDirection(restProps.style, 'row')}>
      <div
        debug-label="Row"
        className={classnames(classname, className)}
        {...restProps}
      >
        {children}
      </div>
    </DirectionContext.Provider>
  )
}
