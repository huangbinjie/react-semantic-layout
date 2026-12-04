import { Grid, Wrap as WebWrap } from 'react-semantic-layout/web';
import { Grid as NativeGrid, Wrap as NativeWrap, type WrapProps } from 'react-semantic-layout/native';

const props: WrapProps = { direction: 'column', spacing: 8, runSpacing: 12 };

export const native = <NativeWrap {...props} />;
export const web = <WebWrap direction="column" spacing="1rem" />;
const gridProps = { direction: 'row', crossAxisCount: 2, crossAxisSpacing: 8, mainAxisSpacing: 12, mainAxisExtent: 80 } as const;
export const grid = <Grid {...gridProps} />;
export const nativeGrid = <NativeGrid {...gridProps} />;
