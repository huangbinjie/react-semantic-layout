/**
 * @author binmax
 * @description Reads the layout axis from an inline flex-direction override.
 */
import type { CSSProperties } from 'react'
import type { Direction } from './style'

export function resolveLayoutDirection(style?: CSSProperties, fallback: Direction = 'column'): Direction {
  const direction = style?.flexDirection
  if (direction === undefined) return fallback
  return direction.startsWith('row') ? 'row' : 'column'
}
