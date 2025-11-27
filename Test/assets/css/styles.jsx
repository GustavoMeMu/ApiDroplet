import { StyleSheet, Dimensions } from 'react-native';

const { height } = Dimensions.get('window');

const styles = StyleSheet.create({
  background: {
    width: '100%',
    height: '100%',
    flex: 1
  },
  scrollContainer: {
    flexGrow: 1
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(20, 0, 40, 0.6)',
    minHeight: height,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20
  },
  menu: {
    backgroundColor: 'rgba(60, 0, 100, 0.7)',
    borderRadius: 12,
    padding: 30,
    width: '100%',
    maxWidth: 400,
    alignItems: 'center'
  },
  rightPanel: {
    backgroundColor: 'rgba(60, 0, 100, 0.7)',
    borderRadius: 12,
    padding: 20,
    width: '100%',
    maxWidth: 400
  },
  title: {
    fontSize: 24,
    color: '#d0aaff',
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center'
  },
  input: {
    borderWidth: 1,
    borderColor: '#d0aaff',
    backgroundColor: 'rgba(80, 0, 120, 0.3)',
    color: '#fff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 15
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 1,
    borderColor: '#d0aaff',
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center'
  },
  checkboxInner: {
    width: 12,
    height: 12,
    backgroundColor: '#d0aaff'
  },
  checkboxLabel: {
    color: '#fff'
  },
  button: {
    backgroundColor: '#d0aaff',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10
  },
  buttonText: {
    color: '#2a003f',
    fontSize: 16,
    fontWeight: 'bold'
  },
  link: {
    color: '#bfa3ff',
    textAlign: 'center',
    textDecorationLine: 'underline',
    marginTop: 10
  }
});

export default styles;
