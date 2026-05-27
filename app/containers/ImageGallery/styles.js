import { StyleSheet, Dimensions } from 'react-native';

const deviceWitdh = Dimensions.get('window').width;
const isSmallDevice = Dimensions.get('window').height < 800;
const cellSize = (deviceWitdh - 30) / 2;

export const GALLERY_BG = '#FFFFFF';

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
    width: deviceWitdh,
    backgroundColor: GALLERY_BG,
  },
  gridViewport: {
    flex: 1,
    width: '100%',
    backgroundColor: GALLERY_BG,
  },
  scrollView: {
    flex: 1,
    width: '100%',
    backgroundColor: GALLERY_BG,
  },
  scrollContent: {
    flexGrow: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 5,
    backgroundColor: GALLERY_BG,
  },
  imageContainer: {
    width: cellSize,
    height: cellSize,
    margin: 5,
    overflow: 'hidden',
    backgroundColor: '#f1f1f1',
  },
  placeholderImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  galleryImageTouch: {
    ...StyleSheet.absoluteFillObject,
  },
  galleryImage: {
    width: '100%',
    height: '100%',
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

  tipsModalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  tipsModalCard: {
    width: '100%',
    maxWidth: 360,
    maxHeight: '82%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 16,
  },
  tipsModalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333333',
    textAlign: 'center',
    marginBottom: 16,
  },
  tipsModalScroll: {
    flexGrow: 0,
  },
  tipsModalScrollContent: {
    paddingBottom: 8,
  },
  tipsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 18,
  },
  tipsRowText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 21,
    color: '#444444',
    paddingLeft: 12,
    paddingTop: 4,
  },
  tipsModalCloseButton: {
    marginTop: 8,
    paddingVertical: 12,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  tipsModalCloseText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#12A89F',
  },
});
