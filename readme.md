# react-semantic-layout(beta)

[![Build Status](https://travis-ci.com/huangbinjie/react-semantic-layout.svg?branch=master)](https://travis-ci.com/huangbinjie/react-semantic-layout)

一套布局组件，灵感来自 flutter，可以按照组件同名去 flutter 搜索相同的组件。

## 使用

Web 从 `react-semantic-layout/web` 导入。`Wrap` 用 `direction` 指定流动方向，用 `spacing` 和 `runSpacing` 分别设置子项之间和行列之间的间距。

```tsx
import { Wrap } from 'react-semantic-layout/web'

<Wrap direction="row" spacing={8} runSpacing={12} crossAxisAlignment="center">
  <span>News</span>
  <span>Events</span>
</Wrap>
```

React Native 从 `react-semantic-layout/native` 导入。此入口面向 React Native 0.88，随包发布编译后的 JavaScript 和 TypeScript 类型声明，提供 `Row`、`Column`、`Wrap`、`Grid`、`Center`、`Expanded`、`Container`、`Spacer`、`Stack` 和 `Positioned`。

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

## Web 与 React Native 的布局约定

- 用 `Container` 设置宽高、`constraints`（四项最小和最大尺寸）、间距及外观。宽高按 border-box 计算，数字在 Web 中表示 CSS px，在 Native 中表示布局点。两端均可用百分比表示尺寸，Web 还支持其他 CSS 长度，例如 `12rem`。
- `Container alignment` 沿两个轴对齐内部内容，可取 `start`、`center` 或 `end`。`selfAlignment` 控制容器自身在父级交叉轴上的位置，默认 `stretch`。升级时，旧 Native 代码里用于对齐容器自身的 `alignment` 改为 `selfAlignment`。
- 两端的 `p`、`m` 支持整体、轴和单边写法，同一边上的优先级依次为单边、轴、整体。例如 `p={8} px={16} pl={24}` 设置左 24、右 16、上下 8。详见 [Container 文档](https://huangbinjie.github.io/react-semantic-layout/src-components-container-container/)。
- `overflow="visible"` 和 `overflow="hidden"` 两端通用。Web 可用 `overflow="auto"` 或 `overflow="scroll"` 设置滚动，Native 用 `ScrollView`。
- 横向 `Wrap` 需要有限宽度，纵向 `Wrap` 需要有限高度。用外层 `Container` 提供所需尺寸。方向、间距和对齐方式见 [Wrap 文档](https://huangbinjie.github.io/react-semantic-layout/src-components-wrap-wrap/)。
- 两端的 `Stack` 都会让普通子项重叠，并可混用 `Positioned` 把浮层锚定在堆叠区域的边缘。见 [Stack 文档](https://huangbinjie.github.io/react-semantic-layout/src-components-stack-stack/)。

Web 组件可用 `className` 接入 CSS。Native 组件按各自的接口提供 `testID`、`debug` 等属性。支持 `rootProps` 的组件将其传给底层 DOM 元素或 Native `View`，应使用相应平台的属性。`style` 也使用平台自己的样式类型。需要在两端表达相同布局时，优先使用组件的共用属性。

## 开发验证

安装两套开发依赖后，用 Node.js 22 运行打包检查。Web 文档站使用 Docz，CI 在 Node.js 16 下构建。

```sh
npm install
npm ci --prefix native
npm test -- --runInBand --no-watchman
npm run test:package
```

`npm pack` 会先编译两个入口。`test:package` 从实际生成的安装包运行类型和消费测试，Native 测试使用 React Native 的默认 Jest preset。

## Motivation

在基础组件的支持下，我们的业务代码已经很少需要写样式了，而我们的大部分工作是处理布局和实现逻辑。

本组件尝试一种新的写法，让我们业务仔回归初心，专心处理布局和实现逻辑。

## Design

效仿 flutter 的设计，我们把 `style` 拆分成 3 个部分, 分别是：布局，约束和样式。

### 布局(Layout)

https://flutter.dev/docs/development/ui/layout

用 `Container` 表达宽高、间距和溢出行为，用 `Row`、`Column` 等组件表达子项的排列方式。

### 约束(Constraint)

`Container` 的 `constraints` 接收 `maxWidth`、`maxHeight`、`minWidth` 和 `minHeight`。

### 样式(Style)

字体大小，字体颜色，背景色等等。
