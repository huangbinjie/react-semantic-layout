import React, { forwardRef, HTMLAttributes } from 'react'
import { style as jss } from 'typestyle'
import classnames from 'classnames'
import { AxisSize, decodeAlignment, DirectionContext, Overflow } from '../../style'
import { Constraint } from '../../constraint'
import { resolveLayoutDirection } from '../../layoutDirection'

export type ContainerAlignment = 'start' | 'center' | 'end'
export type ContainerSelfAlignment = ContainerAlignment | 'auto' | 'stretch'

export type ContainerGap = {
  top?: number | string
  left?: number | string
  bottom?: number | string
  right?: number | string
}

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  /** Aligns children inside the Container on both axes. */
  alignment?: ContainerAlignment
  /** Aligns the Container in its parent on the cross axis. */
  selfAlignment?: ContainerSelfAlignment
  width?: number | string
  height?: number | string
  constraints?: Constraint
  padding?: number | string | ContainerGap
  p?: number
  px?: number
  py?: number
  pt?: number
  pr?: number
  pb?: number
  pl?: number
  margin?: number | string | ContainerGap
  m?: number
  mx?: number
  my?: number
  mt?: number
  mr?: number
  mb?: number
  ml?: number
  color?: string
  radius?: number
  border?: true | number
  borderColor?: string
  /** Web can scroll with 'auto' or 'scroll'; use a ScrollView on Native. */
  overflow?: Overflow
  /** 'max' takes remaining space on the parent flex layout's main axis. */
  size?: AxisSize
  noShrink?: boolean
}

export default forwardRef<HTMLDivElement, ContainerProps>(function Container({
  alignment,
  selfAlignment = 'stretch',
  width,
  height,
  constraints,
  padding,
  p, px, py, pt, pr, pb, pl,
  margin,
  m, mx, my, mt, mr, mb, ml,
  color,
  radius,
  border,
  borderColor,
  overflow,
  size = 'min',
  noShrink = false,
  className,
  children,
  style,
  ...restProps
}, ref) {
  const classname = jss({
    // React Native measures layout dimensions against the border box.
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    width,
    height,
    ...constraints,
    alignSelf: selfAlignment === 'auto' ? 'auto' : decodeAlignment(selfAlignment),
    ...(alignment && {
      alignItems: decodeAlignment(alignment),
      justifyContent: decodeAlignment(alignment),
    }),
    flexGrow: size === 'max' ? 1 : undefined,
    flexShrink: noShrink || width !== undefined || height !== undefined ? 0 : 1,
    padding: decodeGap(padding),
    paddingTop: pt ?? py ?? p,
    paddingRight: pr ?? px ?? p,
    paddingBottom: pb ?? py ?? p,
    paddingLeft: pl ?? px ?? p,
    margin: decodeGap(margin),
    marginTop: mt ?? my ?? m,
    marginRight: mr ?? mx ?? m,
    marginBottom: mb ?? my ?? m,
    marginLeft: ml ?? mx ?? m,
    backgroundColor: color,
    borderRadius: radius,
    ...(border && { borderWidth: border === true ? 1 : border, borderStyle: 'solid' as const }),
    borderColor,
    overflow: overflow ?? (radius === undefined ? 'visible' : 'hidden'),
  })

  return (
    <DirectionContext.Provider value={resolveLayoutDirection(style)}>
      <div ref={ref} className={classnames(classname, className)} debug-label="Container" style={style} {...restProps}>
        {children}
      </div>
    </DirectionContext.Provider>
  )
})

function decodeGap(gap?: number | string | ContainerGap) {
  if (typeof gap !== 'object') return gap
  const { top = 0, right = 0, bottom = 0, left = 0 } = gap
  return [top, right, bottom, left].map(value => typeof value === 'number' ? `${value}px` : value).join(' ')
}
