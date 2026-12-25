import { Button, Snackbar } from '@mui/material';
import Alert from '@mui/material/Alert';
import React, { FC } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';

const ServiceWorkerWrapper: FC = () => {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(swUrl, registration) {
      console.log('Service worker registered:', swUrl, registration);
    },
    onRegisterError(error) {
      console.error('Service worker registration failed:', error);
    },
  });

  const reloadPage = () => {
    setNeedRefresh(false);
    updateServiceWorker(true);
  };

  return (
    <Snackbar open={needRefresh} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
      <Alert
        severity="info"
        action={
          <Button color="inherit" variant="outlined" size="small" onClick={reloadPage}>
            Update
          </Button>
        }
      >
        A new version is available!
      </Alert>
    </Snackbar>
  );
};

export default ServiceWorkerWrapper;
