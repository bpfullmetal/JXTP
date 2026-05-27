import { StyleSheet, Dimensions } from 'react-native';

import { TUTORIAL_BG } from './tutorialTheme';

const deviceWitdh = Dimensions.get('window').width;
const isSmallDevice = Dimensions.get('window').height < 800;

export const GET_STARTED_GAP = 30;
const GET_STARTED_TEXT_HEIGHT = 22;
const CAMERA_BUTTON_HEIGHT = isSmallDevice ? 90 : 100;
const FOOTER_VERTICAL_PADDING = 4 + (isSmallDevice ? 8 : 16);

/** Scroll padding so tutorial content clears the floating GET STARTED! + camera button. */
export const FOOTER_OVERLAY_RESERVE =
  GET_STARTED_TEXT_HEIGHT + GET_STARTED_GAP + CAMERA_BUTTON_HEIGHT + FOOTER_VERTICAL_PADDING;

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
    width: deviceWitdh,
    backgroundColor: TUTORIAL_BG,
  },
  content: {
    flex: 1,
    width: deviceWitdh,
    minHeight: 0,
    backgroundColor: TUTORIAL_BG,
  },
  footerOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    width: deviceWitdh,
    backgroundColor: 'transparent',
    alignItems: 'center',
    paddingTop: 4,
    paddingBottom: isSmallDevice ? 8 : 16,
  },
  footer: {
    width: deviceWitdh,
    backgroundColor: 'transparent',
    alignItems: 'center',
  },

  tutorialScroll: {
    flex: 1,
    width: deviceWitdh,
    backgroundColor: TUTORIAL_BG,
  },
  tutorialScrollContent: {
    flexGrow: 1,
    paddingBottom: FOOTER_OVERLAY_RESERVE,
  },
  tutorialBody: {
    paddingTop: isSmallDevice ? 32 : 44,
    paddingHorizontal: 16,
  },
  stepBlock: {
    marginBottom: isSmallDevice ? 24 : 32,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    minHeight: 32,
  },
  stepTextBlock: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 4,
  },
  stepTextLeft: {
    alignItems: 'flex-end',
    paddingRight: 8,
  },
  stepTextRight: {
    alignItems: 'flex-start',
    paddingLeft: 8,
  },
  stepText: {
    width: '100%',
  },
  stepTextAlignLeft: {
    textAlign: 'left',
  },
  stepTextAlignRight: {
    textAlign: 'right',
  },
  stepSide: {
    flex: 1,
    minWidth: 0,
  },
  stepIllustrationRow: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  getStartedText: {
    fontSize: 16,
    letterSpacing: 0.8,
    marginBottom: GET_STARTED_GAP,
  },
});
