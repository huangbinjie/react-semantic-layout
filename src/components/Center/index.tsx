import React, { CSSProperties } from 'react'
import { style as jss } from 'typestyle'
import classnames from 'classnames'
import { DirectionContext } from '../../style'
import { resolveLayoutDirection } from '../../layoutDirection'

export type CenterProps = {
  className?: string
  style?: CSSProperties
  children?: React.ReactNode
}

export default function Center({ className = '', children, style, ...restProps }: CenterProps) {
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
    <DirectionContext.Provider value={resolveLayoutDirection(style)}>
      <div debug-label="Center" className={classnames(classname, className)} style={style} {...restProps}>
        {children}
      </div>
    </DirectionContext.Provider>
  )
}
