import React from 'react';
import { Fab } from '@mui/material';

export default function TransparentFab(props) {
  const { children, ...p } = props;
  return (
    <Fab
      style={{
        backgroundColor: 'transparent',
        boxShadow: 'none',
      }}
      {...p}
    >
      {children}
    </Fab>
  );
}
