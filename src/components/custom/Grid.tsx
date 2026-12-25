import { Box } from '@mui/material';
import React, { CSSProperties, forwardRef, ReactNode } from 'react';

/**
 * Minimal replacement for the MUI v4 Grid API (container/item/xs/sm)
 * removed in MUI v6+. Flexbox based; preserves existing layouts.
 */
export interface GridProps {
  container?: boolean;
  item?: boolean;
  xs?: boolean | number;
  sm?: boolean | number;
  direction?: CSSProperties['flexDirection'];
  justifyContent?: CSSProperties['justifyContent'];
  alignItems?: CSSProperties['alignItems'];
  spacing?: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

const basis = (v?: boolean | number): string | undefined =>
  typeof v === 'number' ? `${(v / 12) * 100}%` : undefined;

const Grid = forwardRef<HTMLDivElement, GridProps>(function Grid(
  {
    container,
    item,
    xs,
    sm,
    direction,
    justifyContent,
    alignItems,
    spacing,
    className,
    style,
    children,
  },
  ref,
) {
  return (
    <Box
      ref={ref}
      className={className}
      style={style}
      sx={{
        ...(container
          ? {
              display: 'flex',
              flexWrap: 'wrap',
              flexDirection: direction ?? 'row',
              justifyContent,
              alignItems,
              ...(spacing ? { gap: spacing } : {}),
            }
          : {}),
        ...(item
          ? {
              ...(xs === true
                ? { flexGrow: 1, flexBasis: 0 }
                : basis(xs)
                  ? { flexBasis: basis(xs), maxWidth: basis(xs) }
                  : {}),
              ...(basis(sm)
                ? {
                    '@media (min-width:600px)': {
                      flexBasis: basis(sm),
                      maxWidth: basis(sm),
                    },
                  }
                : {}),
            }
          : {}),
      }}
    >
      {children}
    </Box>
  );
});

export default Grid;
