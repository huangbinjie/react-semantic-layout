const React = require('react');
const { StyleSheet, View } = require('react-native');
const { fireEvent, render } = require('@testing-library/react-native');

const { Center, Container, Expanded, Grid, Positioned, Row, Spacer, Stack, Wrap } = require('react-semantic-layout/native');

test('loads the packed JavaScript with the default React Native Jest preset', () => {
  expect(require.resolve('react-semantic-layout/native')).toMatch(/dist\/native\/index\.js$/);

  const rendered = render(React.createElement(Wrap, {
    direction: 'column',
    spacing: 8,
    runSpacing: 12,
    testID: 'tags',
  }, React.createElement(View)));

  expect(StyleSheet.flatten(rendered.getByTestId('tags').props.style)).toMatchObject({
    flexDirection: 'column',
    flexWrap: 'wrap',
    rowGap: 8,
    columnGap: 12,
  });
});

test('overlaps ordinary Stack children and sizes to the largest measured layer', () => {
  const rendered = render(React.createElement(Stack, { testID: 'stack' },
    React.createElement(View, { key: 'tall', testID: 'tall', style: { width: 50, height: 100 } }),
    React.createElement(View, { key: 'wide', testID: 'wide', style: { width: 100, height: 50 } }),
    React.createElement(Positioned, { key: 'pin', testID: 'pin', right: 0 },
      React.createElement(View)
    )
  ));

  const [tallLayer, wideLayer] = rendered.UNSAFE_root.findAll(node =>
    node.type === 'View' && node.props.pointerEvents === 'box-none'
  );
  fireEvent(tallLayer, 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 50, height: 100 } } });
  fireEvent(wideLayer, 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 100, height: 50 } } });

  expect(StyleSheet.flatten(tallLayer.props.style)).toMatchObject({ marginBottom: -100 });
  expect(StyleSheet.flatten(wideLayer.props.style)).toMatchObject({ marginBottom: -50 });
  const spacer = rendered.UNSAFE_root.findAll(node => node.type === 'View' && node.props.pointerEvents === 'none');
  expect(spacer).toHaveLength(1);
  expect(StyleSheet.flatten(spacer[0].props.style)).toMatchObject({ height: 100 });
  const pin = rendered.getByTestId('pin');
  let parent = pin.parent;
  while (parent && parent.type !== 'View') parent = parent.parent;
  expect(parent).toBe(rendered.getByTestId('stack'));
  expect(StyleSheet.flatten(pin.props.style)).toMatchObject({ position: 'absolute', right: 0 });
});

test('separates Native Container content alignment, self alignment, and box dimensions', () => {
  const rendered = render(React.createElement(Container, {
    alignment: 'center',
    selfAlignment: 'end',
    width: 240,
    height: 100,
    constraints: { minHeight: 64, maxWidth: '100%' },
    p: 4,
    px: 12,
    pt: 8,
    m: 2,
    my: 6,
    mt: 0,
    border: true,
    testID: 'container',
  }, React.createElement(View)));

  const style = StyleSheet.flatten(rendered.getByTestId('container').props.style);
  expect(style).toMatchObject({
    boxSizing: 'border-box', width: 240, height: 100, maxWidth: '100%', minHeight: 64,
    alignSelf: 'flex-end', alignItems: 'center', justifyContent: 'center',
    padding: 4, paddingHorizontal: 12, paddingTop: 8,
    margin: 2, marginVertical: 6, marginTop: 0, borderWidth: 1,
  });
});

test('uses the Native Container direction for a nested fixed Spacer', () => {
  const rendered = render(React.createElement(Row, {},
    React.createElement(Container, {}, React.createElement(Spacer, { size: 20, testID: 'vertical' })),
    React.createElement(Container, { style: { flexDirection: 'row' } },
      React.createElement(Spacer, { size: 10, testID: 'horizontal' })
    )
  ));

  expect(StyleSheet.flatten(rendered.getByTestId('vertical').props.style)).toMatchObject({ height: 20 });
  expect(StyleSheet.flatten(rendered.getByTestId('horizontal').props.style)).toMatchObject({ width: 10 });
});

test('uses the immediate Native layout wrapper direction for nested fixed Spacers', () => {
  const child = id => React.createElement(Spacer, { size: 20, testID: id });
  const rendered = render(React.createElement(Row, {},
    React.createElement(Expanded, {}, child('expanded')),
    React.createElement(Expanded, { style: { flexDirection: 'row-reverse' } }, child('horizontal')),
    React.createElement(Center, {}, child('center')),
    React.createElement(Positioned, {}, child('positioned')),
    React.createElement(Stack, { style: { flexDirection: 'row' } }, child('stack')),
    React.createElement(Grid, { crossAxisCount: 1 }, child('grid'))
  ));

  for (const id of ['expanded', 'center', 'positioned', 'stack', 'grid']) {
    expect(StyleSheet.flatten(rendered.getByTestId(id).props.style)).toMatchObject({ height: 20 });
  }
  expect(StyleSheet.flatten(rendered.getByTestId('horizontal').props.style)).toMatchObject({ width: 20 });
});

function layoutGrid(grid, width, height) {
  fireEvent(grid, 'layout', { nativeEvent: { layout: { x: 0, y: 0, width, height } } });
}

function gridTileStyles(grid) {
  return grid.findAll(node => node.type === 'View')
    .map(node => StyleSheet.flatten(node.props.style))
    .filter(style => style?.position === 'absolute');
}

test('Native Grid sizes equal columns and places the fifth tile in a third row', () => {
  const onLayout = jest.fn();
  const children = ['1', '2', '3', '4', '5'].map(key => React.createElement(View, { key }));
  const rendered = render(React.createElement(Grid, {
    testID: 'grid', crossAxisCount: 2, crossAxisSpacing: 10, mainAxisSpacing: 12,
    childAspectRatio: 2, rootProps: { onLayout },
  }, children));
  const grid = rendered.getByTestId('grid');

  layoutGrid(grid, 200, 0);
  const tiles = gridTileStyles(grid);
  expect(tiles).toHaveLength(5);
  expect(tiles.every(tile => tile.width === 95 && tile.height === 47.5)).toBe(true);
  expect(tiles[1]).toMatchObject({ start: 105, top: 0 });
  expect(tiles[4]).toMatchObject({ start: 0, top: 119 });
  expect(StyleSheet.flatten(grid.props.style)).toMatchObject({ width: '100%', height: 166.5 });
  expect(onLayout).toHaveBeenCalledTimes(1);

  layoutGrid(grid, 240, 166.5);
  expect(gridTileStyles(grid)[4]).toMatchObject({ width: 115, height: 57.5, top: 139 });
  expect(StyleSheet.flatten(grid.props.style)).toMatchObject({ height: 196.5 });
});

test('Native Grid fills horizontal rows and gives fixed main-axis extent precedence', () => {
  const children = ['1', '2', '3', '4', '5'].map(key => React.createElement(View, { key }));
  const rendered = render(React.createElement(Grid, {
    testID: 'grid', direction: 'row', crossAxisCount: 2, crossAxisSpacing: 8,
    mainAxisSpacing: 12, childAspectRatio: 2, mainAxisExtent: 40,
  }, children));
  const grid = rendered.getByTestId('grid');

  layoutGrid(grid, 144, 124);
  const tiles = gridTileStyles(grid);
  expect(tiles).toHaveLength(5);
  expect(tiles.every(tile => tile.width === 40 && tile.height === 58)).toBe(true);
  expect(tiles[1]).toMatchObject({ start: 0, top: 66 });
  expect(tiles[4]).toMatchObject({ start: 104, top: 0 });
  expect(StyleSheet.flatten(grid.props.style)).toMatchObject({ width: 144, height: '100%' });
});

test('exposes only the explicit Web and Native package entries', () => {
  const web = require('react-semantic-layout/web');
  expect(typeof web.Wrap).toBe('function');
  expect(() => require.resolve('react-semantic-layout')).toThrow();
  expect(() => require.resolve('react-semantic-layout/dist/components/Row/index.js')).toThrow();
});
