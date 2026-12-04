import React, { CSSProperties, ReactNode } from 'react'
import { style as jss } from 'typestyle'
import classnames from 'classnames'
import { DirectionContext } from '../../style'
import Positioned from '../Positioned'

export type StackProps = {
  className?: string
  style?: CSSProperties
  children?: ReactNode
  /**
   * Defaults to filling the parent when every child is Positioned.
   * Use 'stack' to fill the parent or 'passthrough' to size to the ordinary children.
   */
  fit?: 'stack' | 'passthrough'
}

/**
 * Ordinary children share a grid cell that sizes to the largest layer on
 * each axis. Positioned children stay out of the grid sizing calculation.
 */
export default function Stack({ className = '', children, fit, ...restProps }: StackProps) {
  const layers = React.Children.toArray(children).map(child => ({
    child,
    positioned: React.isValidElement(child) && child.type === Positioned,
  }))
  const fillsParent = fit === 'stack' ||
    (fit === undefined && layers.length > 0 && layers.every(layer => layer.positioned))

  const layerClassName = jss({
    gridArea: '1 / 1',
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
  })

  const classname = jss({
    position: 'relative',
    alignItems: 'start',
    justifyItems: 'start',
    display: 'inline-grid',
  }, fillsParent ? {
    // Flex parents allocate remaining space. In block parents, percentage
    // dimensions depend on the containing block (height needs a definite size).
    flex: '1 1 0px',
    minWidth: 0,
    minHeight: 0,
    width: '100%',
    height: '100%',
  } : {
    alignSelf: 'flex-start',
    width: 'fit-content',
  })

  return (
    <div className={classnames(classname, className)} debug-label="Stack" {...restProps}>
      {layers.map(({ child, positioned }, index) => positioned ? child : (
        <div className={layerClassName} key={React.isValidElement(child) ? child.key : index}>
          <DirectionContext.Provider value="column">{child}</DirectionContext.Provider>
        </div>
      ))}
    </div>
  )
}
