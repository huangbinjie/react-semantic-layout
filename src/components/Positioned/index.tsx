import React, { forwardRef, PropsWithChildren } from 'react'
import { style as jss } from 'typestyle'
import classnames from 'classnames'
import { DirectionContext } from '../../style'
import { resolveLayoutDirection } from '../../layoutDirection'

export type PositionedProps = {
  className?: string
  /** Numeric insets are CSS pixels. Both platforms support percentages; other CSS lengths are Web-only. */
  top?: number | string
  left?: number | string
  bottom?: number | string
  right?: number | string
  zIndex?: number
  style?: React.CSSProperties
}

export default forwardRef<HTMLDivElement, PropsWithChildren<PositionedProps>>(function Positioned(props, ref) {
  const { className = '', children, top, right, left, bottom, zIndex, style, ...restProps } = props

  const classname = jss({
    position: 'absolute',
    display: 'flex',
    flexDirection: 'column',
    top,
    bottom,
    left,
    right,
    zIndex,
  })

  return (
    <DirectionContext.Provider value={resolveLayoutDirection(style)}>
      <div ref={ref} className={classnames(classname, className)} debug-label="Positioned" style={style} {...restProps}>
        {children}
      </div>
    </DirectionContext.Provider>
  )
})
