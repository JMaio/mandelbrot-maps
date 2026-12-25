import { act } from 'react';
import { createRoot } from 'react-dom/client';

import InfoDialog from '../components/info/InfoDialog';

it('Info Dialog: renders without crashing', () => {
  const div = document.createElement('div');
  const root = createRoot(div);
  act(() => root.render(<InfoDialog ctrl={[true, () => {}]} />));
  act(() => root.unmount());
});
