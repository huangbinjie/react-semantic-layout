import React from 'react'
import renderer from 'react-test-renderer'
import { getStyles } from 'typestyle'

import Grid from './index'

function gridRule(className: string) {
  return getStyles().split('}').find(rule => rule.startsWith(`.${className}{`))
}

describe('Grid', () => {
  test('fills equal columns and keeps every item across additional rows', () => {
    const children = ['A'.repeat(65), '2', '3', '4', '5']
    const tree = renderer.create(
      <Grid crossAxisCount={2} crossAxisSpacing={10} mainAxisSpacing={12} childAspectRatio={2}>
        {children}
      </Grid>
    ).root
    const grid = tree.findByProps({ 'debug-label': 'Grid' })
    const rule = gridRule(grid.props.className)
    const cells = grid.findAllByType('div').slice(1)

    expect(rule).toContain('grid-auto-flow:row')
    expect(rule).toContain('grid-auto-rows:max-content')
    expect(rule).toContain('grid-template-columns:repeat(2, minmax(0, 1fr))')
    expect(rule).toContain('column-gap:10px')
    expect(rule).toContain('row-gap:12px')
    expect(rule).not.toContain('overflow:hidden')
    expect(cells.map(cell => cell.props.children)).toEqual(children)
    expect(gridRule(cells[0].props.className)).toContain('overflow-wrap:anywhere')
    expect(gridRule(cells[0].props.className)).toContain('aspect-ratio:2 / 1')
  })

  test('fills equal rows before adding columns in horizontal direction', () => {
    const tree = renderer.create(
      <Grid direction="row" crossAxisCount={2} crossAxisSpacing="0.5rem" mainAxisSpacing={12} childAspectRatio={2}>
        Item
      </Grid>
    ).root
    const grid = tree.findByProps({ 'debug-label': 'Grid' })
    const rule = gridRule(grid.props.className)
    const cell = grid.findAllByType('div')[1]

    expect(rule).toContain('grid-auto-flow:column')
    expect(rule).toContain('grid-auto-columns:max-content')
    expect(rule).toContain('grid-template-rows:repeat(2, minmax(0, 1fr))')
    expect(rule).toContain('column-gap:12px')
    expect(rule).toContain('row-gap:0.5rem')
    expect(gridRule(cell.props.className)).toContain('aspect-ratio:1 / 2')
  })

  test('uses a fixed main-axis extent in place of the aspect ratio', () => {
    const tree = renderer.create(
      <Grid crossAxisCount={2} mainAxisExtent={48} childAspectRatio={2}>
        Item
      </Grid>
    ).root
    const grid = tree.findByProps({ 'debug-label': 'Grid' })
    const cell = grid.findAllByType('div')[1]

    expect(gridRule(grid.props.className)).toContain('grid-auto-rows:48px')
    expect(gridRule(cell.props.className)).not.toContain('aspect-ratio')
  })
})
