import Grid from '../custom/Grid';
import {
  Box,
  Paper,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Typography from '@mui/material/Typography';
import { InfoOutlined } from '@mui/icons-material';
import FileCopyIcon from '@mui/icons-material/FileCopy';
import GitHubIcon from '@mui/icons-material/GitHub';
import LaunchIcon from '@mui/icons-material/Launch';
import React, { useMemo, useState } from 'react';
import { InfoDialogProps } from '../../common/info';
import clientDetect from '../../dist/clientDetect';
import {
  Alert,
  DialogActions,
  DialogContent,
  DialogDivider,
  DialogTitle,
} from '../custom/DialogComponents';
import survey from '../surveyLink.json';
import infoTextMarkdown from './info.md?raw';
import { MarkdownFromFile } from './MarkdownOverrides';

const dateTimeStamp = __BUILD_DATE__;
const GITSHA = __GIT_SHA__;

export default function InfoDialog({
  ctrl: [open, setOpen],
}: InfoDialogProps): React.JSX.Element {
  const [snackBarOpen, setSnackBarOpen] = useState(false);

  const handleClose = () => setOpen(false);

  // guard against null / undefined window
  const clientData = useMemo(() => clientDetect(window), []);

  const writeClientDataToClipboard = () => {
    const data = JSON.stringify(clientData);
    console.log(snackBarOpen);
    try {
      navigator.clipboard.writeText(data);
      setSnackBarOpen(true);
    } catch (e) {
      window.prompt('Auto copy to clipboard failed, please copy manually:', data);
    }
  };

  return (
    <Dialog onClose={handleClose} open={open}>
      <DialogTitle onClose={handleClose}>
        <InfoOutlined style={{ marginRight: 8 }} />
        About
      </DialogTitle>
      <DialogContent dividers>
        <Grid
          container
          justifyContent="center"
          style={{
            marginBottom: 16,
          }}
        >
          <Grid item>
            <Button
              color="primary"
              endIcon={<GitHubIcon />}
              startIcon={<LaunchIcon />}
              href="https://github.com/JMaio/mandelbrot-maps"
              target="_blank"
              rel="noopener"
            >
              View on GitHub
            </Button>
          </Grid>
        </Grid>

        <MarkdownFromFile f={infoTextMarkdown} />

        <DialogDivider />

        <Box style={{ display: 'flex' }}>
          <TableContainer
            component={Paper}
            style={{ width: 'auto', margin: 'auto', maxWidth: 460 }}
            // attempt to stop manual copying of the table
            onClick={writeClientDataToClipboard}
            // https://stackoverflow.com/a/46337736/9184658
            onContextMenu={(e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
              e.preventDefault();
              writeClientDataToClipboard();
            }}
          >
            <Table size="small" aria-label="a dense table">
              <TableHead>
                <TableRow>
                  <TableCell align="center" colSpan={2} variant="head">
                    Device properties
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {Object.entries(clientData).map(([k, v]) => (
                  <TableRow key={k}>
                    <TableCell style={{ userSelect: 'none' }}>{k}</TableCell>
                    <TableCell align="right" style={{ fontFamily: 'monospace' }}>
                      {String(v)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>

        <DialogDivider />

        <Box style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <Typography align="center" style={{ margin: 'auto' }}>
            Build
          </Typography>
          <Button
            color="primary"
            variant="outlined"
            startIcon={<LaunchIcon />}
            href={`https://github.com/JMaio/mandelbrot-maps/tree/${GITSHA}`}
            // href={`https://${process.env.REPOSITORY}/tree/${GITSHA}`}
            target="_blank"
            rel="noopener"
            style={{ margin: '8px 0' }}
          >
            {GITSHA}
          </Button>
          <code>{dateTimeStamp}</code>
        </Box>
      </DialogContent>

      <DialogActions>
        <Button
          onClick={() => {
            writeClientDataToClipboard();
          }}
          color="primary"
          variant="outlined"
          startIcon={<FileCopyIcon />}
        >
          Copy info
        </Button>
        <Snackbar
          open={snackBarOpen}
          autoHideDuration={5000}
          // clicking outside the snackbar would trigger close
          onClose={(e, reason) => {
            switch (reason) {
              case 'clickaway':
                // don't close the snackbar on clicking outside
                break;
              default:
                setSnackBarOpen(false);
            }
          }}
        >
          <Alert onClose={() => setSnackBarOpen(false)} severity="info">
            Device properties copied!
          </Alert>
        </Snackbar>
        <Button
          color="primary"
          variant="outlined"
          startIcon={<LaunchIcon />}
          href={survey.link}
          target="_blank"
          rel="noopener"
        >
          Feedback
        </Button>
      </DialogActions>
    </Dialog>
  );
}
