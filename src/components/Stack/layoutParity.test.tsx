/**
 * @author binmax
 * @date 2026-12-04
 * @description Web layout contract shared with Native
 */
import React from 'react'
import renderer from 'react-test-renderer'
import { getStyles } from 'typestyle'
import { Center, Column, Expanded, Grid, Positioned, Row, Spacer, Stack } from '../..'

function declaration(node: renderer.ReactTestInstance) {
  const rule = getStyles().match(new RegExp(`\\.${node.props.className}\\{([^}]+)\\}`))
  return rule && rule[1].split(';')
}

test('Row and Column use the Native axis defaults and normalize shared alignment values', () => {
  const layout = renderer.create(
    <>
      <Row />
      <Row mainAxisSize="min" mainAxisAlignment="stretch" crossAxisAlignment="between" crossAxisSize="max" />
      <Column />
    </>
  ).root.findAllByType('div')

  expect(declaration(layout[0])).toEqual(expect.arrayContaining([
    'align-items:center', 'width:100%', 'height:auto',
  ]))
  expect(declaration(layout[1])).toEqual(expect.arrayContaining([
    'align-self:center', 'width:fit-content', 'height:100%', 'justify-content:flex-start', 'align-items:flex-start',
  ]))
  expect(declaration(layout[2])).toEqual(expect.arrayContaining([
    'align-items:stretch', 'width:100%', 'height:auto',
  ]))
})

test('Spacer preserves a fixed size on the current axis, including zero', () => {
  const layout = renderer.create(
    <>
      <Row><Spacer size={12} /></Row>
      <Column><Spacer size={0} /><Spacer /></Column>
    </>
  ).root.findAllByProps({ 'debug-label': 'Spacer' })

  expect(layout.map(node => node.props.style)).toEqual([
    { width: 12, flexShrink: 0 },
    { height: 0, flexShrink: 0 },
    { flex: 1 },
  ])
})

test('nested Spacers use the direction of their immediate layout wrapper', () => {
  const layout = renderer.create(
    <Row>
      <Expanded><Spacer size={20} /></Expanded>
      <Expanded style={{ flexDirection: 'row-reverse' }}><Spacer size={10} /></Expanded>
      <Center><Spacer size={12} /></Center>
      <Positioned><Spacer size={14} /></Positioned>
      <Stack><Spacer size={16} /></Stack>
      <Grid crossAxisCount={1}><Spacer size={18} /></Grid>
    </Row>
  ).root.findAllByProps({ 'debug-label': 'Spacer' })

  expect(layout.map(node => node.props.style)).toEqual([
    { height: 20, flexShrink: 0 },
    { width: 10, flexShrink: 0 },
    { height: 12, flexShrink: 0 },
    { height: 14, flexShrink: 0 },
    { height: 16, flexShrink: 0 },
    { height: 18, flexShrink: 0 },
  ])
})

test('Expanded honors its factor and both layout wrappers accept siblings', () => {
  const expanded = renderer.create(<Expanded flex={2}><span>A</span><span>B</span></Expanded>).root
  const positioned = renderer.create(
    <Positioned top={10} left="25%"><span>A</span><span>B</span></Positioned>
  ).root
  expect(expanded.findAllByType('span')).toHaveLength(2)
  expect(declaration(expanded.findByType('div'))).toEqual(expect.arrayContaining([
    'flex:2 1 0px', 'min-width:0', 'min-height:0',
  ]))
  expect(positioned.findAllByType('span')).toHaveLength(2)
  expect(declaration(positioned.findByType('div'))).toEqual(expect.arrayContaining([
    'position:absolute', 'top:10px', 'left:25%',
  ]))
})

test('Center centers children on both axes and orders siblings vertically', () => {
  const center = renderer.create(<Center />).root.findByType('div')
  expect(declaration(center)).toEqual(expect.arrayContaining([
    'align-items:center', 'justify-content:center', 'flex-direction:column',
  ]))
})

test('Stack overlays ordinary layers and fills only when requested or all children are positioned', () => {
  const layout = renderer.create(
    <>
      <Stack><Positioned /><span>A</span><span>B</span></Stack>
      <Stack><Positioned /></Stack>
      <Stack fit="stack"><span>A</span></Stack>
      <Stack fit="passthrough"><Positioned /></Stack>
      <Stack />
    </>
  ).root.findAllByProps({ 'debug-label': 'Stack' })

  for (const index of [0, 3, 4]) {
    expect(declaration(layout[index])).toEqual(expect.arrayContaining(['display:inline-grid', 'width:fit-content']))
  }
  for (const index of [1, 2]) {
    expect(declaration(layout[index])).toEqual(expect.arrayContaining(['width:100%', 'height:100%']))
  }

  const layers = layout[0].findAllByType('div').slice(2)
  expect(layers).toHaveLength(2)
  for (const layer of layers) {
    expect(declaration(layer)).toEqual(expect.arrayContaining(['grid-area:1 / 1', 'position:relative']))
  }
})
