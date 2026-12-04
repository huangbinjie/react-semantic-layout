import { Container as WebContainer, Grid, Positioned as WebPositioned, Wrap as WebWrap } from 'react-semantic-layout/web';
import { Container as NativeContainer, Grid as NativeGrid, Positioned as NativePositioned, Wrap as NativeWrap, type WrapProps } from 'react-semantic-layout/native';

const props: WrapProps = { direction: 'column', spacing: 8, runSpacing: 12 };

export const native = <NativeWrap {...props} />;
export const web = <WebWrap direction="column" spacing="1rem" />;
const gridProps = { direction: 'row', crossAxisCount: 2, crossAxisSpacing: 8, mainAxisSpacing: 12, mainAxisExtent: 80 } as const;
export const grid = <Grid {...gridProps} />;
export const nativeGrid = <NativeGrid {...gridProps} />;

const containerProps = { alignment: 'center', selfAlignment: 'end', width: 240, constraints: { maxWidth: '100%' }, px: 16, mt: 8 } as const;
export const webContainer = <WebContainer {...containerProps}><WebPositioned right={8} top="10%" /></WebContainer>;
export const nativeContainer = <NativeContainer {...containerProps}><NativePositioned right={8} top="10%" /></NativeContainer>;
