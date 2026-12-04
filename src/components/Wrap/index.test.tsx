import React from 'react'
import renderer from 'react-test-renderer'
import { getStyles } from 'typestyle'

import Wrap from '.'
import Column from '../Column'
import Container from '../Container'

function renderWrap(element: React.ReactElement) {
  const root = renderer.create(element).root.findByType('div')
  const rule = getStyles().split('}').find(rule => rule.startsWith(`.${root.props.className}{`))
  return { root, rule }
}

describe('Wrap', () => {
  test('keeps whole-row cross-axis alignment for legacy calls', () => {
    const { rule } = renderWrap(
      <Wrap mainAxisAlignment="center" crossAxisAlignment="end" mainAxisGap="1rem" crossAxisGap={5} />
    )
    expect(rule).toContain('justify-content:center')
    expect(rule).toContain('align-content:flex-end')
    expect(rule).toContain('gap:5px 1rem')
    expect(rule).not.toContain('align-items:')
  })

  test('keeps the legacy meaning when only crossAxisAlignment is set', () => {
    const { rule } = renderWrap(<Wrap crossAxisAlignment="between" />)
    expect(rule).toContain('align-content:space-between')
    expect(rule).not.toContain('align-items:')
  })

  test('preserves the parent layout direction for existing Wrap children', () => {
    const tree = renderer.create(
      <Column>
        <Wrap>
          <Container alignment="center" width="32px" />
        </Wrap>
      </Column>
    )
    const child = tree.root.findByProps({ 'debug-label': 'Container' })
    const rule = getStyles().split('}').find(rule => rule.startsWith(`.${child.props.className}{`))

    expect(rule).toContain('flex-grow:1')
    expect(rule).toContain('align-self:auto')
  })

  test('lays out items and runs independently in a horizontal Wrap', () => {
    const { rule } = renderWrap(
      <Wrap alignment="between" crossAxisAlignment="center" runAlignment="end" spacing={8} runSpacing="1rem" />
    )

    expect(rule).toContain('flex-direction:row')
    expect(rule).toContain('flex-wrap:wrap')
    expect(rule).toContain('justify-content:space-between')
    expect(rule).toContain('align-items:center')
    expect(rule).toContain('align-content:flex-end')
    expect(rule).toContain('column-gap:8px')
    expect(rule).toContain('row-gap:1rem')
    expect(rule).toContain('width:100%')
  })

  test('uses the vertical main axis and forwards root attributes and style overrides', () => {
    const { root, rule } = renderWrap(
      <Wrap direction="column" spacing="1rem" runSpacing={12} testID="tag-list" style={{ height: 100 }} rootProps={{ role: 'list' }} />
    )

    expect(rule).toContain('flex-direction:column')
    expect(rule).toContain('height:100%')
    expect(rule).toContain('row-gap:1rem')
    expect(rule).toContain('column-gap:12px')
    expect(root.props.style).toEqual({ height: 100 })
    expect(root.props.role).toBe('list')
    expect(root.props['data-testid']).toBe('tag-list')
  })
})
