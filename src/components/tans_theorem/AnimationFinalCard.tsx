import React from 'react';
import { AnimationFinalCardProps } from '../../common/tans';
import { Card, Button, Typography, Box } from '@mui/material';
import { KeyboardArrowLeft } from '@mui/icons-material';
import SelfSimilaritySlider from './SelfSimilaritySlider';

const AnimationFinalCard = (props: AnimationFinalCardProps): React.JSX.Element => {
  return (
    <>
      {props.show ? (
        <Card
          style={{
            zIndex: 100,
            display: 'flex',
            flexDirection: 'column',
            flexShrink: 1,
            fontSize: '0.8rem',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              flexShrink: 1,
            }}
          >
            <Button onClick={props.handleQuit}>
              <KeyboardArrowLeft />
              Back
            </Button>
            <div style={{ padding: 8, marginLeft: 12 }}>
              <Typography gutterBottom>
                You are now free to continue magnifying.
              </Typography>
              <Typography gutterBottom>
                <Box sx={{ fontWeight: 700, margin: 0, textAlign: 'left' }}>
                  higher magnification &#8594; stronger similarity
                </Box>
              </Typography>
            </div>
          </div>
          {props.rotateWhileZooming ? (
            <SelfSimilaritySlider
              focusedPointMandelbrot={props.focusedPointMandelbrot}
              magnification={props.magnification}
            />
          ) : null}
        </Card>
      ) : null}
    </>
  );
};

export default AnimationFinalCard;
