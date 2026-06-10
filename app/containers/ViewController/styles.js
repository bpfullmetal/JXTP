import { Dimensions, Platform, StyleSheet } from 'react-native';

import {
  BLEND_MODE_COLUMN_MARGIN,
  BLEND_MODE_COLUMN_WIDTH,
  LAYER_PREVIEW_LEFT_PADDING,
  LAYER_THUMBNAIL_COLUMN_MARGIN,
  LAYER_THUMBNAIL_COLUMN_PADDING,
  LAYER_THUMBNAIL_COLUMN_WIDTH,
} from './previewLayout';

const deviceWitdh = Dimensions.get('window').width;
const deviceHeight = Dimensions.get('window').height;

const isSmallDevice = deviceHeight < 800;
const footerRowHeight = isSmallDevice ? 90 : 100;

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
    width: deviceWitdh,
    backgroundColor: '#FFFFFF',
  },

  // Common
  hide: {
    display: 'none',
  },
  show: {
    display: 'flex',
  },

  // Header
  headerSafeArea: {
    width: deviceWitdh,
    backgroundColor: '#f5f5f5',
    zIndex: 1,
    elevation: 1,
  },
  headerLightGrey: {
    width: deviceWitdh,
    backgroundColor: '#f5f5f5',
  },
  headerCompact: {
    height: isSmallDevice ? 38 : 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoHeaderCompact: {
    width: deviceWitdh,
    height: isSmallDevice ? 28 : 32,
  },
  headerRow: {
    position: 'relative',
    width: deviceWitdh,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLogoLayer: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 0,
  },
  headerSide: {
    flex: 1,
    zIndex: 1,
    minHeight: 44,
    paddingHorizontal: 15,
    justifyContent: 'center',
  },
  headerSideLeft: {
    alignItems: 'flex-start',
  },
  headerSideRight: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  headerCameraControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerCameraControlFlip: {
    marginLeft: 14,
  },
  headerNavText: {
    fontSize: isSmallDevice ? 16 : 17,
    color: '#757575',
    letterSpacing: 0.3,
    ...(Platform.OS === 'ios'
      ? { fontFamily: 'AvenirNextCondensed-Medium' }
      : { fontFamily: 'sans-serif-condensed', fontWeight: '500' }),
  },
  headerHelpButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: '#757575',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  headerHelpButtonText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#757575',
    marginTop: -1,
  },
  logoHeader: {
    width: deviceWitdh,
    height: isSmallDevice ? 34 : 38,
  },
  logo: {
    width: deviceWitdh,
  },
  counter: {
    width: deviceWitdh,
    marginTop: 4,
  },
  flashType: {
    width: 20,
    height: 28,
  },
  cameraType: {
    width: 28,
    height: 28,
  },

  // Content
  content: {
    width: deviceWitdh,
    flex: 1,
    minHeight: 0,
  },
  cameraPreviewContainer: {
    position: 'relative',
    width: deviceWitdh,
    height: deviceWitdh,
    overflow: 'hidden',
  },
  cameraFocusTouchArea: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 1,
  },
  focusIndicator: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: '#F9D71C',
    borderRadius: 2,
    zIndex: 2,
  },
  cameraPreviewBlock: {
    alignSelf: 'center',
  },
  cameraPreviewStage: {
    position: 'relative',
  },
  projectRatioSelector: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
    paddingTop: 12,
    paddingBottom: 4,
    paddingRight: 12,
  },
  projectRatioOption: {
    alignItems: 'center',
    marginLeft: 18,
    paddingVertical: 2,
  },
  projectRatioShapeRow: {
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 5,
  },
  projectRatioGraphic: {
    borderRadius: 0,
  },
  projectRatioGraphicIdle: {
    backgroundColor: '#D0D0D0',
  },
  projectRatioGraphicSelected: {
    backgroundColor: '#12A89F',
  },
  projectRatioLabel: {
    fontSize: 14,
    color: '#333333',
    letterSpacing: 0.2,
    ...(Platform.OS === 'ios'
      ? { fontFamily: 'AvenirNextCondensed-Regular' }
      : { fontFamily: 'sans-serif', fontWeight: '400' }),
  },
  projectRatioLabelSelected: {
    color: '#12A89F',
    ...(Platform.OS === 'ios'
      ? { fontFamily: 'AvenirNextCondensed-Medium' }
      : { fontFamily: 'sans-serif', fontWeight: '600' }),
  },
  footerBtnWrapperSide: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: deviceWitdh / 3,
    height: footerRowHeight,
  },
  footerCameraColumn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: deviceWitdh / 3,
    height: footerRowHeight,
  },
  cameraPreview: {
    width: '100%',
    height: '100%',
  },
  cameraUnavailablePlaceholder: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1A1A1A',
    paddingHorizontal: 24,
  },
  cameraUnavailableText: {
    color: '#CCCCCC',
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
  overlayImagePreview: {
    position: 'absolute',
    top: 0,
    width: deviceWitdh,
    height: deviceWitdh,
  },
  imagePreviewWrapper: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
  },
  blendScreen: {
    width: deviceWitdh,
    flex: 1,
    minHeight: 0,
  },
  blendPreviewRow: {
    flexDirection: 'row',
    alignSelf: 'center',
    alignItems: 'flex-start',
    flexShrink: 0,
  },
  blendPreviewStack: {
    position: 'relative',
  },
  filterPreviewBuilding: {
    opacity: 0,
  },
  blendProcessingLabel: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  blendProcessingLabelOpaque: {
    backgroundColor: '#FFFFFF',
  },
  blendProcessingSpinner: {
    marginBottom: 10,
  },
  blendProcessingText: {
    fontSize: 13,
    color: '#666666',
    ...(Platform.OS === 'ios'
      ? { fontFamily: 'AvenirNextCondensed-Medium' }
      : { fontFamily: 'sans-serif-condensed', fontWeight: '500' }),
  },
  blendModesColumn: {
    width: BLEND_MODE_COLUMN_WIDTH,
    marginLeft: BLEND_MODE_COLUMN_MARGIN,
    paddingHorizontal: 4,
    backgroundColor: '#FFFFFF',
    flexShrink: 0,
  },
  imageBlendPreviewWrapper: {
    flexShrink: 0,
    alignItems: 'center',
  },
  imageBlendPreviewWrapperFill: {
    flex: 1,
    width: deviceWitdh,
    minHeight: 0,
    alignItems: 'center',
  },
  blendLayerStackBase: {
    position: 'relative',
    width: '100%',
    height: '100%',
  },
  blendLayerStackOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  imageBlendPreviewCotainer: {
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
  },
  imageBlendLayerImage: {
    width: '100%',
    height: '100%',
  },
  previewScaleOuter: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  blendLayersPanel: {
    width: deviceWitdh,
    flex: 1,
    flexShrink: 1,
    minHeight: 96,
    backgroundColor: '#FFFFFF',
  },
  blendLayersScrollContent: {
    paddingVertical: 8,
    paddingBottom: 48,
  },
  blendLayerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 8,
  },
  blendLayerThumbnailWrap: {
    position: 'relative',
    marginRight: 12,
  },
  blendLayerThumbnail: {
    width: 52,
    height: 52,
    borderRadius: 6,
    backgroundColor: '#dddddd',
  },
  blendLayerThumbnailHidden: {
    opacity: 0.35,
  },
  blendLayerThumbnailHiddenBadge: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  blendLayerRowBody: {
    flex: 1,
  },
  blendLayerRowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  blendLayerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  blendLayerActionButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  blendLayerHideButton: {
    backgroundColor: '#12A89F',
  },
  blendLayerHideButtonActive: {
    backgroundColor: '#757575',
  },
  blendLayerDeleteButton: {
    backgroundColor: '#F1592B',
  },
  blendLayerLabel: {
    fontSize: 12,
    color: '#757575',
    ...(Platform.OS === 'ios'
      ? { fontFamily: 'AvenirNextCondensed-Medium' }
      : { fontFamily: 'sans-serif-condensed', fontWeight: '500' }),
  },
  blendLayerOpacitySlider: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    marginHorizontal: 10,
  },
  imagePreviewCotainer: {
    position: 'relative',
    overflow: 'hidden',
  },
  imagePreview: {
    width: deviceWitdh,
    height: deviceWitdh,
  },
  checkbox: {
    width: 20,
    height: 20,
    marginRight: 10,
  },

  // Taking Picture Animation
  takingPicture: {
    width: '100%',
    height: '100%',
    position: 'absolute',
    top: 0,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    zIndex: 4,
  },
  takingPictureGreen: {
    width: deviceWitdh * 1.3,
    height: deviceWitdh * 1.3,
    marginTop: -deviceWitdh * 0.075,
  },
  takingPictureOrange: {
    width: deviceWitdh * 1.3,
    height: deviceWitdh * 1.3,
    marginTop: -deviceWitdh * 0.7,
  },

  // Opacity Slider
  opacitySliderWrapper: {
    width: deviceWitdh - 30,
  },
  adjustTransTip: {
    width: deviceWitdh,
    height: 40,
    marginTop: isSmallDevice ? -40 : -30,
  },
  opacitySliderContainer: {
    width: '100%',
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  opacitySliderContainerDisabled: {
    opacity: 0.45,
  },
  transparencySliderImage: {
    width: 20,
    height: 20,
  },
  layerPreviewRow: {
    flexDirection: 'row',
    alignSelf: 'center',
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  layerControlsWrapper: {
    width: deviceWitdh,
    marginTop: 12,
    paddingHorizontal: 15,
  },
  layerThumbnailColumn: {
    width: LAYER_THUMBNAIL_COLUMN_WIDTH,
    marginLeft: LAYER_THUMBNAIL_COLUMN_MARGIN,
    paddingHorizontal: LAYER_THUMBNAIL_COLUMN_PADDING,
    backgroundColor: '#FFFFFF',
    flexShrink: 0,
  },
  layerThumbnailScroll: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 10,
  },
  layerThumbnailScrollVertical: {
    flexDirection: 'column',
    alignItems: 'center',
    paddingBottom: 4,
  },
  layerThumbnail: {
    width: 64,
    height: 64,
    marginRight: 10,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: 'transparent',
    overflow: 'hidden',
  },
  layerThumbnailVertical: {
    width: 56,
    height: 56,
    marginRight: 0,
    marginBottom: 8,
  },
  layerThumbnailSelected: {
    borderColor: '#12A89F',
  },
  layerThumbnailBase: {
    opacity: 0.75,
  },
  layerThumbnailHidden: {
    borderColor: '#BDBDBD',
  },
  layerThumbnailImage: {
    width: '100%',
    height: '100%',
  },
  layerThumbnailImageHidden: {
    opacity: 0.35,
  },
  layerThumbnailHiddenBadge: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  layerThumbnailHiddenLabel: {
    marginTop: 2,
    fontSize: 9,
    color: '#FFFFFF',
    letterSpacing: 0.2,
    textTransform: 'uppercase',
    ...(Platform.OS === 'ios'
      ? { fontFamily: 'AvenirNextCondensed-Medium' }
      : { fontFamily: 'sans-serif-condensed', fontWeight: '500' }),
  },
  layerOpacitySlider: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    marginHorizontal: 10,
  },

  // Footer
  footerSafeArea: {
    width: deviceWitdh,
    backgroundColor: '#FFFFFF',
  },
  footer: {
    width: deviceWitdh,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    paddingTop: 4,
    paddingBottom: isSmallDevice ? 4 : 8,
    overflow: 'visible',
  },

  // Tip
  shareItTip: {
    position: 'absolute',
    bottom: isSmallDevice ? 90 : 107,
    right: isSmallDevice ? -80 : -60,
    height: isSmallDevice ? 55 : 60,
  },
  tutShootTip: {
    position: 'absolute',
    bottom: isSmallDevice ? 80 : 100,
    right: -50,
    width: deviceWitdh,
    height: isSmallDevice ? 65 : 75,
  },
  tutorialAddAnotherWrapper: {
    position: 'absolute',
    bottom: isSmallDevice ? 78 : 98,
    left: 0,
    width: (deviceWitdh * 2) / 3,
    alignItems: 'center',
    zIndex: 5,
  },
  tutorialClusterWrapper: {
    position: 'absolute',
    bottom: isSmallDevice ? 78 : 98,
    left: 0,
    width: deviceWitdh,
    alignItems: 'flex-end',
    paddingRight: deviceWitdh / 6 - (isSmallDevice ? 46 : 52),
    zIndex: 5,
  },
  tutorialClusterRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tutorialClusterOr: {
    marginHorizontal: -2,
    zIndex: 2,
  },
  tutorialShootWrapper: {
    position: 'absolute',
    bottom: isSmallDevice ? 78 : 98,
    left: 0,
    width: deviceWitdh,
    zIndex: 5,
  },
  tutorialShootRow: {
    width: deviceWitdh,
    flexDirection: 'row',
    alignItems: 'flex-end',
    position: 'relative',
  },
  tutorialShootColumn: {
    width: deviceWitdh / 3,
    alignItems: 'center',
  },
  tutorialOrAnchor: {
    position: 'absolute',
    bottom: 14,
    zIndex: 2,
  },
  tutorialBubbleColumn: {
    alignItems: 'center',
  },
  tutorialBubble: {
    backgroundColor: '#12A89F',
    paddingVertical: 10,
    paddingHorizontal: 12,
    minWidth: 108,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tutorialBubbleText: {
    color: '#FFFFFF',
    fontSize: isSmallDevice ? 14 : 15,
    letterSpacing: 0.3,
    textAlign: 'center',
    lineHeight: isSmallDevice ? 17 : 18,
    ...(Platform.OS === 'ios'
      ? { fontFamily: 'AvenirNextCondensed-Medium' }
      : { fontFamily: 'sans-serif-condensed', fontWeight: '500' }),
  },
  tutorialBubbleTail: {
    width: 0,
    height: 0,
    borderLeftWidth: 9,
    borderRightWidth: 9,
    borderTopWidth: 11,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#12A89F',
    marginTop: -1,
  },
  tutorialOrCircle: {
    width: isSmallDevice ? 36 : 38,
    height: isSmallDevice ? 36 : 38,
    borderRadius: isSmallDevice ? 18 : 19,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 0,
  },
  tutorialOrText: {
    color: '#FFFFFF',
    fontSize: isSmallDevice ? 13 : 14,
    letterSpacing: 0.1,
    textAlign: 'center',
    includeFontPadding: false,
    textAlignVertical: 'center',
    ...(Platform.OS === 'ios'
      ? { fontFamily: 'AvenirNextCondensed-Medium' }
      : { fontFamily: 'sans-serif-condensed', fontWeight: '500' }),
  },

  // Control Buttons
  btnsGroupWrapper: {
    width: deviceWitdh,
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    overflow: 'visible',
  },
  footerBtnWrapper: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: deviceWitdh / 3,
    height: isSmallDevice ? 90 : 100,
  },
  cameraImage: {
    width: isSmallDevice ? 180 : 200,
    height: isSmallDevice ? 90 : 100,
  },
  rotateImage: {
    width: 40,
    height: 40,
  },
  buttonImage: {
    width: isSmallDevice ? 52 : 57,
    height: isSmallDevice ? 52 : 57,
  },
  footerCircleButton: {
    width: isSmallDevice ? 52 : 57,
    height: isSmallDevice ? 52 : 57,
    borderRadius: isSmallDevice ? 26 : 28.5,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  footerCircleButtonText: {
    fontSize: isSmallDevice ? 12 : 13,
    color: '#757575',
    letterSpacing: 0.2,
    textAlign: 'center',
    ...(Platform.OS === 'ios'
      ? { fontFamily: 'AvenirNextCondensed-Medium' }
      : { fontFamily: 'sans-serif-condensed', fontWeight: '500' }),
  },
  footerCircleButtonDisabled: {
    opacity: 0.55,
  },
  footerCircleButtonTextDisabled: {
    color: '#BDBDBD',
  },

  // Blend Mode
  blendModeScrollView: {
    width: deviceWitdh,
    flexShrink: 0,
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'scroll',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    paddingTop: 4,
    paddingBottom: 6,
  },
  blendModeScrollViewVertical: {
    flexShrink: 0,
    position: 'relative',
    backgroundColor: '#FFFFFF',
    borderLeftWidth: 1,
    borderLeftColor: '#e0e0e0',
  },
  blendModeList: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingTop: 4,
    paddingBottom: 4,
  },
  blendModeListVertical: {
    flexDirection: 'column',
    alignItems: 'center',
    paddingVertical: 4,
  },
  blendModeItem: {
    width: 76,
    height: 80,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  blendModeImage: {
    width: 40,
    height: 40,
  },
  blendModeLabel: {
    marginTop: 6,
    fontSize: 11,
    lineHeight: 13,
    letterSpacing: 0.4,
    color: '#666666',
    fontFamily: 'AvenirNextCondensed-Regular',
    textAlign: 'center',
    width: 76,
  },
  underSelectorWrapper: {
    width: '100%',
    height: 3,
    position: 'absolute',
    top: 79,
    left: 0,
  },
  underSelectorWrapperVertical: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 76,
  },
  underSelector: {
    position: 'absolute',
    top: 0,
    width: 30,
    height: 3,
    backgroundColor: 'grey',
  },
  layerPreviewStack: {
    position: 'relative',
    width: deviceWitdh,
  },
  layerStackZoomSurface: {
    zIndex: 2,
  },
  positionLayerHint: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 14,
    alignItems: 'center',
    zIndex: 12,
  },
  positionLayerHintPill: {
    backgroundColor: 'rgba(0, 0, 0, 0.58)',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    maxWidth: deviceWitdh - 48,
  },
  positionLayerHintText: {
    color: '#FFFFFF',
    fontSize: isSmallDevice ? 12 : 13,
    letterSpacing: 0.2,
    textAlign: 'center',
    ...(Platform.OS === 'ios'
      ? { fontFamily: 'AvenirNextCondensed-Medium' }
      : { fontFamily: 'sans-serif-condensed', fontWeight: '500' }),
  },
  layerPreviewStackWithThumbnails: {
    marginLeft: LAYER_PREVIEW_LEFT_PADDING,
  },
  layerStackActions: {
    position: 'absolute',
    right: 14,
    bottom: 14,
    zIndex: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  layerActionButton: {
    width: isSmallDevice ? 40 : 44,
    height: isSmallDevice ? 40 : 44,
    borderRadius: isSmallDevice ? 20 : 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  layerHideButton: {
    backgroundColor: '#12A89F',
    marginRight: 10,
  },
  layerHideButtonActive: {
    backgroundColor: '#757575',
  },
  layerDeleteButton: {
    backgroundColor: '#F1592B',
  },
  deleteLayerModalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  deleteLayerModalCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 16,
  },
  deleteLayerModalMessage: {
    fontSize: 15,
    lineHeight: 21,
    color: '#333333',
    textAlign: 'center',
    marginBottom: 18,
  },
  deleteLayerModalCheckboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  deleteLayerModalCheckboxLabel: {
    flex: 1,
    fontSize: 14,
    color: '#555555',
  },
  deleteLayerModalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingTop: 12,
  },
  deleteLayerModalButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
  },
  deleteLayerModalDeleteButton: {
    borderLeftWidth: 1,
    borderLeftColor: '#E0E0E0',
  },
  deleteLayerModalCancelText: {
    fontSize: 16,
    color: '#12A89F',
  },
  deleteLayerModalDeleteText: {
    fontSize: 16,
    color: '#F1592B',
    fontWeight: '600',
  },

  // Share Modal
  modalContentWrapper: {
    position: 'relative',
    width: deviceWitdh,
    height: deviceHeight * (isSmallDevice ? 0.9 : 0.8),
    paddingTop: isSmallDevice ? 5 : 10,
    borderRadius: 10,
  },
  modalFooter: {
    bottom: isSmallDevice ? 20 : 50,
  },
});
