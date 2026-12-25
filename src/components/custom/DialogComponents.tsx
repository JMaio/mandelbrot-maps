import { Divider, IconButton, styled, Typography } from '@mui/material';
import MuiDialogActions from '@mui/material/DialogActions';
import MuiDialogContent from '@mui/material/DialogContent';
import MuiDialogTitle from '@mui/material/DialogTitle';
import CloseIcon from '@mui/icons-material/Close';
import MuiAlert, { AlertProps } from '@mui/material/Alert';
import React, { PropsWithChildren } from 'react';
import MandelbrotMapsLogo from '../../img/logo-192.png';

const StyledDialogTitle = styled(MuiDialogTitle)(({ theme }) => ({
  margin: 0,
  padding: theme.spacing(1),
  display: 'flex',
  flexDirection: 'row',
  '& .dialog-logo': {
    marginTop: 'auto',
    marginBottom: 'auto',
    height: 48,
  },
  '& .dialog-title-text': {
    fontSize: 24,
    margin: 'auto 16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexGrow: 1,
  },
}));

export interface DialogTitleProps extends PropsWithChildren {
  onClose: () => void;
  id?: string;
}

export const DialogTitle = ({ children, onClose, ...other }: DialogTitleProps) => {
  return (
    <StyledDialogTitle {...other}>
      <img src={MandelbrotMapsLogo} alt="Mandelbrot Maps logo" className="dialog-logo" />
      <Typography variant="h1" align="center" className="dialog-title-text">
        {children}
      </Typography>
      {onClose ? (
        <IconButton aria-label="close" color="secondary" onClick={onClose} size="large">
          <CloseIcon />
        </IconButton>
      ) : null}
    </StyledDialogTitle>
  );
};

export const DialogContent = styled(MuiDialogContent)(({ theme }) => ({
  padding: theme.spacing(1.5),
  [theme.breakpoints.up('sm')]: {
    padding: theme.spacing(3),
  },
}));

export const DialogActions = styled(MuiDialogActions)(({ theme }) => ({
  margin: 0,
  padding: theme.spacing(1),
}));

export const DialogDivider = (): React.JSX.Element => (
  <Divider style={{ marginTop: 20, marginBottom: 20 }} />
);

export const Alert = (props: AlertProps): React.JSX.Element => (
  <MuiAlert elevation={6} variant="filled" {...props} />
);
