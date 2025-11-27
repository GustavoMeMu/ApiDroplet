import React, { useState, useContext } from 'react';
import {
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ImageBackground,
  ActivityIndicator
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SessionContext } from './SessionContext';
import { SafeAreaView } from 'react-native-safe-area-context';

const LoginScreen = () => {
  const [usuario, setUsuario] = useState('');
  const [passwordLogin, setPasswordLogin] = useState('');
  const [loading, setLoading] = useState(false);

  const navigation = useNavigation();
  
  const { iniciarSesion } = useContext(SessionContext);

  const handleLogin = async () => {
    if (!usuario || !passwordLogin) {
      return alert('Debes ingresar usuario y contraseña');
    }

    setLoading(true);
    try {
      const response = await fetch('https://novenosis.xyz:3013/formula1/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usuario, password: passwordLogin })
      });

      const data = await response.json();
      console.log('Respuesta login:', data);

      if (response.status === 200 && data.token) {
        if (data.rol === "Inhabilitado") {
          alert("Su cuenta ha sido inhabilitada");
        } else {
          
          const userData = {
            nombre: data.usuario,
            rol: data.rol,
            estado: data.estado 
          };

          await iniciarSesion(data.token, userData); 
          
          alert(`✅ Bienvenido ${data.usuario}`);
          
          setTimeout(() => {
            navigation.navigate('Home');
          }, 1000);
        }
      } else {
        alert(`❌ Error: ${data.msj || 'Credenciales incorrectas'}`);
      }
    } catch (error) {
      console.error('Error en login:', error);
      alert('Error al conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground
      source={require('./assets/imagenes/fondo.jpeg')}
      style={styles.background}
      resizeMode="cover"
    >
      <SafeAreaView style={styles.overlay}>
        <Text style={styles.title}>🔐 Iniciar sesión</Text>

        <TextInput
          style={styles.input}
          placeholder="Usuario"
          placeholderTextColor="#ccc"
          onChangeText={setUsuario}
          value={usuario}
        />
        <TextInput
          style={styles.input}
          placeholder="Contraseña"
          placeholderTextColor="#ccc"
          secureTextEntry
          onChangeText={setPasswordLogin}
          value={passwordLogin}
        />

        <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#2a003f" />
          ) : (
            <Text style={styles.buttonText}>Ingresar ahora</Text>
          )}
        </TouchableOpacity>
      </SafeAreaView>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: { flex: 1, width: '100%', height: '100%' },
  overlay: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: 'rgba(20,0,40,0.6)' },
  title: { fontSize: 24, color: '#d0aaff', fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  input: {
    borderWidth: 1,
    borderColor: '#d0aaff',
    backgroundColor: 'rgba(80,0,120,0.3)',
    color: '#fff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 15
  },
  button: {
    backgroundColor: '#d0aaff',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center'
  },
  buttonText: { color: '#2a003f', fontSize: 16, fontWeight: 'bold' }
});

export default LoginScreen;