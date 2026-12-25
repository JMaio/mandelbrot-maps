import Grid from './components/custom/Grid';
import React, {
  RefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useSpring } from '@react-spring/web';
import './App.css';
import {
  currentLocation,
  useHashLocation,
  useHashNavigator,
  ViewerURLManager,
} from './common/routing';
import { settingsDefinitionsType } from './common/settings';
import {
  SpringAnimatedValueWithSetter,
  SpringControl,
  springControlKeys,
  ViewerControlSprings,
  ViewerLocation,
  ViewerRotationControl,
  ViewerXYControl,
  ViewerZoomControl,
  XYType,
} from './common/types';
import { useWindowSize, warpToPoint } from './common/utils';
import {
  deepZoomPrecision,
  defaultPrecision,
  PrecisionFormatter,
  springsConfigs,
  viewerOrigin,
} from './common/values';
import { AnimationStatus } from './components/tans_theorem/AnimationFinalCard';
import JuliaRenderer from './components/render/JuliaRenderer';
// import 'typeface-roboto';
import MandelbrotRenderer from './components/render/MandelbrotRenderer';
import MandelbrotRendererDeep from './components/render/MandelbrotRendererDeep';
import ViewChanger from './components/render/ViewChanger';
import {
  alignSets,
  findNearestMisiurewiczPoint,
  PreperiodicPoint,
  similarPoints,
} from './components/tans_theorem/tansTheoremUtils';
import MapMarkerManager from './components/tans_theorem/MapMarkerManager';
import { misiurewiczPairs } from './components/tans_theorem/MPoints';

const CoordinateInterface = React.lazy(() => import('./components/info/CoordinateInterface'));
const FirstTimeInfo = React.lazy(() => import('./components/info/FirstTimeInfo'));
const InfoDialog = React.lazy(() => import('./components/info/InfoDialog'));
const SettingsMenu = React.lazy(() => import('./components/settings/SettingsMenu'));
const NearestMisiurewiczCard = React.lazy(() => import('./components/tans_theorem/NearestMisiurewiczCard'));
const IntroDialog = React.lazy(() => import('./components/tans_theorem/IntroDialog'));
const TansTheoremProgressCard = React.lazy(() => import('./components/tans_theorem/TansTheoremProgressCard'));
const AnimationFinalCard = React.lazy(() => import('./components/tans_theorem/AnimationFinalCard'));

const MISIUREWICZ_POINTS: PreperiodicPoint[] = misiurewiczPairs
  .slice(0, 200)
  .map((p) => new PreperiodicPoint(p, p, false));

const defaultP: XYType = [-0.10109636384562218, +0.9562865108091414];
const defaultMisiurewiczPoint = new PreperiodicPoint(defaultP, defaultP, false);

const normaliseZoom = (z: number, point: PreperiodicPoint) => {
  return z / point.factorMagnitude;
};

function useInterval(callback: () => void, delay: number | null) {
  const savedCallback = useRef<(() => void) | null>(null);

  // Remember the latest callback.
  useEffect(() => {
    savedCallback.current = callback;
  });

  // Set up the interval.
  useEffect(() => {
    function tick() {
      if (typeof savedCallback?.current !== 'undefined') {
        savedCallback.current?.();
      }
    }

    if (delay !== null) {
      const id = setInterval(tick, delay);
      return () => clearInterval(id);
    }
  }, [delay]);
}

function App({ settings }: { settings: settingsDefinitionsType }): React.JSX.Element {
  // staged load: 0 fractals, 1 settings button, 2 minimaps, 3 idle preload
  // (docs/load-order.md)
  const [stage, setStage] = useState(0);
  useEffect(() => {
    const raf = requestAnimationFrame(() => setStage(1));
    const t = setTimeout(() => setStage(2), 350);
    const idle = window.requestIdleCallback?.(() => {
      setStage(3);
      void import('./components/settings/SettingsMenu');
      void import('./components/info/InfoDialog');
      void import('./components/info/FirstTimeInfo');
      void import('./components/tans_theorem/IntroDialog');
    }, { timeout: 2000 });
    return () => { cancelAnimationFrame(raf); clearTimeout(t); if (idle) window.cancelIdleCallback?.(idle); };
  }, []);
  const size = useWindowSize();
  const vertical = size.w < size.h;

  const DPR = window.devicePixelRatio;
  const currentDPR = settings.useDPR ? DPR : 1;

  // set application float precision based on whether deep zoom is enabled
  const [precision, setPrecision] = useState(defaultPrecision);
  const precisionFormatter = PrecisionFormatter(precision);

  // update the new precision
  useEffect(() => {
    setPrecision(settings.deepZoom ? deepZoomPrecision : defaultPrecision);
  }, [settings.deepZoom]);

  // if app is started with a hash location, assume
  // it should be the starting position
  // detects hash updates
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [loc, navigate] = useHashLocation();

  // non-reloading hash update
  const updateBrowserHash = useHashNavigator();

  // why is this a memo?
  // does making it a memo mean it won't slow down initial rendering?
  const urlManager = useMemo(() => new ViewerURLManager(), []);

  /**
   * generic callback.
   * called when the viewer has moved and the hash url needs to be updated
   */
  const updateHash = useCallback(
    (name: string, v: Partial<ViewerLocation>) => {
      // console.log('deepzoom:', settings.deepZoom);
      urlManager.updateViewer(name, v, precisionFormatter);
      const u = urlManager.asFullHashURL();
      // console.debug(`Updated # for ${name} => ${u}`);
      updateBrowserHash(u);
    },
    [precisionFormatter, updateBrowserHash, urlManager],
  );

  // The 'updateM' function makes the dependencies of useEffect Hook (at line 127) change on
  // every render. To fix this, wrap the definition of 'updateM' in its own useCallback() Hook
  // callbacks for springs to update url when animation stops
  // @react-spring/web onRest receives an AnimationResult, values in .value
  // (react-spring 8 passed the values directly)
  const updateM = useCallback(
    (result: { value: Partial<ViewerLocation> }) => updateHash('m', result.value),
    [updateHash],
  );
  const updateJ = useCallback(
    (result: { value: Partial<ViewerLocation> }) => updateHash('j', result.value),
    [updateHash],
  );

  const mandelbrotControls: ViewerControlSprings = {
    xyCtrl: useSpring<ViewerXYControl>(() => ({
      xy: viewerOrigin.xy,
      config: springsConfigs(precision).default.xyCtrl,
      onRest: updateM,
    })),

    zoomCtrl: useSpring<ViewerZoomControl>(() => ({
      z: viewerOrigin.z,
      minZoom: 0.5,
      // Numeric literals with absolute values equal to 2^53 or greater are too large
      // to be represented accurately as integers. [ts(80008)]
      maxZoom: 1e16,
      // 100_000_000_000_000_000,
      config: springsConfigs(precision).default.zoomCtrl,
      onRest: updateM,
    })),

    rotCtrl: useSpring<ViewerRotationControl>(() => ({
      theta: viewerOrigin.theta, // all angles in rad
      config: springsConfigs(precision).default.rotCtrl,
      onRest: updateM,
    })),
  };

  // make sure that the spring "onRest" is updated if the precision changes
  useEffect(() => {
    Object.entries(mandelbrotControls).forEach(
      ([k, [, set]]: [string, SpringAnimatedValueWithSetter<SpringControl>]) => {
        try {
          const key = k as springControlKeys;
          set({
            onRest: updateM,
            // hacky way to grab the config
            config: springsConfigs(precision).default[key],
          });
        } catch (error) {
          // guess not
        }
      },
    );
    // ficitly not adding mandelbrotControls to the deps list
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [precision, updateM]);

  const juliaControls: ViewerControlSprings = {
    xyCtrl: useSpring<ViewerXYControl>(() => ({
      xy: viewerOrigin.xy,
      config: springsConfigs(precision).default.xyCtrl,
      onRest: updateJ,
    })),

    zoomCtrl: useSpring<ViewerZoomControl>(() => ({
      z: viewerOrigin.z,
      minZoom: 0.5,
      maxZoom: 2000,
      config: springsConfigs(precision).default.zoomCtrl,
      onRest: updateJ,
    })),

    rotCtrl: useSpring<ViewerRotationControl>(() => ({
      theta: viewerOrigin.theta, // all angles in rad
      config: springsConfigs(precision).default.rotCtrl,
      onRest: updateJ,
    })),
  };

  useEffect(() => {
    // viewer should update if user goes back / forward on the page
    // parse current location after user change
    urlManager.updateFromURL();
    console.log(`Warping to requested url => ${currentLocation()}`);

    // warp to the newly parsed locations
    warpToPoint(mandelbrotControls, urlManager.vs['m'].v, precision);
    warpToPoint(juliaControls, urlManager.vs['j'].v, precision);
    // this update process should only trigger when the hash location changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loc]);

  const reset = () => {
    warpToPoint(mandelbrotControls, viewerOrigin, precision);
    warpToPoint(juliaControls, viewerOrigin, precision);
  };

  const [showInfo, setShowInfo] = useState(false);
  const toggleInfo = () => setShowInfo((i) => !i);

  const [openHelp, setOpenHelp] = useState(false);
  const toggleHelp = () => setOpenHelp((i) => !i);

  const [showTan, setShowTan] = useState(false);
  const toggleTan = () => {
    setShowTan(true);
    if (animationState !== AnimationStatus.INTRO)
      setAnimationState(AnimationStatus.SELECT_MANDELBROT_POINT);

    warpToPoint(mandelbrotControls, {
      xy: [0, 0],
      z: 0.5,
      theta: 0,
    });
    warpToPoint(juliaControls, {
      xy: [0, 0],
      z: 0.5,
      theta: 0,
    });
  };
  const handleQuit = () => setShowTan(false);

  // [showMandelbrot, showJulia]
  const [[showMandelbrot, showJulia], setViewerState] = useState<[boolean, boolean]>([
    true,
    true,
  ]);

  // const { settings } = useSettings();

  const [animationState, setAnimationState] = React.useState(AnimationStatus.INTRO);
  const [magnification, setMagnification] = React.useState<number>(1);
  const [mandelbrotPoints, setMandelbrotPoints] = useState(
    MISIUREWICZ_POINTS.sort((a, b) => a.factorMagnitude - b.factorMagnitude),
  );
  const [juliaPoints, setJuliaPoints] = useState(
    similarPoints(defaultMisiurewiczPoint, 4).sort(
      (a, b) => a.factorMagnitude - b.factorMagnitude,
    ),
  );
  const [focusedPointMandelbrot, setFocusedPointMandelbrot] = useState(
    defaultMisiurewiczPoint,
  );
  const [focusedPointJulia, setFocusedPointJulia] = useState(juliaPoints[0]);

  const [aspectRatio, setAspectRatio] = useState(1);
  const rendererRef: RefObject<HTMLDivElement | null> = useRef<HTMLDivElement>(null);

  const align = (z: number) => {
    setMagnification(z);
    alignSets(
      z,
      mandelbrotControls,
      juliaControls,
      focusedPointMandelbrot,
      focusedPointJulia,
      settings.rotateWhileZooming,
    );
  };

  const alignM = (z: number) => {
    const newMag = normaliseZoom(z, focusedPointJulia);
    align(newMag);
  };

  const alignJ = (z: number) => {
    const newMag = normaliseZoom(z, focusedPointMandelbrot);
    align(newMag);
  };

  const handleMisiurewiczPointSelection = useCallback((point: PreperiodicPoint): void => {
    const similars = similarPoints(point, 4).sort(
      (a, b) => a.factorMagnitude - b.factorMagnitude,
    );
    if (similars.length > 0) {
      setFocusedPointMandelbrot(point);
      setFocusedPointJulia(similars[0]);
      setJuliaPoints(similars);
    }
  }, []);

  const handleSimilarPointSelection = useCallback(
    (point: PreperiodicPoint): void => {
      setFocusedPointJulia(point);
    },
    [setFocusedPointJulia],
  );

  const handleReset = () => {
    setAnimationState(AnimationStatus.SELECT_MANDELBROT_POINT);
    setMagnification(1);
    warpToPoint(mandelbrotControls, {
      xy: focusedPointMandelbrot.point,
      z: focusedPointMandelbrot.factorMagnitude,
      theta: 0,
    });
    warpToPoint(juliaControls, {
      xy: [0, 0],
      z: 0.5,
      theta: 0,
    });
  };

  const updateAspectRatio = () => {
    if (showTan && rendererRef.current)
      setAspectRatio(rendererRef.current.offsetHeight / rendererRef.current.offsetWidth);
  };

  const updateMandelbrotPoints = () => {
    if (showTan && settings.shadeMisiurewiczDomains)
      setMandelbrotPoints([focusedPointMandelbrot]);
    else
      setMandelbrotPoints(
        MISIUREWICZ_POINTS.sort((a, b) => a.factorMagnitude - b.factorMagnitude),
      );
  };

  useInterval(updateAspectRatio, 1000);
  // we can't update the list when the setting is toggled, so manually check
  useInterval(updateMandelbrotPoints, 1000);

  const handleNearest = (xy: XYType) => {
    const mPoint = findNearestMisiurewiczPoint(xy, 10000);
    if (mPoint[0] !== 0 && mPoint[1] !== 0) {
      const p = new PreperiodicPoint(mPoint, mPoint, false);
      handleMisiurewiczPointSelection(p);
    }
  };

  return (
    <>
      <Grid container>
        <Grid
          item
          container
          direction={vertical ? 'column-reverse' : 'row'}
          alignItems={vertical ? 'flex-end' : 'flex-start'}
          justifyContent="center"
          className="fullSize"
          style={{
            position: 'absolute',
          }}
        >
          <React.Suspense fallback={null}><CoordinateInterface
            show={settings.showCoordinates}
            mandelbrot={mandelbrotControls}
            precision={precision}
            precisionFormatter={precisionFormatter}
          /></React.Suspense>
          {showTan ? (
            <div
              style={{
                zIndex: 2,
                position: 'absolute',
                left: 0,
                top: 0,
              }}
            >
              <React.Suspense fallback={null}><IntroDialog
                show={animationState === AnimationStatus.INTRO}
                handleGo={() => {
                  setAnimationState(AnimationStatus.SELECT_MANDELBROT_POINT);
                }}
                handleQuit={handleQuit}
              /></React.Suspense>
              {[
                AnimationStatus.SELECT_MANDELBROT_POINT,
                AnimationStatus.SELECT_JULIA_POINT,
                AnimationStatus.ZOOM_M,
                AnimationStatus.ZOOM_J,
                AnimationStatus.ROTATE_M,
                AnimationStatus.ROTATE_J,
              ].includes(animationState) ? (
                <React.Suspense fallback={null}><TansTheoremProgressCard
                  handleQuit={handleQuit}
                  mandelbrotControls={mandelbrotControls}
                  juliaControls={juliaControls}
                  animationState={animationState}
                  setAnimationState={setAnimationState}
                  focusedPointMandelbrot={focusedPointMandelbrot}
                  focusedPointJulia={focusedPointJulia}
                  pointsMandelbrot={mandelbrotPoints}
                  pointsJulia={juliaPoints}
                  handlePointSelectionMandelbrot={(c) => {
                    handleMisiurewiczPointSelection(c);
                    warpToPoint(mandelbrotControls, {
                      xy: c.point,
                      z: c.factorMagnitude,
                      theta: 0,
                    });
                  }}
                  handlePointSelectionJulia={handleSimilarPointSelection}
                /></React.Suspense>
              ) : null}
              <React.Suspense fallback={null}><AnimationFinalCard
                focusedPointMandelbrot={focusedPointMandelbrot}
                magnification={magnification}
                rotateWhileZooming={settings.rotateWhileZooming}
                show={animationState === AnimationStatus.PLAY}
                handleQuit={handleReset}
                handleGo={() => {
                  return;
                }}
              /></React.Suspense>
              {settings.shadeMisiurewiczDomains &&
              animationState === AnimationStatus.SELECT_MANDELBROT_POINT ? (
                <React.Suspense fallback={null}><NearestMisiurewiczCard
                  onClick={() =>
                    handleNearest(mandelbrotControls.xyCtrl[0].xy.get())
                  }
                /></React.Suspense>
              ) : null}
            </div>
          ) : null}
          <Grid
            item
            xs
            className="renderer"
            style={{
              // flex-grow takes up more space in a ratio format
              flexGrow: showMandelbrot ? 1 : 0, // percentFlex.m.interpolate((x) => x),
              position: 'relative',
            }}
            ref={rendererRef}
          >
            <MapMarkerManager
              show={showTan && animationState === AnimationStatus.SELECT_MANDELBROT_POINT}
              viewerControls={mandelbrotControls}
              focusedPoint={focusedPointMandelbrot}
              setter={handleMisiurewiczPointSelection}
              aspectRatio={aspectRatio}
              points={mandelbrotPoints}
            />
            {settings.deepZoom ? (
              <MandelbrotRendererDeep
                animationState={animationState}
                align={alignJ}
                controls={mandelbrotControls}
                DPR={currentDPR}
                precision={precision}
                showTan={showTan}
                {...settings}
              />
            ) : (
              <MandelbrotRenderer
                animationState={animationState}
                align={alignJ}
                controls={mandelbrotControls}
                DPR={currentDPR}
                precision={precision}
                showTan={showTan}
                {...settings}
              />
            )}
          </Grid>

          <Grid item style={{ width: 0, height: 0, zIndex: 3 }}>
            <ViewChanger vertical={vertical} changeFunc={setViewerState} />
          </Grid>

          <Grid
            item
            xs
            className="renderer"
            style={{
              // flex-grow takes up more space in a ratio format
              flexGrow: showJulia ? 1 : 0, // percentFlex.j.interpolate((x) => x),
              position: 'relative',
            }}
          >
            <MapMarkerManager
              show={showTan && animationState === AnimationStatus.SELECT_JULIA_POINT}
              viewerControls={juliaControls}
              focusedPoint={focusedPointJulia}
              setter={handleSimilarPointSelection}
              aspectRatio={aspectRatio}
              points={juliaPoints}
            />
            <JuliaRenderer
              animationState={animationState}
              align={alignM}
              c={mandelbrotControls.xyCtrl[0].xy}
              controls={juliaControls}
              DPR={currentDPR}
              precision={precision}
              {...settings}
            />
          </Grid>

          {/* Settings menu uses SettingsContext so must be within provider */}
          {stage >= 1 && (<div className="fade-in"><React.Suspense fallback={null}><SettingsMenu
            reset={reset}
            toggleInfo={toggleInfo}
            toggleTan={toggleTan}
            helpState={[openHelp, toggleHelp]}
          /></React.Suspense></div>)}
        </Grid>
      </Grid>
      <React.Suspense fallback={null}><InfoDialog ctrl={[showInfo, setShowInfo]} /></React.Suspense>

      {/* FirstTimeInfo requires access to settings */}
      <React.Suspense fallback={null}><FirstTimeInfo ctrl={[openHelp, toggleHelp]} /></React.Suspense>
    </>
  );
}

export default App;
