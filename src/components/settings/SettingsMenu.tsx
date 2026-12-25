import Grid from '../custom/Grid';
import {
  Backdrop,
  Divider,
  Fab,
  FormControlLabel,
  FormGroup,
  Popover,
  Typography,
} from '@mui/material';
import Button from '@mui/material/Button';
import {
  HelpOutlined,
  InfoOutlined,
  MyLocationOutlined,
  SettingsOutlined,
  SvgIconComponent,
} from '@mui/icons-material';
import SettingsIcon from '@mui/icons-material/Settings';
import CompareIcon from '@mui/icons-material/Compare';
import React, { useState } from 'react';
import { SettingsMenuProps, settingsWidgetType } from '../../common/settings';
// react-colorful requires style imports
// import 'react-colorful/dist/index.css';
import '../../css/react-colorful.css';
import { contrastBoxShadow } from '../../theme/theme';
import { SettingsContext } from './SettingsContext';
import { getSettingsWidgetsGrouping } from './SettingsDefinitions';

export const GroupDivider = (): React.JSX.Element => (
  <Divider style={{ marginTop: 6, marginBottom: 8 }} />
);
export const GroupTitle = (props: {
  title: string;
  icon: SvgIconComponent;
}): React.JSX.Element => (
  <Grid container alignItems="center" justifyContent="center" spacing={1}>
    {/* remove margin to center based only on text and not icon (not ideal) */}
    <Grid item style={{ marginLeft: -24 }}>
      <props.icon color="primary" fontSize="small" />
    </Grid>
    <Grid item>
      <Typography color="primary" variant="button" style={{ fontSize: 14 }}>
        {props.title}
      </Typography>
    </Grid>
  </Grid>
);

export const SettingsMenuButton = ({
  onClick,
  displayOnly = false,
}: {
  onClick: (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => void;
  displayOnly?: boolean;
}): React.JSX.Element => {

  return (
    <Fab
      aria-controls="menu"
      aria-haspopup="true"
      aria-label="settings"
      size="small"
      onClick={onClick}
      sx={{ boxShadow: contrastBoxShadow }}
    >
      <SettingsIcon className="rotate-center" />
    </Fab>
  );
};

export const SettingsHelpButton = ({
  onClick,
}: {
  onClick: (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => void;
}): React.JSX.Element => (
  <Button size="small" color="primary" startIcon={<HelpOutlined />} onClick={onClick}>
    Help
  </Button>
);

export default function SettingsMenu(props: SettingsMenuProps): React.JSX.Element {
  const [helpOpen, setHelpOpen] = props.helpState;

  const [anchorEl, setAnchorEl] = useState<EventTarget & HTMLButtonElement>();

  const ResetButton = () => (
    <Button
      startIcon={<MyLocationOutlined />}
      color="secondary"
      aria-controls="reset"
      onClick={() => {
        // eslint-disable-next-line react/prop-types
        props.reset();
        setAnchorEl(undefined);
      }}
    >
      Reset
    </Button>
  );
  const AboutButton = () => (
    <Button
      startIcon={<InfoOutlined />}
      color="primary"
      aria-controls="about"
      onClick={() => {
        // eslint-disable-next-line react/prop-types
        props.toggleInfo();
        setAnchorEl(undefined);
      }}
    >
      About
    </Button>
  );

  const TanButton = () => (
    <Button
      startIcon={<CompareIcon />}
      color="primary"
      aria-controls="tan"
      onClick={() => {
        // eslint-disable-next-line react/prop-types
        props.toggleTan();
        setAnchorEl(undefined);
      }}
    >
      Explore Tan&apos;s theorem
    </Button>
  );

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 16,
        right: 16,
        display: 'flex',
        flexDirection: 'column',
        zIndex: 2,
      }}
    >
      <SettingsMenuButton onClick={(e) => setAnchorEl(e.currentTarget)} />

      <Backdrop open={Boolean(anchorEl)}>
        <Popover
          id="menu"
          anchorEl={anchorEl}
          keepMounted
          open={Boolean(anchorEl)}
          onClose={() => setAnchorEl(undefined)}
          anchorOrigin={{
            horizontal: 'right',
            vertical: 'bottom',
          }}
          transformOrigin={{
            vertical: 'bottom',
            horizontal: 'right',
          }}
          style={{ userSelect: 'none' }}
        >
          <Grid container direction="column" style={{ padding: '18px 22px' }}>
            <Grid
              item
              container
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              style={{ padding: '2px 0' }}
            >
              {/* https://stackoverflow.com/a/51970114/9184658 */}
              <Grid item xs container direction="row" alignItems="center">
                <Grid item>
                  <SettingsOutlined
                    className="rotate-center"
                    style={{ marginRight: 4 }}
                  />
                </Grid>
                <Grid item>
                  <Typography variant="h1" style={{ fontSize: 20 }}>
                    Settings
                  </Typography>
                </Grid>
              </Grid>
              <Grid item>
                <SettingsHelpButton onClick={setHelpOpen} />
              </Grid>
            </Grid>
            <SettingsContext.Consumer>
              {({ setSettings, settingsWidgets }) =>
                getSettingsWidgetsGrouping(settingsWidgets).map((g) => (
                  <Grid item key={g.name}>
                    <GroupDivider />
                    <GroupTitle icon={g.icon} title={g.name} />
                    <FormGroup>
                      {Object.entries(g.widgets).map(([k, widgetUnchecked]) => {
                        const {
                          helptext,
                          control,
                          value,
                          ...widget
                        } = widgetUnchecked as settingsWidgetType;

                        // Wire onChange (and value, for the slider) onto the
                        // control itself. FormControlLabel's onChange only
                        // receives the event, so the slider's numeric value
                        // was lost and maxI became the event object (-> 0).
                        const handleChange = (...e: unknown[]) => {
                          if (helpOpen) {
                            /** help is open - do nothing, otherwise there may
                             * be an infinite update loop in the iteration or
                             * colour selectors
                             */
                            return;
                          }
                          const [first, second] = e;
                          const val =
                            second !== undefined
                              ? second // Switch/Slider: (event, value)
                              : (first as { target?: { type?: string; checked?: boolean } })
                                    ?.target?.type === 'checkbox'
                                ? (first as { target: { checked: boolean } }).target.checked
                                : first; // colour picker: (color)
                          console.debug(`${k} ->`, val);
                          setSettings((prevState) => ({
                            ...prevState,
                            [k]: val,
                          }));
                        };

                        return (
                          <FormControlLabel
                            key={`${k}-control`}
                            {...widget}
                            control={React.cloneElement(
                              control as React.ReactElement<Record<string, unknown>>,
                              {
                                ...(k === 'maxI' ? { value } : {}),
                                onChange: handleChange,
                              },
                            )}
                          />
                        );
                      })}
                    </FormGroup>
                  </Grid>
                ))
              }
            </SettingsContext.Consumer>

            <GroupDivider />

            <Grid
              container
              direction="column"
              justifyContent="space-between"
              // alignItems="stretch"
              spacing={1}
            >
              <Grid item container direction="row" justifyContent="space-around">
                <Grid item>
                  <ResetButton />
                </Grid>
                <Grid item>
                  <AboutButton />
                </Grid>
              </Grid>
              <Grid item container direction="row" justifyContent="space-around">
                <Grid item>
                  <TanButton />
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </Popover>
      </Backdrop>
    </div>
  );
}
