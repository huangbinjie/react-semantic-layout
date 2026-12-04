import React from 'react'
import { style as jss } from 'typestyle'
import classnames from 'classnames'
import { DirectionContext } from '../../style'
import { resolveLayoutDirection } from '../../layoutDirection'

export type ExpandedProps = {
  className?: string
  flex?: number
  children?: React.ReactNode
  style?: React.CSSProperties
}

export default function Expanded({ className = '', flex = 1, children, style, ...restProps }: ExpandedProps) {
  const classname = jss({
    display: 'flex',
    flexDirection: 'column',
    flex: flex > 0 ? `${flex} 1 0px` : '0 0 auto',
    // CSS flex items otherwise keep their automatic minimum content size.
    minWidth: 0,
    minHeight: 0,
  })

  return (
    <DirectionContext.Provider value={resolveLayoutDirection(style)}>
      <div debug-label="Expanded" className={classnames(classname, className)} style={style} {...restProps}>
        {children}
      </div>
    </DirectionContext.Provider>
  )
}
