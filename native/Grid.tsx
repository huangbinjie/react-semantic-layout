/**
 * @author binmax
 * @date 2026-12-04
 * @description Grid - 沿主轴自动扩展的等尺寸网格
 */
import { Children, memo, useState } from 'react';
import {
  type LayoutChangeEvent,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';

import {
  type LayoutDebugProbeProps,
  reportLayoutDebugProbe,
} from './layoutDebug';
import type { BaseLayoutProps, Direction, LayoutRootProps } from './types';
import { DirectionContext } from './types';

export interface GridProps extends BaseLayoutProps, LayoutDebugProbeProps {
  /** 主轴方向。纵向 Grid 先填满一行，横向 Grid 先填满一列。 */
  direction?: Direction;
  /** 交叉轴上的格子数，必须是正整数。 */
  crossAxisCount: number;
  /** 主轴上相邻行或列之间的间距，单位为布局点。 */
  mainAxisSpacing?: number;
  /** 同一行或列内相邻格子之间的间距，单位为布局点。 */
  crossAxisSpacing?: number;
  /** 格子交叉轴尺寸与主轴尺寸的比例，默认 1。 */
  childAspectRatio?: number;
  /** 格子的固定主轴尺寸，单位为布局点。设置后以此尺寸为准。 */
  mainAxisExtent?: number;
  testID?: string;
  rootProps?: LayoutRootProps;
}

export const Grid = memo(function Grid({
  __layoutDebugProbeId,
  __onLayoutDebugProbe,
  direction = 'column',
  crossAxisCount,
  mainAxisSpacing = 0,
  crossAxisSpacing = 0,
  childAspectRatio = 1,
  mainAxisExtent,
  children,
  style,
  testID,
  rootProps,
}: GridProps) {
  const [size, setSize] = useState({ width: 0, height: 0 });

  if (!Number.isInteger(crossAxisCount) || crossAxisCount < 1) {
    throw new RangeError('Grid crossAxisCount must be a positive integer');
  }
  if (mainAxisExtent === undefined && !(childAspectRatio > 0)) {
    throw new RangeError('Grid childAspectRatio must be positive');
  }

  const isHorizontal = direction === 'row';
  const crossExtent = isHorizontal ? size.height : size.width;
  const availableCrossExtent = Math.max(
    0,
    crossExtent - crossAxisSpacing * (crossAxisCount - 1),
  );
  const tileCrossExtent = availableCrossExtent / crossAxisCount;
  const tileMainExtent = mainAxisExtent ?? tileCrossExtent / childAspectRatio;
  const tileWidth = isHorizontal ? tileMainExtent : tileCrossExtent;
  const tileHeight = isHorizontal ? tileCrossExtent : tileMainExtent;

  const tiles = Children.toArray(children);
  const runCount = Math.ceil(tiles.length / crossAxisCount);
  const contentExtent =
    runCount * tileMainExtent + Math.max(0, runCount - 1) * mainAxisSpacing;
  const layoutStyle: ViewStyle = isHorizontal
    ? { width: contentExtent, height: '100%' }
    : { width: '100%', height: contentExtent };

  const handleLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setSize((previous) =>
      previous.width === width && previous.height === height
        ? previous
        : { width, height },
    );
    rootProps?.onLayout?.(event);
    reportLayoutDebugProbe(event, __layoutDebugProbeId, __onLayoutDebugProbe);
  };

  return (
    <View
      {...rootProps}
      onLayout={handleLayout}
      testID={testID}
      style={[layoutStyle, style]}
    >
      {Children.map(tiles, (child, index) => {
        const mainOffset =
          Math.floor(index / crossAxisCount) *
          (tileMainExtent + mainAxisSpacing);
        const crossOffset =
          (index % crossAxisCount) * (tileCrossExtent + crossAxisSpacing);
        return (
          <View
            style={[
              styles.tile,
              {
                width: tileWidth,
                height: tileHeight,
                start: isHorizontal ? mainOffset : crossOffset,
                top: isHorizontal ? crossOffset : mainOffset,
              },
            ]}
          >
            <DirectionContext.Provider value="column">{child}</DirectionContext.Provider>
          </View>
        );
      })}
    </View>
  );
});

Grid.displayName = 'Grid';

const styles = StyleSheet.create({
  tile: {
    position: 'absolute',
    overflow: 'hidden',
  },
});
