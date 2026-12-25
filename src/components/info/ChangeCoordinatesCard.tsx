import Grid from '../custom/Grid';
import { Button, Card, TextField } from '@mui/material';
import React, { useState } from 'react';
import { ChangeCoordinatesCardProps } from '../../common/info';
import { warpToPoint } from '../../common/utils';
import { defaultMandelbrotStart } from '../../common/values';

const ChangeCoordinatesCard = ({
  precision,
  ...props
}: ChangeCoordinatesCardProps): React.JSX.Element => {
  const [xy, setXY] = useState(defaultMandelbrotStart.xy);
  const [x, y] = xy;
  const [zoom, setZoom] = useState(defaultMandelbrotStart.z);
  const [theta, setTheta] = useState(defaultMandelbrotStart.theta);

  return (
    <Card
      style={{
        width: 180,
        zIndex: 1300,
        position: 'relative',
        padding: 16,
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 1,
        // borderRadius: 100,
      }}
    >
      <Grid container direction="column" spacing={2}>
        <TextField
          size="small" variant="standard" fullWidth
          onChange={(e) => setXY(([x, y]) => [Number(e.target.value), y])}
          type="number"
          defaultValue={x}
          slotProps={{ htmlInput: { step: 0.01 } }}
          label="x"
        />
        <TextField
          size="small" variant="standard" fullWidth
          onChange={(e) => setXY(([x, y]) => [x, Number(e.target.value)])}
          type="number"
          defaultValue={y}
          slotProps={{ htmlInput: { step: 0.01 } }}
          label="y"
        />
        <Grid container direction="row" spacing={2}>
          <Grid item xs>
          <TextField
            size="small" variant="standard" fullWidth
            onChange={(e) => setZoom(Number(e.target.value))}
            type="number"
            defaultValue={zoom}
            slotProps={{ htmlInput: { min: 0 } }}
            label="zoom"
          />
          </Grid>
          <Grid item xs>
          <TextField
            size="small" variant="standard" fullWidth
            onChange={(e) => setTheta(Number(e.target.value))}
            type="number"
            defaultValue={theta}
            slotProps={{ htmlInput: { step: 0.1 } }}
            label="theta"
          />
          </Grid>
        </Grid>
        <Button
          style={{ marginTop: 12 }}
          onClick={() =>
            warpToPoint(props.mandelbrot, { xy: xy, z: zoom, theta: theta }, precision)
          }
        >
          Go
        </Button>
      </Grid>
    </Card>
  );
};

export default ChangeCoordinatesCard;
