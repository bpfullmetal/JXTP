import { StyleSheet, Dimensions } from 'react-native';

const deviceWitdh = Dimensions.get('window').width;
const isSmallDevice = Dimensions.get('window').height < 800;

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
    width: deviceWitdh,
    backgroundColor: '#FFFFFF',
  },
  imagePreview: {
    flex: 1,
    width: deviceWitdh - 30,
    marginHorizontal: 15,
    minHeight: 0,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  footerSafeArea: {
    width: deviceWitdh,
    backgroundColor: '#FFFFFF',
  },
  btnsGroupWrapper: {
    width: deviceWitdh,
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
    paddingBottom: isSmallDevice ? 8 : 16,
  },
  footerBtnWrapper: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: deviceWitdh / 3,
    height: isSmallDevice ? 90 : 100,
  },
  buttonImage: {
    width: isSmallDevice ? 52 : 57,
    height: isSmallDevice ? 52 : 57,
  },
  buttonDelete: {
    width: isSmallDevice ? 42 : 44,
    height: isSmallDevice ? 42 : 44,
  },
});
