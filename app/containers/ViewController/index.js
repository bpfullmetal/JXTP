/**
 *
 * View Controller
 *
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Dimensions,
  Image,
  InteractionManager,
  View,
  TouchableWithoutFeedback,
  SafeAreaView,
  Text,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { launchImageLibrary } from 'react-native-image-picker';
import ViewShot from 'react-native-view-shot';
import * as RNFS from '@dr.pogodin/react-native-fs';
import AsyncStorage from '@react-native-async-storage/async-storage';

import BlendLayerControls from './BlendLayerControls';
import BlendModesList, { BLEND_MODE_TYPES, MIX_BLEND_MODES } from './BlendModesList';
import CameraPreview, {
  CAMERA_TYPE,
  FLASH_IMAGES,
  FLASH_TYPE,
  useCameraAvailability,
} from './CameraPreview';
import DeleteLayerConfirmModal from './DeleteLayerConfirmModal';
import EyeOutlineIcon from './EyeOutlineIcon';
import TrashOutlineIcon from './TrashOutlineIcon';
import FooterCircleTextButton from './FooterCircleTextButton';
import AddAnotherTutorial from './AddAnotherTutorial';
import PreviewTutorial from './PreviewTutorial';
import ShootTutorial from './ShootTutorial';
import PositionLayerHint from './PositionLayerHint';
import ImageLayerControls from './ImageLayerControls';
import ImagePreview from './ImagePreview';
import LayerStackPreview from './LayerStackPreview';
import MixBlendImagePreview from './MixBlendImagePreview';
import ProjectRatioSelector from './ProjectRatioSelector';
import SharePreviewModal from './SharePreviewModal';
import { CanvasLayoutProvider } from './CanvasLayoutContext';
import images from 'images';
import { styles } from './styles';
import { addNewImage, updateControlImage } from './actions';
import { buildGalleryDestPath, ensureGalleryDir, toGalleryStoragePath } from 'utils/galleryStorage';
import { saveImageToPhotoLibrary } from 'utils/saveToPhotoLibrary';
import {
  CAMERA_MERGED_OVERLAY_TRANSPARENCY,
  DEFAULT_FIRST_IMAGE_TRANSPARENCY,
  DEFAULT_NEW_IMAGE_TRANSPARENCY,
  applyLayerUriAtIndex,
  buildDisplayLayerStack,
  buildLayerStack,
  getNewImageTransparency,
  getNewLayerIndex,
  getOriginLayerIndex,
  hasLayerUnderNewCapture,
  LIVE_PREVIEW_OPACITY_STEP,
  MAX_PROJECT_LAYERS,
  MAX_PROJECT_LAYERS_MESSAGE,
  SKIP_DELETE_LAYER_CONFIRM_KEY,
  CAMERA_CAPTURE_QUALITY,
  EXPORT_JPEG_QUALITY,
  GALLERY_PICKER_QUALITY,
} from './constants';
import {
  computePreviewSize,
  computeExportSize,
  LAYER_THUMBNAIL_ROW_RESERVE,
  shouldPlaceThumbnailsBesidePreview,
  shouldPlaceBlendModesBesidePreview,
  BLEND_MODE_COLUMN_RESERVE,
  DEFAULT_PROJECT_RATIO_ID,
  getProjectRatioAspect,
} from './previewLayout';

const deviceWitdh = Dimensions.get('window').width;
const isSmallDevice = Dimensions.get('window').height < 800;

const galleryDirPath = RNFS.DocumentDirectoryPath + '/jxtp/';

export const CONTROL_STEP = {
  HOME: '1-Home',
  ADDJUST: '2-JustAPose',
  ROTATE: '3-Rotate',
  PREVIEW: '4-Preview',
  BLENDANDSAVE: '5-BlendAndSave',
  DONE: '6-Done',
  SHARE: '7-Share',
};

export function Header({
  showCameraControls = false,
  showCameraFlip = true,
  showCancelButton = false,
  showCounter = true,
  lightGreyBackground = false,
  compact = false,
  flashType,
  onFlashPress,
  onCameraFlipPress,
  onCancelPress,
  leftNavLabel,
  rightNavLabel,
  onLeftNavPress,
  onRightNavPress,
  showHelpButton = false,
  onHelpPress,
}) {
  if (compact) {
    return (
      <View style={[styles.headerLightGrey, styles.headerCompact]}>
        <Image source={images.logo} resizeMode="contain" style={styles.logoHeaderCompact} />
      </View>
    );
  }

  return (
    <View style={lightGreyBackground ? styles.headerLightGrey : null}>
      <View style={styles.headerRow}>
        <View style={styles.headerLogoLayer} pointerEvents="none">
          <Image source={images.logo} resizeMode="contain" style={styles.logoHeader} />
        </View>
        <View style={[styles.headerSide, styles.headerSideLeft]}>
          {showCancelButton ? (
            <TouchableOpacity onPress={onCancelPress} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Text style={styles.headerNavText}>CANCEL</Text>
            </TouchableOpacity>
          ) : showHelpButton ? (
            <TouchableOpacity
              onPress={onHelpPress}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityLabel="Tips and tricks"
              accessibilityRole="button">
              <View style={styles.headerHelpButton}>
                <Text style={styles.headerHelpButtonText}>?</Text>
              </View>
            </TouchableOpacity>
          ) : (
            leftNavLabel && (
              <TouchableOpacity onPress={onLeftNavPress} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Text style={styles.headerNavText}>{leftNavLabel}</Text>
              </TouchableOpacity>
            )
          )}
        </View>
        <View style={[styles.headerSide, styles.headerSideRight]}>
          {showCameraControls && (
            <View style={styles.headerCameraControls}>
              <TouchableWithoutFeedback onPress={onFlashPress}>
                <Image source={FLASH_IMAGES[flashType]} resizeMode="contain" style={styles.flashType} />
              </TouchableWithoutFeedback>
              {showCameraFlip && (
                <TouchableWithoutFeedback onPress={onCameraFlipPress}>
                  <Image
                    source={images.flip}
                    resizeMode="contain"
                    style={[styles.cameraType, styles.headerCameraControlFlip]}
                  />
                </TouchableWithoutFeedback>
              )}
            </View>
          )}
          {rightNavLabel && (
            <TouchableOpacity onPress={onRightNavPress} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Text style={styles.headerNavText}>{rightNavLabel}</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
      {showCounter && <Image source={images.counter} resizeMode="contain" style={styles.counter} />}
    </View>
  );
}

export function HeaderSafeArea(props) {
  return (
    <SafeAreaView style={styles.headerSafeArea}>
      <Header lightGreyBackground {...props} />
    </SafeAreaView>
  );
}

function FooterShutterButton({ useAddVariant = false, onPress }) {
  return (
    <View style={styles.footerCameraColumn}>
      <TouchableWithoutFeedback onPress={onPress}>
        <Image
          source={useAddVariant ? images.buttonCameraAdd : images.buttonCamera}
          resizeMode="contain"
          style={styles.cameraImage}
        />
      </TouchableWithoutFeedback>
    </View>
  );
}

function FooterRotateButton({ onPress }) {
  return (
    <View style={styles.footerBtnWrapper}>
      <TouchableWithoutFeedback onPress={onPress}>
        <Image source={images.rotate} resizeMode="contain" style={styles.rotateImage} />
      </TouchableWithoutFeedback>
    </View>
  );
}

export function ViewController(props) {
  const navigation = useNavigation();
  const emptyImage = {
    rotate: 0,
    transparency: 1,
    uri: '',
    hidden: false,
  };
  const defaultControlTooltipInfo = {
    addAnother: false,
    saveit: false,
    tutShoot: false,
  };

  // Global
  const [currentControlStep, setCurrentControlStep] = useState(CONTROL_STEP.ADDJUST);
  const [previewControlStep, setPreviewControlStep] = useState(CONTROL_STEP.HOME);
  const [mixedImage, setMixedImage] = useState({ ...emptyImage });
  const [mixedOriginImages, setMixedOriginImages] = useState([]);
  /** Individual layers for the blend screen (camera overlay uses a separate composite). */
  const [blendLayerStack, setBlendLayerStack] = useState([]);
  const [isMergingLayersForCamera, setIsMergingLayersForCamera] = useState(false);
  const [controlTooltipInfo, setControlTooltipInfo] = useState({ ...defaultControlTooltipInfo });
  const [extractMixedImageEnabled, setExtractMixedImageEnabled] = useState(false);
  const [blendSaveRequestId, setBlendSaveRequestId] = useState(0);
  const [extractNewImageEnabled, setExtractNewImageEnabled] = useState(false);
  const [extractNewImageFinished, setExtractNewImageFinished] = useState(false);
  const [extractOriginImageEnabled, setExtractOriginImageEnabled] = useState(false);
  const [extractOriginImageFinished, setExtractOriginImageFinished] = useState(false);
  const [takingPicture, setTakingPicture] = useState(false); // in taking a picture
  const [selectedLayer, setSelectedLayer] = useState('layer-1');
  const [deleteLayerConfirmVisible, setDeleteLayerConfirmVisible] = useState(false);
  const [pendingDeleteLayerIndex, setPendingDeleteLayerIndex] = useState(null);
  const [skipDeleteLayerConfirm, setSkipDeleteLayerConfirm] = useState(false);
  // Footer Control Buttons
  const [footerLeftBtnImg, setFooterLeftBtnImg] = useState(images.buttonCancel);
  const [footerRightBtnImg, setFooterRightBtnImg] = useState(images.buttonUpload);
  const [blendMode, setBlendMode] = useState(MIX_BLEND_MODES[0]); // Blend Mode, default mode = Normal
  const [shareModalVisible, setShareModalVisible] = useState(false); // visibility for `Share Modal`
  const [flashType, setFlashType] = useState(FLASH_TYPE.OFF);
  const [cameraType, setCameraType] = useState(CAMERA_TYPE.BACK);
  const [projectRatioId, setProjectRatioId] = useState(DEFAULT_PROJECT_RATIO_ID);
  const { isCameraAvailable, hasBackCamera, hasFrontCamera } = useCameraAvailability(cameraType);

  const viewShotRef = useRef(null);
  const layerStackPreviewRef = useRef(null);
  const cameraCaptureRef = useRef(null);

  const dispatch = useDispatch();

  const isNew = useSelector((state) => state.controller.isNew); // If an user is first at this app, default is true
  const newImage = useSelector((state) => state.controller.newImage); //
  const originImage = useSelector((state) => state.controller.originImage); //

  useEffect(() => {
    ensureGalleryDir().catch((error) => {
      console.log('Gallery directory setup failed:', error?.message || error);
    });

    initializeImages();

    AsyncStorage.getItem(SKIP_DELETE_LAYER_CONFIRM_KEY).then((value) => {
      setSkipDeleteLayerConfirm(value === 'true');
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const prevControlStepRef = useRef(currentControlStep);
  const prevControlStepForOverlayRef = useRef(currentControlStep);

  useEffect(() => {
    if (currentControlStep !== CONTROL_STEP.ADDJUST) {
      return;
    }

    const storedLayerCount = mixedOriginImages.filter((img) => img.uri).length;
    const activeLayerCount = getLayerDataArray().filter((img) => img.uri).length;
    const layerCount = Math.max(storedLayerCount, activeLayerCount);
    const hasPhotos = layerCount > 0 || Boolean(originImage.uri) || Boolean(newImage.uri);
    const hasCommittedFirstImage = Boolean(originImage.uri) && !newImage.uri;
    const hasMultipleStoredLayers =
      storedLayerCount >= 2 || activeLayerCount >= 2 || blendLayerStack.length >= 2;
    setControlTooltipInfo({
      ...defaultControlTooltipInfo,
      tutShoot: isNew && !hasPhotos,
      addAnother: isNew && hasCommittedFirstImage && !hasMultipleStoredLayers,
      saveit: isNew && hasMultipleStoredLayers,
    });
  }, [
    blendLayerStack.length,
    currentControlStep,
    mixedOriginImages,
    isNew,
    originImage.uri,
    newImage.uri,
    getLayerDataArray,
  ]);

  useEffect(() => {
    const previousStep = prevControlStepRef.current;
    prevControlStepRef.current = currentControlStep;

    switch (currentControlStep) {
      case CONTROL_STEP.ROTATE:
        setControlTooltipInfo({
          ...defaultControlTooltipInfo,
          tutShoot: false,
        });
        setFooterRightBtnImg(images.buttonUse);
        break;
      case CONTROL_STEP.PREVIEW:
        setControlTooltipInfo({
          addAnother: true,
          saveit: true,
          tutShoot: false,
        });
        setFooterRightBtnImg(images.buttonNext);
        setFooterLeftBtnImg(images.buttonHome);
        break;
      case CONTROL_STEP.BLENDANDSAVE:
        setControlTooltipInfo({ ...defaultControlTooltipInfo });
        setFooterRightBtnImg(images.buttonSave);
        setFooterLeftBtnImg(images.buttonBack);
        if (previousStep !== CONTROL_STEP.BLENDANDSAVE) {
          setBlendMode(MIX_BLEND_MODES[0]);
        }
        break;
      case CONTROL_STEP.DONE:
        setControlTooltipInfo({ ...defaultControlTooltipInfo });
        setFooterRightBtnImg(images.buttonDone);
        setFooterLeftBtnImg(images.buttonBack);
        break;
      default:
        break;
    }
  }, [currentControlStep]);

  useEffect(() => {
    if (extractNewImageEnabled || extractOriginImageEnabled) {
      if (
        ((extractNewImageEnabled && extractNewImageFinished) ||
          (!extractNewImageEnabled && !extractNewImageFinished)) &&
        ((extractOriginImageEnabled && extractOriginImageFinished) ||
          (!extractOriginImageEnabled && !extractOriginImageFinished))
      ) {
        switch (currentControlStep) {
          case CONTROL_STEP.ADDJUST:
            break;
          case CONTROL_STEP.ROTATE:
            if (!originImage.uri) {
              dispatch(
                updateControlImage({
                  image: {
                    ...newImage,
                    transparency: CAMERA_MERGED_OVERLAY_TRANSPARENCY,
                  },
                  type: 'Origin',
                }),
              );
              dispatch(
                updateControlImage({
                  image: { ...emptyImage },
                  type: 'New',
                }),
              );
              appendBlendLayer({
                ...newImage,
                transparency: DEFAULT_FIRST_IMAGE_TRANSPARENCY,
              });
              setCurrentControlStep(CONTROL_STEP.ADDJUST);
            } else {
              setPreviewControlStep(CONTROL_STEP.ADDJUST);
              setCurrentControlStep(CONTROL_STEP.ADDJUST);
              returnToCameraWithComposite(getLayerDataArray());
            }
            break;
        }
        setExtractNewImageEnabled(false);
        setExtractNewImageFinished(false);
        setExtractOriginImageEnabled(false);
        setExtractOriginImageFinished(false);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [extractNewImageEnabled, extractNewImageFinished, extractOriginImageEnabled, extractOriginImageFinished]);

  const { isShowCameraPreview, isShowOriginImage, isShowNewImage, isShowBlendMode } = useMemo(() => {
    let showCameraPreview = false;
    let showOriginImage = false;
    let showNewImage = false;
    let showBlendMode = false;

    switch (currentControlStep) {
      case CONTROL_STEP.ADDJUST:
        showCameraPreview = true;
        break;
      case CONTROL_STEP.ROTATE:
        showNewImage = true;
        if (originImage.uri) {
          showOriginImage = true;
        }
        break;
      case CONTROL_STEP.PREVIEW:
        showOriginImage = true;
        showNewImage = true;
        break;
      case CONTROL_STEP.BLENDANDSAVE:
        showBlendMode = true;
        break;
      case CONTROL_STEP.DONE:
        showBlendMode = true;
        break;
      default:
        break;
    }

    return {
      isShowCameraPreview: showCameraPreview,
      isShowOriginImage: showOriginImage,
      isShowNewImage: showNewImage,
      isShowBlendMode: showBlendMode,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentControlStep]);

  const getLayerIndex = useCallback((layerId) => {
    const match = layerId.match(/^layer-(\d+)$/);
    return match ? parseInt(match[1], 10) : -1;
  }, []);

  const normalizeLayerStack = useCallback((layers) => {
    if (!layers.length) {
      return layers;
    }

    return layers.map((layer, index) =>
      index === 0 ? { ...layer, transparency: DEFAULT_FIRST_IMAGE_TRANSPARENCY } : layer,
    );
  }, []);

  const getLayerDataArray = useCallback(() => {
    return normalizeLayerStack(buildLayerStack(mixedOriginImages, originImage, newImage));
  }, [mixedOriginImages, originImage, newImage, normalizeLayerStack]);

  const appendBlendLayer = useCallback((layer) => {
    if (!layer?.uri) {
      return;
    }

    setBlendLayerStack((prev) => {
      const matchUri = layer.originUri || layer.uri;
      const existingIndex = prev.findIndex(
        (item) => item.uri === layer.uri || (matchUri && item.uri === matchUri),
      );

      if (existingIndex >= 0) {
        return prev.map((item, index) =>
          index === existingIndex
            ? {
                ...item,
                uri: layer.uri,
                rotate: layer.rotate || 0,
                hidden: Boolean(layer.hidden),
                transparency: layer.transparency ?? item.transparency,
              }
            : item,
        );
      }

      const isFirst = prev.length === 0;

      return [
        ...prev,
        {
          uri: layer.uri,
          rotate: layer.rotate || 0,
          hidden: Boolean(layer.hidden),
          transparency: isFirst
            ? DEFAULT_FIRST_IMAGE_TRANSPARENCY
            : layer.transparency ?? DEFAULT_NEW_IMAGE_TRANSPARENCY,
        },
      ];
    });
  }, []);

  const includePendingNewInLayerStack = useMemo(
    () =>
      currentControlStep === CONTROL_STEP.ROTATE || currentControlStep === CONTROL_STEP.PREVIEW,
    [currentControlStep],
  );

  const displayLayerStack = useMemo(
    () =>
      buildDisplayLayerStack(blendLayerStack, newImage, {
        includePendingNew: includePendingNewInLayerStack,
        getLayerDataArray,
        normalizeLayerStack,
      }),
    [
      blendLayerStack,
      newImage,
      includePendingNewInLayerStack,
      getLayerDataArray,
      normalizeLayerStack,
    ],
  );

  const layerImages = useMemo(() => {
    return displayLayerStack.map((layer, index) => ({
      id: `layer-${index}`,
      uri: layer.uri,
      hidden: Boolean(layer.hidden),
    }));
  }, [displayLayerStack]);

  const canvasAspectRatio = useMemo(() => getProjectRatioAspect(projectRatioId), [projectRatioId]);

  const hasProjectPhotos = useMemo(() => {
    if (originImage.uri || newImage.uri) {
      return true;
    }
    return mixedOriginImages.some((layer) => layer?.uri);
  }, [originImage.uri, newImage.uri, mixedOriginImages]);

  const showProjectRatioSelector =
    currentControlStep === CONTROL_STEP.ADDJUST && !hasProjectPhotos;

  const resetProjectRatio = useCallback(() => {
    setProjectRatioId(DEFAULT_PROJECT_RATIO_ID);
  }, []);

  const hasMultipleLayers = useMemo(() => layerImages.length > 1, [layerImages.length]);

  const showLayerThumbnails = useMemo(() => {
    return (
      hasMultipleLayers &&
      !isShowBlendMode &&
      (currentControlStep === CONTROL_STEP.ROTATE || currentControlStep === CONTROL_STEP.PREVIEW)
    );
  }, [hasMultipleLayers, isShowBlendMode, currentControlStep]);

  const thumbnailsBesidePreview = shouldPlaceThumbnailsBesidePreview(projectRatioId);
  const blendModesBesidePreview = shouldPlaceBlendModesBesidePreview(projectRatioId);

  const previewLayout = useMemo(
    () =>
      computePreviewSize(
        canvasAspectRatio,
        isSmallDevice,
        showLayerThumbnails && thumbnailsBesidePreview
          ? LAYER_THUMBNAIL_ROW_RESERVE
          : isShowBlendMode && blendModesBesidePreview
            ? BLEND_MODE_COLUMN_RESERVE
            : 0,
      ),
    [
      canvasAspectRatio,
      showLayerThumbnails,
      thumbnailsBesidePreview,
      isShowBlendMode,
      blendModesBesidePreview,
    ],
  );

  const exportLayout = useMemo(() => computeExportSize(previewLayout), [previewLayout]);

  const hasLayerUnderNewCaptureFlag = useMemo(
    () => hasLayerUnderNewCapture(originImage, mixedOriginImages),
    [originImage, mixedOriginImages],
  );

  const isFirstLayerRotateConfirm = useMemo(
    () =>
      currentControlStep === CONTROL_STEP.ROTATE &&
      !hasLayerUnderNewCaptureFlag &&
      Boolean(newImage.uri),
    [currentControlStep, hasLayerUnderNewCaptureFlag, newImage.uri],
  );

  const showMergedOpacityOnCamera = useMemo(() => {
    return (
      !isShowBlendMode &&
      isShowCameraPreview &&
      currentControlStep === CONTROL_STEP.ADDJUST &&
      Boolean(originImage.uri)
    );
  }, [isShowBlendMode, isShowCameraPreview, currentControlStep, originImage.uri]);

  const showLayerPreviewBelowCamera = !isShowCameraPreview || !showMergedOpacityOnCamera;

  const isCameraStepSettled = useMemo(
    () =>
      currentControlStep === CONTROL_STEP.ADDJUST &&
      !takingPicture &&
      !newImage.uri &&
      !isMergingLayersForCamera &&
      !extractNewImageEnabled &&
      !extractOriginImageEnabled,
    [
      currentControlStep,
      takingPicture,
      newImage.uri,
      isMergingLayersForCamera,
      extractNewImageEnabled,
      extractOriginImageEnabled,
    ],
  );

  const showFinalizeButton = isCameraStepSettled && blendLayerStack.length >= 2;

  const committedLayerCount = useMemo(
    () => blendLayerStack.filter((layer) => layer?.uri).length,
    [blendLayerStack],
  );
  const isAtLayerCap = committedLayerCount >= MAX_PROJECT_LAYERS;

  const selectedLayerTransparency = useMemo(() => {
    const layerIndex = getLayerIndex(selectedLayer);

    if (layerIndex === 0) {
      return DEFAULT_FIRST_IMAGE_TRANSPARENCY;
    }

    const layer = displayLayerStack[layerIndex];
    if (layer) {
      return layer.transparency ?? DEFAULT_NEW_IMAGE_TRANSPARENCY;
    }

    return DEFAULT_NEW_IMAGE_TRANSPARENCY;
  }, [selectedLayer, getLayerIndex, displayLayerStack]);

  const prevLayerCountRef = useRef(0);

  useEffect(() => {
    navigation.setOptions({
      gestureEnabled: currentControlStep !== CONTROL_STEP.ROTATE,
    });
  }, [navigation, currentControlStep]);

  useEffect(() => {
    if (
      mixedOriginImages.length > 0 &&
      mixedOriginImages[0]?.transparency !== DEFAULT_FIRST_IMAGE_TRANSPARENCY
    ) {
      setMixedOriginImages((prev) => normalizeLayerStack(prev));
    }
  }, [mixedOriginImages, normalizeLayerStack]);

  useEffect(() => {
    if (
      mixedOriginImages.length === 0 &&
      originImage.uri &&
      originImage.transparency !== DEFAULT_FIRST_IMAGE_TRANSPARENCY &&
      currentControlStep === CONTROL_STEP.ROTATE
    ) {
      dispatch(
        updateControlImage({
          image: { ...originImage, transparency: DEFAULT_FIRST_IMAGE_TRANSPARENCY },
          type: 'Origin',
        }),
      );
    }
  }, [mixedOriginImages.length, originImage, currentControlStep, dispatch]);

  useEffect(() => {
    const previousStep = prevControlStepForOverlayRef.current;
    prevControlStepForOverlayRef.current = currentControlStep;

    if (
      (previousStep === CONTROL_STEP.ROTATE || previousStep === CONTROL_STEP.BLENDANDSAVE) &&
      currentControlStep === CONTROL_STEP.ADDJUST &&
      originImage.uri &&
      mixedOriginImages.length === 0 &&
      originImage.transparency !== CAMERA_MERGED_OVERLAY_TRANSPARENCY
    ) {
      dispatch(
        updateControlImage({
          image: { ...originImage, transparency: CAMERA_MERGED_OVERLAY_TRANSPARENCY },
          type: 'Origin',
        }),
      );
    }
  }, [currentControlStep, dispatch, mixedOriginImages.length, originImage]);

  useEffect(() => {
    if (
      currentControlStep !== CONTROL_STEP.ROTATE ||
      hasLayerUnderNewCaptureFlag ||
      !newImage.uri ||
      newImage.transparency === DEFAULT_FIRST_IMAGE_TRANSPARENCY
    ) {
      return;
    }

    dispatch(
      updateControlImage({
        image: { ...newImage, transparency: DEFAULT_FIRST_IMAGE_TRANSPARENCY },
        type: 'New',
      }),
    );
  }, [
    currentControlStep,
    dispatch,
    hasLayerUnderNewCaptureFlag,
    newImage,
  ]);

  useEffect(() => {
    const layerCount = layerImages.length;
    const prevCount = prevLayerCountRef.current;

    if (layerCount > prevCount && layerCount >= 2) {
      const latestIndex = layerCount - 1;
      setSelectedLayer(layerImages[latestIndex].id);

      if (mixedOriginImages.length > 0) {
        if (latestIndex < mixedOriginImages.length) {
          setMixedOriginImages(
            mixedOriginImages.map((img, index) =>
              index === latestIndex
                ? { ...img, transparency: DEFAULT_NEW_IMAGE_TRANSPARENCY }
                : img,
            ),
          );
        } else if (newImage.uri) {
          dispatch(
            updateControlImage({
              image: { ...newImage, transparency: DEFAULT_NEW_IMAGE_TRANSPARENCY },
              type: 'New',
            }),
          );
        }
      } else if (latestIndex > 0 && newImage.uri) {
        dispatch(
          updateControlImage({
            image: { ...newImage, transparency: DEFAULT_NEW_IMAGE_TRANSPARENCY },
            type: 'New',
          }),
        );
      }
    } else if (layerCount > 0) {
      const isSelectedLayerValid = layerImages.some((layer) => layer.id === selectedLayer);
      if (!isSelectedLayerValid) {
        setSelectedLayer(layerImages[layerCount - 1].id);
      }
    }

    prevLayerCountRef.current = layerCount;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layerImages, selectedLayer]);

  const handleLayerSelect = useCallback(
    (layerId) => {
      if (getLayerIndex(layerId) <= 0) {
        return;
      }
      setSelectedLayer(layerId);
    },
    [getLayerIndex],
  );

  const syncLayersToState = useCallback(
    (layers) => {
      if (!layers.length) {
        return;
      }

      const normalizedLayers = normalizeLayerStack(layers);

      if (normalizedLayers.length === 1) {
        dispatch(updateControlImage({ image: normalizedLayers[0], type: 'Origin' }));
        dispatch(updateControlImage({ image: { ...emptyImage }, type: 'New' }));
        setMixedOriginImages([]);
        return;
      }

      if (normalizedLayers.length === 2) {
        dispatch(updateControlImage({ image: normalizedLayers[0], type: 'Origin' }));
        dispatch(updateControlImage({ image: normalizedLayers[1], type: 'New' }));
        setMixedOriginImages([]);
        return;
      }

      setMixedOriginImages(normalizedLayers.slice(0, normalizedLayers.length - 2));
      dispatch(updateControlImage({ image: normalizedLayers[normalizedLayers.length - 2], type: 'Origin' }));
      dispatch(updateControlImage({ image: normalizedLayers[normalizedLayers.length - 1], type: 'New' }));
    },
    [dispatch, emptyImage, normalizeLayerStack],
  );

  const updateLayerAtIndex = useCallback(
    (layerIndex, updates) => {
      if (layerIndex < 0) {
        return;
      }

      if (layerIndex === 0 && updates.transparency != null) {
        return;
      }

      const committedLayerCount = blendLayerStack.filter((layer) => layer?.uri).length;
      const isRotateOrPreview =
        currentControlStep === CONTROL_STEP.ROTATE ||
        currentControlStep === CONTROL_STEP.PREVIEW;

      if (isRotateOrPreview && committedLayerCount > 0) {
        if (layerIndex < committedLayerCount) {
          setBlendLayerStack((prev) =>
            prev.map((layer, index) =>
              index === layerIndex ? { ...layer, ...updates } : layer,
            ),
          );
          return;
        }

        if (layerIndex === committedLayerCount && newImage.uri) {
          dispatch(
            updateControlImage({
              image: { ...newImage, ...updates },
              type: 'New',
            }),
          );
          return;
        }
      }

      if (mixedOriginImages.length > 0) {
        if (layerIndex < mixedOriginImages.length) {
          setMixedOriginImages(
            mixedOriginImages.map((img, index) =>
              index === layerIndex ? { ...img, ...updates } : img,
            ),
          );
          return;
        }

        const originLayerIndex = getOriginLayerIndex(mixedOriginImages, originImage);
        if (layerIndex === originLayerIndex && originImage.uri) {
          dispatch(
            updateControlImage({
              image: { ...originImage, ...updates },
              type: 'Origin',
            }),
          );
          return;
        }

        const newLayerIndex = getNewLayerIndex(mixedOriginImages, originImage, newImage);
        if (layerIndex === newLayerIndex && newImage.uri) {
          dispatch(
            updateControlImage({
              image: { ...newImage, ...updates },
              type: 'New',
            }),
          );
        }
        return;
      }

      const type = layerIndex === 0 ? 'Origin' : 'New';
      const image = layerIndex === 0 ? originImage : newImage;
      dispatch(
        updateControlImage({
          image: { ...image, ...updates },
          type,
        }),
      );
    },
    [blendLayerStack, currentControlStep, dispatch, mixedOriginImages, originImage, newImage],
  );

  const performDeleteLayer = useCallback(
    (layerIndex) => {
      if (currentControlStep === CONTROL_STEP.BLENDANDSAVE) {
        if (blendLayerStack.length <= 1 || layerIndex <= 0) {
          return;
        }

        const remaining = normalizeLayerStack(
          blendLayerStack.filter((_, index) => index !== layerIndex),
        );
        setBlendLayerStack(remaining);
        setSelectedLayer(`layer-${Math.min(layerIndex, remaining.length - 1)}`);
        return;
      }

      const layers = getLayerDataArray();

      if (layers.length <= 1 || layerIndex < 0 || layerIndex === 0) {
        return;
      }

      const remaining = layers.filter((_, index) => index !== layerIndex);
      syncLayersToState(remaining);

      const nextIndex = Math.min(layerIndex, remaining.length - 1);
      setSelectedLayer(`layer-${nextIndex}`);
    },
    [blendLayerStack, currentControlStep, getLayerDataArray, normalizeLayerStack, syncLayersToState],
  );

  const requestDeleteLayer = useCallback(
    (layerIndex) => {
      if (getLayerDataArray().length <= 1 || layerIndex <= 0) {
        return;
      }

      if (
        currentControlStep === CONTROL_STEP.ROTATE &&
        newImage.uri &&
        getLayerDataArray()[layerIndex]?.uri === newImage.uri
      ) {
        return;
      }

      if (skipDeleteLayerConfirm) {
        performDeleteLayer(layerIndex);
        return;
      }

      setPendingDeleteLayerIndex(layerIndex);
      setDeleteLayerConfirmVisible(true);
    },
    [currentControlStep, getLayerDataArray, newImage.uri, performDeleteLayer, skipDeleteLayerConfirm],
  );

  const handleDeleteLayerPress = useCallback(() => {
    requestDeleteLayer(getLayerIndex(selectedLayer));
  }, [getLayerIndex, requestDeleteLayer, selectedLayer]);

  const handleDeleteLayerCancel = useCallback(() => {
    setDeleteLayerConfirmVisible(false);
    setPendingDeleteLayerIndex(null);
  }, []);

  const handleDeleteLayerConfirm = useCallback(
    (dontShowAgain) => {
      setDeleteLayerConfirmVisible(false);

      if (dontShowAgain) {
        setSkipDeleteLayerConfirm(true);
        AsyncStorage.setItem(SKIP_DELETE_LAYER_CONFIRM_KEY, 'true');
      }

      if (pendingDeleteLayerIndex != null) {
        performDeleteLayer(pendingDeleteLayerIndex);
      }
      setPendingDeleteLayerIndex(null);
    },
    [pendingDeleteLayerIndex, performDeleteLayer],
  );

  const toggleLayerHidden = useCallback(
    (layerIndex) => {
      if (layerIndex <= 0) {
        return;
      }

      if (currentControlStep === CONTROL_STEP.BLENDANDSAVE) {
        setBlendLayerStack((prev) =>
          prev.map((layer, index) =>
            index === layerIndex ? { ...layer, hidden: !layer.hidden } : layer,
          ),
        );
        return;
      }

      const layers = getLayerDataArray();
      const layer = layers[layerIndex];
      if (!layer) {
        return;
      }

      updateLayerAtIndex(layerIndex, { hidden: !layer.hidden });
    },
    [currentControlStep, getLayerDataArray, updateLayerAtIndex],
  );

  const handleToggleSelectedLayerHidden = useCallback(() => {
    toggleLayerHidden(getLayerIndex(selectedLayer));
  }, [getLayerIndex, selectedLayer, toggleLayerHidden]);

  const changeFlashType = useCallback(() => {
    if (flashType === FLASH_TYPE.AUTO) {
      setFlashType(FLASH_TYPE.OFF);
    } else if (flashType === FLASH_TYPE.OFF) {
      setFlashType(FLASH_TYPE.ON);
    } else if (flashType === FLASH_TYPE.ON) {
      setFlashType(FLASH_TYPE.AUTO);
    }
  }, [flashType]);

  const changeCameraType = useCallback(() => {
    if (!hasBackCamera || !hasFrontCamera) {
      return;
    }
    if (cameraType === CAMERA_TYPE.FRONT) {
      setCameraType(CAMERA_TYPE.BACK);
    } else if (cameraType === CAMERA_TYPE.BACK) {
      setCameraType(CAMERA_TYPE.FRONT);
    }
  }, [cameraType, hasBackCamera, hasFrontCamera]);

  const enterBlendScreen = useCallback(() => {
    setBlendOpacityPreview(null);
    setIsBlendOpacityDragging(false);
    setPreviewControlStep(CONTROL_STEP.ADDJUST);
    setCurrentControlStep(CONTROL_STEP.BLENDANDSAVE);
  }, []);

  const finalizeImage = useCallback(() => {
    if (!isCameraStepSettled || blendLayerStack.length < 2) {
      return;
    }
    enterBlendScreen();
  }, [blendLayerStack.length, enterBlendScreen, isCameraStepSettled]);

  const blendLayers = useMemo(() => {
    return normalizeLayerStack(blendLayerStack).map((layer, index) => ({
      ...layer,
      id: `layer-${index}`,
    }));
  }, [blendLayerStack, normalizeLayerStack]);

  const previewLayers = useMemo(() => {
    return displayLayerStack.map((layer, index) => ({
      ...layer,
      id: `layer-${index}`,
    }));
  }, [displayLayerStack]);

  const useStackPreview = useMemo(() => {
    return (
      previewLayers.length > 1 &&
      (currentControlStep === CONTROL_STEP.ROTATE || currentControlStep === CONTROL_STEP.PREVIEW)
    );
  }, [previewLayers.length, currentControlStep]);

  const visiblePreviewLayers = useMemo(
    () => previewLayers.filter((layer) => !layer.hidden),
    [previewLayers],
  );

  const visibleBlendLayers = useMemo(() => blendLayers.filter((layer) => !layer.hidden), [blendLayers]);

  const [blendOpacityPreview, setBlendOpacityPreview] = useState(null);

  const [isBlendOpacityDragging, setIsBlendOpacityDragging] = useState(false);

  const layersForBlendPreview = useMemo(() => {
    const layers = blendOpacityPreview
      ? blendLayers.map((layer, index) => {
          const previewOpacity = blendOpacityPreview[index];
          return previewOpacity != null ? { ...layer, transparency: previewOpacity } : layer;
        })
      : blendLayers;

    return layers.filter((layer) => !layer.hidden);
  }, [blendLayers, blendOpacityPreview]);

  useEffect(() => {
    if (currentControlStep !== CONTROL_STEP.BLENDANDSAVE) {
      setBlendOpacityPreview(null);
      setIsBlendOpacityDragging(false);
    }
  }, [currentControlStep]);

  const selectedLayerIndex = getLayerIndex(selectedLayer);
  const selectedLayerData = displayLayerStack[selectedLayerIndex];
  const canAdjustSelectedLayer = selectedLayerIndex > 0;
  const isPendingCaptureLayer =
    currentControlStep === CONTROL_STEP.ROTATE &&
    Boolean(newImage.uri) &&
    selectedLayerData?.uri === newImage.uri;
  const showLayerDeleteButton = canAdjustSelectedLayer && !isPendingCaptureLayer;

  const lastPreviewOpacityRef = useRef({});

  const handleBlendOpacityDragStart = useCallback(() => {
    lastPreviewOpacityRef.current = {};
    setIsBlendOpacityDragging(true);
  }, []);

  const handleBlendOpacityPreview = useCallback((layerIndex, value) => {
    if (layerIndex === 0 || typeof value !== 'number' || Number.isNaN(value)) {
      return;
    }
    const clamped = Math.min(1, Math.max(0, value));
    // Quantize so the GPU filter re-runs ~20x across the range (not on every 0.01 slider step).
    const quantized =
      Math.round(clamped / LIVE_PREVIEW_OPACITY_STEP) * LIVE_PREVIEW_OPACITY_STEP;
    if (lastPreviewOpacityRef.current[layerIndex] === quantized) {
      return;
    }
    lastPreviewOpacityRef.current[layerIndex] = quantized;
    setBlendOpacityPreview((prev) => ({ ...prev, [layerIndex]: quantized }));
  }, []);

  const updateBlendLayerOpacity = useCallback(
    (layerIndex, value) => {
      if (layerIndex === 0 || typeof value !== 'number' || Number.isNaN(value)) {
        return;
      }
      const clamped = Math.min(1, Math.max(0, value));
      setIsBlendOpacityDragging(false);
      setBlendOpacityPreview(null);
      setBlendLayerStack((prev) =>
        prev.map((layer, index) =>
          index === layerIndex ? { ...layer, transparency: clamped } : layer,
        ),
      );
    },
    [],
  );

  const getSelectedLayerImage = useCallback(() => {
    const layerIndex = getLayerIndex(selectedLayer);

    if (layerIndex >= 0 && displayLayerStack[layerIndex]) {
      return displayLayerStack[layerIndex];
    }

    if (layerIndex === 0) {
      return originImage;
    }
    return newImage;
  }, [selectedLayer, getLayerIndex, displayLayerStack, originImage, newImage]);

  const updateSelectedLayerImage = useCallback(
    (updates) => {
      const layerIndex = getLayerIndex(selectedLayer);

      if (layerIndex === 0 && updates.transparency != null) {
        return;
      }

      updateLayerAtIndex(layerIndex, updates);
    },
    [getLayerIndex, selectedLayer, updateLayerAtIndex],
  );

  const handleTransparencyChange = useCallback(
    (value) => {
      updateSelectedLayerImage({ transparency: value });
    },
    [updateSelectedLayerImage],
  );

  const handleMergedOpacityChange = useCallback(
    (value) => {
      if (originImage.uri) {
        dispatch(
          updateControlImage({
            image: { ...originImage, transparency: value },
            type: 'Origin',
          }),
        );
      }
    },
    [dispatch, originImage],
  );

  const initializeImages = useCallback((originUri = '', newUri = '') => {
    dispatch(
      updateControlImage({
        image: {
          ...emptyImage,
          uri: originUri,
          transparency: originUri ? CAMERA_MERGED_OVERLAY_TRANSPARENCY : emptyImage.transparency,
        },
        type: 'Origin',
      }),
    );
    dispatch(
      updateControlImage({
        image: { ...emptyImage, uri: newUri, transparency: getNewImageTransparency(Boolean(originUri)) },
        type: 'New',
      }),
    );
    setMixedImage({
      ...emptyImage,
      uri: newUri,
    });
  }, [dispatch, emptyImage]);

  const captureLayerPreviewComposite = useCallback(() => {
    return new Promise((resolve) => {
      const runCapture = () => {
        const shot = viewShotRef.current;
        if (shot && typeof shot.capture === 'function') {
          shot
            .capture({ format: 'jpg', quality: EXPORT_JPEG_QUALITY })
            .then((uri) => resolve(uri || null))
            .catch(() => resolve(null));
        } else {
          resolve(null);
        }
      };

      InteractionManager.runAfterInteractions(() => {
        requestAnimationFrame(runCapture);
      });
    });
  }, []);

  const returnToCameraWithComposite = useCallback(
    (layerSnapshot, compositeUri = null) => {
      const normalizedLayers = normalizeLayerStack(layerSnapshot.filter((layer) => layer?.uri));
      const latestLayer = normalizedLayers[normalizedLayers.length - 1];
      if (latestLayer) {
        appendBlendLayer(latestLayer);
      }
      setIsMergingLayersForCamera(true);

      const finish = (uri) => {
        setMixedOriginImages([]);
        if (uri) {
          initializeImages(uri);
        } else if (normalizedLayers.length > 0) {
          initializeImages(normalizedLayers[0].uri);
        } else {
          initializeImages();
        }
        setPreviewControlStep(CONTROL_STEP.ADDJUST);
        setCurrentControlStep(CONTROL_STEP.ADDJUST);
        setIsMergingLayersForCamera(false);
      };

      if (compositeUri) {
        finish(compositeUri);
        return;
      }

      const runCapture = () => {
        const shot = viewShotRef.current;
        if (shot && typeof shot.capture === 'function') {
          shot
            .capture()
            .then((uri) => finish(uri))
            .catch(() => finish(''));
        } else {
          finish('');
        }
      };

      InteractionManager.runAfterInteractions(() => {
        requestAnimationFrame(runCapture);
      });
    },
    [appendBlendLayer, initializeImages, normalizeLayerStack],
  );

  const commitRotateUse = useCallback(async () => {
    const committedCount = blendLayerStack.filter((layer) => layer?.uri).length;
    let snapshot = displayLayerStack.filter((layer) => layer?.uri);

    if (useStackPreview) {
      const compositeUri = await captureLayerPreviewComposite();

      try {
        const capturedUri = await layerStackPreviewRef.current?.captureActiveLayer?.();
        if (capturedUri) {
          const layerIndex = getLayerIndex(selectedLayer);
          snapshot = applyLayerUriAtIndex(snapshot, layerIndex, capturedUri);

          if (layerIndex < committedCount) {
            setBlendLayerStack((prev) =>
              applyLayerUriAtIndex(
                normalizeLayerStack(prev.filter((layer) => layer?.uri)),
                layerIndex,
                capturedUri,
              ),
            );
          }

          if (
            layerIndex >= committedCount &&
            newImage.uri &&
            snapshot[layerIndex]?.uri === capturedUri
          ) {
            dispatch(
              updateControlImage({
                image: {
                  ...newImage,
                  originUri: newImage.originUri || newImage.uri,
                  uri: capturedUri,
                  rotate: snapshot[layerIndex]?.rotate || newImage.rotate || 0,
                },
                type: 'New',
              }),
            );
          }
        }
      } catch (err) {
        console.warn('Layer zoom capture failed:', err?.message || err);
      }

      returnToCameraWithComposite(snapshot, compositeUri);
      return;
    }

    if (getLayerDataArray().length >= 2) {
      returnToCameraWithComposite(getLayerDataArray());
      return;
    }

    setPreviewControlStep(currentControlStep);
    setExtractNewImageEnabled(true);
    if (originImage.uri) {
      setExtractOriginImageEnabled(true);
    }
  }, [
    blendLayerStack,
    currentControlStep,
    displayLayerStack,
    dispatch,
    getLayerDataArray,
    getLayerIndex,
    newImage,
    normalizeLayerStack,
    originImage.uri,
    captureLayerPreviewComposite,
    returnToCameraWithComposite,
    selectedLayer,
    useStackPreview,
  ]);

  // Event handler for right button in the footer
  const gotoNextStep = useCallback(() => {
    switch (currentControlStep) {
      case CONTROL_STEP.ADDJUST:
        uploadPictureFromGallery();
        break;
      case CONTROL_STEP.ROTATE:
        commitRotateUse();
        break;
      case CONTROL_STEP.PREVIEW:
        enterBlendScreen();
        break;
      case CONTROL_STEP.BLENDANDSAVE:
        setBlendOpacityPreview(null);
        setBlendSaveRequestId((id) => id + 1);
        setExtractMixedImageEnabled(true);
        break;
      case CONTROL_STEP.DONE:
        setShareModalVisible(true);
        break;
      default:
        break;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [commitRotateUse, currentControlStep, enterBlendScreen, originImage.uri, newImage]);

  const clearCurrentProject = useCallback(() => {
    initializeImages();
    setMixedOriginImages([]);
    setBlendLayerStack([]);
    setIsMergingLayersForCamera(false);
    setMixedImage({ rotate: 0, transparency: 1, uri: '', hidden: false });
    resetProjectRatio();
    setExtractMixedImageEnabled(false);
    setPreviewControlStep(CONTROL_STEP.HOME);
    setCurrentControlStep(CONTROL_STEP.HOME);
  }, [initializeImages, resetProjectRatio]);

  const saveMixedImage = useCallback(
    async (url) => {
      if (!url) {
        return;
      }

      const destPath = buildGalleryDestPath(url);
      const sourcePath = toGalleryStoragePath(url);

      try {
        await ensureGalleryDir();
        await RNFS.moveFile(sourcePath, destPath);
        dispatch(addNewImage(destPath));

        try {
          await saveImageToPhotoLibrary(destPath);
        } catch (photoErr) {
          console.log('Photos save failed:', photoErr?.message || photoErr);
          Alert.alert(
            'Saved in JXTP',
            'Your image is in the app gallery, but it could not be added to Photos. Check photo permissions in Settings.',
          );
        }

        clearCurrentProject();
        props.navigation.navigate('ImageGallery');
      } catch (err) {
        console.log(err.message);
        setExtractMixedImageEnabled(false);
        Alert.alert('Could not save image', 'Please try again.');
      }
    },
    [clearCurrentProject, dispatch, props.navigation],
  );

  const handleBlendImageExtracted = useCallback(
    (uri) => {
      setExtractMixedImageEnabled(false);
      if (uri) {
        saveMixedImage(uri);
      }
    },
    [saveMixedImage],
  );

  const deleteCurrentJustapose = useCallback(() => {
    clearCurrentProject();
    props.navigation.navigate('ImageGallery');
  }, [clearCurrentProject, props.navigation]);

  const cancelProjectWithConfirm = useCallback(() => {
    Alert.alert(
      'Discard this juxtapose?',
      'All layers will be cleared.',
      [
        { text: 'Keep editing', style: 'cancel' },
        { text: 'Discard', style: 'destructive', onPress: deleteCurrentJustapose },
      ],
      { cancelable: true },
    );
  }, [deleteCurrentJustapose]);

  const returnToCameraFromRotate = useCallback(() => {
    dispatch(updateControlImage({ image: { ...emptyImage }, type: 'New' }));
    setCurrentControlStep(CONTROL_STEP.ADDJUST);
  }, [dispatch, emptyImage]);

  const showHeaderExit =
    currentControlStep !== CONTROL_STEP.BLENDANDSAVE &&
    currentControlStep !== CONTROL_STEP.ADDJUST &&
    currentControlStep !== CONTROL_STEP.ROTATE &&
    currentControlStep !== CONTROL_STEP.DONE;

  const handleHeaderLeftPress = useCallback(() => {
    if (currentControlStep === CONTROL_STEP.BLENDANDSAVE) {
      setPreviewControlStep(CONTROL_STEP.ADDJUST);
      setCurrentControlStep(CONTROL_STEP.ADDJUST);
      if (originImage.uri && mixedOriginImages.length === 0) {
        dispatch(
          updateControlImage({
            image: { ...originImage, transparency: CAMERA_MERGED_OVERLAY_TRANSPARENCY },
            type: 'Origin',
          }),
        );
      }
      return;
    }

    if (showHeaderExit) {
      cancelProjectWithConfirm();
    }
  }, [currentControlStep, dispatch, mixedOriginImages.length, originImage, showHeaderExit, cancelProjectWithConfirm]);

  // Event handler for camera image button
  const handleControlBtnClicked = useCallback(() => {
    switch (currentControlStep) {
      case CONTROL_STEP.ADDJUST:
        if (isAtLayerCap) {
          Alert.alert(MAX_PROJECT_LAYERS_MESSAGE);
          break;
        }
        if (isCameraAvailable) {
          cameraCaptureRef.current?.capture?.();
        } else {
          gotoNextStep();
        }
        break;
      case CONTROL_STEP.ROTATE: {
        if (getLayerIndex(selectedLayer) <= 0) {
          break;
        }
        const selectedImage = getSelectedLayerImage();
        updateSelectedLayerImage({ rotate: ((selectedImage.rotate || 0) + 90) % 360 });
        break;
      }
      case CONTROL_STEP.PREVIEW:
        returnToCameraWithComposite(getLayerDataArray());
        break;
      default:
        break;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    currentControlStep,
    getLayerIndex,
    getSelectedLayerImage,
    gotoNextStep,
    isAtLayerCap,
    isCameraAvailable,
    selectedLayer,
    updateSelectedLayerImage,
  ]);

  // Update blend mode
  const updateBlendMode = useCallback((updatedBlendMode) => {
    setBlendOpacityPreview(null);
    setIsBlendOpacityDragging(false);
    setBlendMode(updatedBlendMode);
  }, []);

  const restoreOriginEditingOpacity = useCallback(() => {
    if (originImage.uri && mixedOriginImages.length === 0) {
      dispatch(
        updateControlImage({
          image: { ...originImage, transparency: DEFAULT_FIRST_IMAGE_TRANSPARENCY },
          type: 'Origin',
        }),
      );
    }
  }, [dispatch, mixedOriginImages.length, originImage]);

  // Get a picture by camera
  const getPictureByCamera = useCallback(() => {
    setTakingPicture(false);
    restoreOriginEditingOpacity();
    setCurrentControlStep(CONTROL_STEP.ROTATE);
  }, [restoreOriginEditingOpacity]);

  // Event handler when the share modal is closed
  const closeShareModal = useCallback(
    (nextStep = '') => {
      if (nextStep === CONTROL_STEP.HOME) {
        initializeImages();
        props.navigation.navigate('ImageGallery');
      } else if (nextStep === CONTROL_STEP.ADDJUST) {
        initializeImages();
        setPreviewControlStep(CONTROL_STEP.SHARE);
        setCurrentControlStep(CONTROL_STEP.ADDJUST);
      }
      setShareModalVisible(false);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [props.navigation],
  );

  // Upload a picture from photos or gallery
  const uploadPictureFromGallery = useCallback(() => {
    if (isAtLayerCap) {
      Alert.alert(MAX_PROJECT_LAYERS_MESSAGE);
      return;
    }

    const pickerOptions = {
      mediaType: 'photo',
      quality: GALLERY_PICKER_QUALITY,
      maxWidth: exportLayout.width,
      maxHeight: exportLayout.height,
    };

    let callbackConsumed = false;

    launchImageLibrary(pickerOptions, (res) => {
      if (callbackConsumed) {
        return;
      }
      callbackConsumed = true;

      InteractionManager.runAfterInteractions(() => {
        if (!res) {
          return;
        }

        if (res.didCancel) {
          return;
        }

        if (res.errorCode || res.errorMessage) {
          console.log('ImagePicker Error:', res.errorMessage || res.errorCode);
          return;
        }

        // react-native-image-picker v3+ returns picked files under `assets`.
        const asset = Array.isArray(res.assets) ? res.assets[0] : null;
        const uri = asset?.uri;
        if (!uri) {
          return;
        }

        dispatch(
          updateControlImage({
            image: {
              ...newImage,
              uri,
              transparency: getNewImageTransparency(hasLayerUnderNewCaptureFlag),
              rotate: 0,
            },
            type: 'New',
          }),
        );

        if (originImage.uri && mixedOriginImages.length === 0) {
          dispatch(
            updateControlImage({
              image: { ...originImage, transparency: DEFAULT_FIRST_IMAGE_TRANSPARENCY },
              type: 'Origin',
            }),
          );
        }

        setCurrentControlStep(CONTROL_STEP.ROTATE);
      });
    });
  }, [
    dispatch,
    hasLayerUnderNewCaptureFlag,
    isAtLayerCap,
    mixedOriginImages.length,
    newImage,
    originImage,
    previewLayout.height,
    previewLayout.width,
  ]);

  return (
    <CanvasLayoutProvider value={previewLayout}>
    <View style={styles.screen}>
      <HeaderSafeArea
        showCameraControls={isShowCameraPreview && isCameraAvailable}
        showCameraFlip={hasBackCamera && hasFrontCamera}
        showCancelButton={currentControlStep === CONTROL_STEP.ADDJUST}
        onCancelPress={cancelProjectWithConfirm}
        flashType={flashType}
        onFlashPress={changeFlashType}
        onCameraFlipPress={changeCameraType}
        leftNavLabel={
          currentControlStep === CONTROL_STEP.BLENDANDSAVE
            ? 'BACK'
            : showHeaderExit
              ? 'EXIT'
              : null
        }
        rightNavLabel={currentControlStep === CONTROL_STEP.BLENDANDSAVE ? 'SAVE' : null}
        onLeftNavPress={handleHeaderLeftPress}
        onRightNavPress={gotoNextStep}
      />

      <View style={styles.content}>
        {!isShowBlendMode && (
          <React.Fragment>
            {/*   Camera Preview   */}
            {isShowCameraPreview && (
              <View style={[styles.cameraPreviewBlock, { width: previewLayout.width }]}>
                <View
                  style={[
                    styles.cameraPreviewStage,
                    { width: previewLayout.width, height: previewLayout.height },
                  ]}>
                  <CameraPreview
                    ref={cameraCaptureRef}
                    onCapturingChange={setTakingPicture}
                    onSucceed={getPictureByCamera}
                    flashType={flashType}
                    cameraType={cameraType}
                    useMergedOverlayOpacity={showMergedOpacityOnCamera}
                    hasLayerUnderNewCapture={hasLayerUnderNewCaptureFlag}
                  />
                </View>
                {showProjectRatioSelector && (
                  <ProjectRatioSelector
                    selectedRatioId={projectRatioId}
                    onSelectRatio={setProjectRatioId}
                  />
                )}
              </View>
            )}

            {/*   Image Preview   */}
            {showLayerPreviewBelowCamera && (
            <View style={showLayerThumbnails && thumbnailsBesidePreview ? styles.layerPreviewRow : null}>
              <View
                style={[
                  styles.layerPreviewStack,
                  showLayerThumbnails &&
                    thumbnailsBesidePreview &&
                    styles.layerPreviewStackWithThumbnails,
                  {
                    alignSelf: 'center',
                    width: previewLayout.width,
                    height: previewLayout.height,
                  },
                ]}>
                <ViewShot
                  ref={(ref) => {
                    viewShotRef.current = ref;
                  }}
                  style={{ width: previewLayout.width, height: previewLayout.height }}
                  pointerEvents="box-none"
                  collapsable={false}
                  options={{ format: 'jpg', quality: EXPORT_JPEG_QUALITY }}>
                  {currentControlStep === CONTROL_STEP.ROTATE && (
                    <PositionLayerHint active />
                  )}
                  {useStackPreview ? (
                    <LayerStackPreview
                      ref={layerStackPreviewRef}
                      layers={visiblePreviewLayers}
                      zoomEnabled={currentControlStep === CONTROL_STEP.ROTATE}
                      selectedLayerId={selectedLayer}
                    />
                  ) : (
                    <React.Fragment>
                      {isShowOriginImage && (
                        <ImagePreview
                          sourceType={'Origin'}
                          transparentEnabled={false}
                          zoomEnabled={false}
                          extractImageEnabled={extractOriginImageEnabled}
                          extractFinished={() => setExtractOriginImageFinished(true)}
                        />
                      )}

                      {isShowNewImage && (
                        <View
                          style={{
                            marginTop: isShowCameraPreview || isShowOriginImage ? -previewLayout.height : 0,
                          }}>
                          <ImagePreview
                            sourceType={'New'}
                            transparentEnabled={false}
                            zoomEnabled={currentControlStep === CONTROL_STEP.ROTATE}
                            overlayDisplayOpacity={
                              isFirstLayerRotateConfirm ? DEFAULT_FIRST_IMAGE_TRANSPARENCY : undefined
                            }
                            extractImageEnabled={extractNewImageEnabled}
                            extractFinished={() => setExtractNewImageFinished(true)}
                          />
                        </View>
                      )}
                    </React.Fragment>
                  )}
                </ViewShot>

                {showLayerThumbnails && showLayerDeleteButton && (
                  <View style={styles.layerStackActions}>
                    <TouchableOpacity
                      style={[
                        styles.layerActionButton,
                        styles.layerHideButton,
                        selectedLayerData?.hidden && styles.layerHideButtonActive,
                      ]}
                      onPress={handleToggleSelectedLayerHidden}
                      activeOpacity={0.7}>
                      <EyeOutlineIcon
                        size={isSmallDevice ? 24 : 28}
                        color="#FFFFFF"
                        hidden={Boolean(selectedLayerData?.hidden)}
                      />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.layerActionButton, styles.layerDeleteButton]}
                      onPress={handleDeleteLayerPress}
                      activeOpacity={0.7}>
                      <TrashOutlineIcon size={isSmallDevice ? 20 : 22} />
                    </TouchableOpacity>
                  </View>
                )}
              </View>

              {showLayerThumbnails && thumbnailsBesidePreview && (
                <ImageLayerControls
                  thumbnailPlacement="right"
                  previewHeight={previewLayout.height}
                  showThumbnails
                  showOpacitySlider={false}
                  layers={layerImages}
                  selectedLayerId={selectedLayer}
                  onSelectLayer={handleLayerSelect}
                  transparency={selectedLayerTransparency}
                  onTransparencyChange={handleTransparencyChange}
                />
              )}
            </View>
            )}

            {(showLayerThumbnails || showMergedOpacityOnCamera) && (
              <ImageLayerControls
                showThumbnails={showLayerThumbnails && !thumbnailsBesidePreview}
                showOpacitySlider
                opacityHintEnabled={showMergedOpacityOnCamera}
                thumbnailPlacement="below"
                layers={layerImages}
                selectedLayerId={selectedLayer}
                onSelectLayer={handleLayerSelect}
                transparency={
                  showMergedOpacityOnCamera ? originImage.transparency : selectedLayerTransparency
                }
                opacitySliderDisabled={
                  !showMergedOpacityOnCamera && getLayerIndex(selectedLayer) === 0
                }
                onTransparencyChange={
                  showMergedOpacityOnCamera ? handleMergedOpacityChange : handleTransparencyChange
                }
              />
            )}
          </React.Fragment>
        )}

        {isShowBlendMode && (
          <View style={styles.blendScreen}>
            <View style={blendModesBesidePreview ? styles.blendPreviewRow : styles.imageBlendPreviewWrapper}>
              <View
                style={[
                  styles.blendPreviewStack,
                  {
                    width: previewLayout.width,
                    height: previewLayout.height,
                  },
                ]}>
                <MixBlendImagePreview
                  layers={layersForBlendPreview}
                  blendMode={blendMode}
                  opacityAdjusting={isBlendOpacityDragging}
                  extractImageEnabled={extractMixedImageEnabled}
                  captureRequestId={blendSaveRequestId}
                  exportWidth={exportLayout.width}
                  exportHeight={exportLayout.height}
                  previewWidth={previewLayout.width}
                  previewHeight={previewLayout.height}
                  onExtractImage={handleBlendImageExtracted}
                />
              </View>
              {blendModesBesidePreview && (
                <View style={styles.blendModesColumn}>
                  <BlendModesList
                    vertical
                    scrollHeight={previewLayout.height}
                    onBlendModeChanged={updateBlendMode}
                  />
                </View>
              )}
            </View>
            {!blendModesBesidePreview && (
              <BlendModesList onBlendModeChanged={updateBlendMode} />
            )}
            <BlendLayerControls
              layers={blendLayers}
              onOpacityDragStart={handleBlendOpacityDragStart}
              onOpacityPreview={handleBlendOpacityPreview}
              onOpacityChange={updateBlendLayerOpacity}
              onToggleHidden={toggleLayerHidden}
              onDeleteLayer={requestDeleteLayer}
            />
          </View>
        )}
      </View>

      {/*   Footer   */}
      {currentControlStep !== CONTROL_STEP.BLENDANDSAVE && (
      <SafeAreaView style={styles.footerSafeArea}>
      <View style={styles.footer}>
        {/*   Control Tip Images   */}
        {isNew && (
          <React.Fragment>
            {controlTooltipInfo.addAnother && <AddAnotherTutorial />}
            {controlTooltipInfo.saveit && <PreviewTutorial />}
            {controlTooltipInfo.tutShoot && <ShootTutorial />}
          </React.Fragment>
        )}

        {/*   Control Buttons   */}
            {currentControlStep === CONTROL_STEP.ADDJUST ? (
              <View style={styles.btnsGroupWrapper}>
                <View style={styles.footerBtnWrapperSide}>
                  <FooterCircleTextButton label="UPLOAD" borderColor="#12A89F" onPress={gotoNextStep} />
                </View>
                <FooterShutterButton onPress={handleControlBtnClicked} />
                <View style={styles.footerBtnWrapperSide}>
                  <FooterCircleTextButton
                    label="NEXT"
                    borderColor="#F1592B"
                    onPress={finalizeImage}
                    disabled={!showFinalizeButton}
                  />
                </View>
              </View>
            ) : currentControlStep === CONTROL_STEP.ROTATE ? (
              <View style={styles.btnsGroupWrapper}>
                <View style={styles.footerBtnWrapper}>
                  <FooterCircleTextButton
                    label="RETAKE"
                    borderColor="#12A89F"
                    onPress={returnToCameraFromRotate}
                  />
                </View>
                {canAdjustSelectedLayer ? (
                  <FooterRotateButton onPress={handleControlBtnClicked} />
                ) : (
                  <View style={styles.footerBtnWrapper} />
                )}
                <View style={styles.footerBtnWrapper}>
                  <FooterCircleTextButton label="USE" borderColor="#F1592B" onPress={gotoNextStep} />
                </View>
              </View>
            ) : (
              <View style={styles.btnsGroupWrapper}>
                <View style={styles.footerBtnWrapper}>
                  {currentControlStep === CONTROL_STEP.PREVIEW ? (
                    <FooterCircleTextButton
                      label="EXIT"
                      borderColor="#12A89F"
                      onPress={cancelProjectWithConfirm}
                    />
                  ) : (
                    <FooterCircleTextButton
                      label="EXIT"
                      borderColor="#12A89F"
                      onPress={cancelProjectWithConfirm}
                    />
                  )}
                </View>
                {currentControlStep === CONTROL_STEP.PREVIEW ? (
                  <FooterShutterButton useAddVariant onPress={handleControlBtnClicked} />
                ) : null}
                <View style={styles.footerBtnWrapper}>
                  <TouchableOpacity onPress={() => gotoNextStep()}>
                    <Image source={footerRightBtnImg} resizeMode="contain" style={styles.buttonImage} />
                  </TouchableOpacity>
                </View>
              </View>
            )}
      </View>
      </SafeAreaView>
      )}

      <DeleteLayerConfirmModal
        visible={deleteLayerConfirmVisible}
        onCancel={handleDeleteLayerCancel}
        onConfirm={handleDeleteLayerConfirm}
      />

      {/*   Share Modal   */}
      <SharePreviewModal
        isNew={isNew}
        modalVisible={shareModalVisible}
        finalImage={mixedImage}
        onModalClosed={(nextStep) => closeShareModal(nextStep)}
      />
    </View>
    </CanvasLayoutProvider>
  );
}

export default ViewController;
