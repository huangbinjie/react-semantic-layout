import React, { useContext } from 'react'
import { DirectionContext } from '../../style'

export type SpacerProps = {
  size?: number
}

export default function Spacer({ size }: SpacerProps) {
  const direction = useContext(DirectionContext)
  const axis = direction === 'row' ? 'width' : 'height'
  const style = size === undefined ? { flex: 1 } : { [axis]: size, flexShrink: 0 }

  return <div debug-label="Spacer" style={style} />
}
