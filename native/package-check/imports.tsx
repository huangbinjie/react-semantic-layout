import { Grid, Wrap as WebWrap } from 'react-semantic-layout/web';
import { Wrap as NativeWrap, type WrapProps } from 'react-semantic-layout/native';

const props: WrapProps = { direction: 'column', spacing: 8, runSpacing: 12 };

export const native = <NativeWrap {...props} />;
export const web = <WebWrap direction="column" spacing="1rem" />;
export const grid = <Grid crossAxisCount={2} mainAxisExtent={80} />;
