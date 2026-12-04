import React, { CSSProperties } from 'react'
import { style as jss } from 'typestyle'
import classnames from 'classnames'

export type CenterProps = {
  className?: string
  style?: CSSProperties
  children?: React.ReactNode
}

export default function Center({ className = '', children, ...restProps }: CenterProps) {
  const classname = jss({
    display: 'flex',
    flexDirection: 'column',
    flex: '1 1 0px',
    alignSelf: 'stretch',
    minWidth: 0,
    minHeight: 0,
    justifyContent: 'center',
    alignItems: 'center',
    // Preserve CSS block-parent sizing when its dimensions are definite.
    width: '100%',
    height: '100%',
  })

  return (
    <div
      debug-label="Center"
      className={classnames(classname, className)}
      {...restProps}
    >
      {children}
    </div>
  )
}
