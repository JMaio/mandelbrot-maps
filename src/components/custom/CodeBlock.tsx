import { Box } from '@mui/material';
import React, { ReactNode } from 'react';

export const CodeBlock = ({ children }: { children?: ReactNode }): React.JSX.Element => {
  return (
    <Box
      component="pre"
      sx={(theme) => ({
        backgroundColor: theme.palette.grey[300],
        padding: '8px 12px',
        borderRadius: theme.shape.borderRadius,
      })}
    >
      <code>{children}</code>
    </Box>
  );
};
