import { Button, ButtonGroup } from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import React from 'react';
import { ViewChangerProps } from '../../common/render';

export default function ViewChanger({
  vertical,
  changeFunc,
  displayOnly = false,
}: ViewChangerProps): React.JSX.Element {
  // const { vertical, changeFunc, debug, percentFlex } = props;

  const mButton = (
    <Button
      sx={{ padding: '4px' }}
      onClick={() => {
        // console.log('julia (up / right)');
        // always show mandelbrot
        // show julia if (self) hidden, otherwise hide it
        // [true, true] => [true, false]
        // [false, true] => [true, true]
        changeFunc(([m, j]: boolean[]) => [true, !m]);
      }}
    >
      {vertical ? <KeyboardArrowUpIcon /> : <KeyboardArrowRightIcon />}
    </Button>
  );
  const jButton = (
    <Button
      sx={{ padding: '4px' }}
      onClick={() => {
        // console.log('mandelbrot (down / left)');
        // [true, true] => [false, true]
        // [true, false] => [true, true]
        changeFunc(([m, j]: boolean[]) => [!j, true]);
      }}
    >
      {vertical ? <KeyboardArrowDownIcon /> : <KeyboardArrowLeftIcon />}
    </Button>
  );

  return (
    <ButtonGroup
      orientation={vertical ? 'vertical' : 'horizontal'}
      variant="contained"
      style={
        displayOnly
          ? { margin: '8px 16px' }
          : {
              transform: vertical ? `translate(-100%, -50%)` : `translate(-50%, 0%)`, // original
              // top margin must be large to clear FPS widget
              marginTop: vertical ? 0 : 48,
              // left margin must be large (and negative) to clear the settings button
              marginLeft: vertical ? -72 : 0,
            }
      }
    >
      {vertical ? mButton : jButton}
      {vertical ? jButton : mButton}
    </ButtonGroup>
  );
}
