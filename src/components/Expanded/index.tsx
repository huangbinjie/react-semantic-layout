import React from 'react'
import { style as jss } from 'typestyle'
import classnames from 'classnames'

export type ExpandedProps = {
  className?: string
  flex?: number
  children?: React.ReactNode
  style?: React.CSSProperties
}

export default function Expanded({ className = '', flex = 1, children, ...restProps }: ExpandedProps) {
  const classname = jss({
    display: 'flex',
    flexDirection: 'column',
    flex: flex > 0 ? `${flex} 1 0px` : '0 0 auto',
    // CSS flex items otherwise keep their automatic minimum content size.
    minWidth: 0,
    minHeight: 0,
  })

  return (
    <div debug-label="Expanded" className={classnames(classname, className)} {...restProps}>
      {children}
    </div>
  )
}
