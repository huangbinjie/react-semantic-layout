# react-semantic-layout(beta)

[![Build Status](https://travis-ci.com/huangbinjie/react-semantic-layout.svg?branch=master)](https://travis-ci.com/huangbinjie/react-semantic-layout)

一套布局组件，灵感来自 flutter，可以按照组件同名去 flutter 搜索相同的组件。

## 使用

Web 从 `react-semantic-layout` 导入。`Wrap` 用 `direction` 指定流动方向，用 `spacing` 和 `runSpacing` 分别设置子项之间和行列之间的间距。

```tsx
import { Wrap } from 'react-semantic-layout'

<Wrap direction="row" spacing={8} runSpacing={12} crossAxisAlignment="center">
  <span>News</span>
  <span>Events</span>
</Wrap>
```

React Native 从 `react-semantic-layout/native` 导入。此入口面向 React Native 0.88，提供 `Row`、`Column`、`Wrap`、`Center`、`Expanded`、`Container`、`Spacer`、`Stack` 和 `Positioned`。

```tsx
import { Text } from 'react-native'
import { Container, Wrap } from 'react-semantic-layout/native'

<Container px={16} py={8}>
  <Wrap spacing={8} runSpacing={12} crossAxisAlignment="center">
    <Text>News</Text>
    <Text>Events</Text>
  </Wrap>
</Container>
```

横向 Wrap 需要可用宽度，纵向 Wrap 需要可用高度。可以通过父容器提供尺寸，也可以用 Wrap 的 `style` 设置。Web Wrap 的对齐和旧属性迁移见 [Wrap 文档](src/components/Wrap/Wrap.mdx)。

## Motivation

在基础组件的支持下，我们的业务代码已经很少需要写样式了，而我们的大部分工作是处理布局和实现逻辑。

本组件尝试一种新的写法，让我们业务仔回归初心，专心处理布局和实现逻辑。

## Design

效仿 flutter 的设计，我们把 `style` 拆分成 3 个部分, 分别是：布局，约束和样式。

### 布局(Layout)

https://flutter.dev/docs/development/ui/layout

目前从 `style` 拆分出来的布局属性有：display，margin，padding，overflow等等。

### 约束(Constraint)

只有 4 个属性 `max-width`, `max-height`, `min-width`, `min-height`。约束组件未实现，可作为样式使用。

### 样式(Style)

字体大小，字体颜色，背景色等等。
