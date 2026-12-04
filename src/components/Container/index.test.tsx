import React from 'react'
import renderer from 'react-test-renderer'
import { getStyles } from 'typestyle'

import Container from '.'
import Row from '../Row'
import Spacer from '../Spacer'

describe('Container', () => {
  test('provides a flex column for nested Container sizing and self alignment by default', () => {
    const outer = renderer.create(
      <Container width={200} height={120}>
        <Container width={100} height={40} selfAlignment="center" />
        <Container size="max">Content</Container>
      </Container>
    ).root.findAllByType('div')[0]
    const rule = getStyles().split('}').find(css => css.startsWith(`.${outer.props.className}{`))

    expect(rule).toContain('display:flex')
    expect(rule).toContain('flex-direction:column')
  })

  test('uses the Container direction for a nested fixed Spacer', () => {
    const root = renderer.create(
      <Row>
        <Container><Spacer size={20} /></Container>
        <Container style={{ flexDirection: 'row' }}><Spacer size={10} /></Container>
      </Row>
    ).root
    const spacers = root.findAllByProps({ 'debug-label': 'Spacer' })

    expect(spacers[0].props.style).toMatchObject({ height: 20, flexShrink: 0 })
    expect(spacers[1].props.style).toMatchObject({ width: 10, flexShrink: 0 })
  })

  test('separates content alignment, self alignment, and the box dimensions', () => {
    const root = renderer.create(
      <Container
        width={240}
        height={100}
        constraints={{ minHeight: 64, maxWidth: '100%' }}
        alignment="center"
        selfAlignment="end"
        p={4}
        px={12}
        pt={8}
        m={2}
        my={6}
        mt={0}
        border
      >
        <span>One</span><span>Two</span>
      </Container>
    ).root.findByType('div')
    const rule = getStyles().split('}').find(css => css.startsWith(`.${root.props.className}{`))

    expect(rule).toContain('box-sizing:border-box')
    expect(rule).toContain('width:240px')
    expect(rule).toContain('max-width:100%')
    expect(rule).toContain('min-height:64px')
    expect(rule).toContain('align-items:center')
    expect(rule).toContain('justify-content:center')
    expect(rule).toContain('align-self:flex-end')
    expect(rule).toContain('padding-left:12px')
    expect(rule).toContain('padding-top:8px')
    expect(rule).toContain('padding-bottom:4px')
    expect(rule).toContain('margin-top:0')
    expect(rule).toContain('margin-bottom:6px')
    expect(rule).toContain('margin-left:2px')
    expect(rule).toContain('border-width:1px')
  })
})
