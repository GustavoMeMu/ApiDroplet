import React, { useEffect, useState, useContext } from 'react';
import {
  View, Text, StyleSheet, ImageBackground, FlatList,
  ActivityIndicator, Button, Alert, Modal, TextInput
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SessionContext } from './SessionContext';

const PistasScreen = () => {

  const { token, user } = useContext(SessionContext);
  
  const isAdmin = token && user && user.estado === 0;

  const [pistas, setPistas] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalAgregar, setModalAgregar] = useState(false);
  const [modalEditar, setModalEditar] = useState(false);
  const [modalEliminar, setModalEliminar] = useState(false);


  const [nombre, setNombre] = useState('');
  const [pais, setPais] = useState('');
  const [longitud, setLongitud] = useState('');
  const [vueltas, setVueltas] = useState('');

  const [pistaSeleccionada, setPistaSeleccionada] = useState(null);


  const obtenerPistas = async () => {
    try {
      const respuesta = await fetch('https://novenosis.xyz:3013/formula1/pistas', {
        method: 'GET',
        headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
        },
        credentials: 'include'
      });

      const datos = await respuesta.json();
      setPistas(Array.isArray(datos) ? datos : datos.pistas || []);
    } catch (error) {
      console.error('❌ Error al obtener pistas:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    obtenerPistas();
  }, []);


  const confirmarAgregar = async () => {
    try {
      const respuesta = await fetch('https://novenosis.xyz:3013/formula1/agregarPista', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'token': token
        },
        credentials: 'include',
        body: JSON.stringify({
          nombre,
          pais,
          longitud_km: parseFloat(longitud),
          vueltas: parseInt(vueltas)
        })
      });

      const texto = await respuesta.text();
      let data;
      try { data = JSON.parse(texto); } catch (e) { data = { msj: texto }; }

      if (respuesta.ok) {
        Alert.alert('🏁 Pista agregada');
        setModalAgregar(false);
        limpiarFormulario();
        obtenerPistas();
      } else {
        Alert.alert('❌ Error', data?.msj || data?.message || 'No se pudo agregar');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error de conexión');
    }
  };

  const confirmarEditar = async () => {
    try {
      const respuesta = await fetch(`https://novenosis.xyz:3013/formula1/editarPista/${pistaSeleccionada.nombre}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'token': token 
        },
        credentials: 'include',
        body: JSON.stringify({ 
          nombre, 
          pais, 
          longitud_km: parseFloat(longitud), 
          vueltas: parseInt(vueltas) 
        })
      });
      
      const textoRespuesta = await respuesta.text();
      
      if (respuesta.ok) {
        Alert.alert('✏️ Pista editada');
        setModalEditar(false);
        limpiarFormulario();
        obtenerPistas();
      } else {
        Alert.alert('❌ Error', 'No se pudo editar la pista');
        console.log("Error server edit:", textoRespuesta);
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error de conexión');
    }
  };


  const confirmarEliminar = async () => {
    try {
      const respuesta = await fetch(
        `https://novenosis.xyz:3013/formula1/eliminarPista/${pistaSeleccionada.nombre}`,
        {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
            'token': token,
            'x-access-token': token
          },
          credentials: 'include'
        }
      );

      const texto = await respuesta.text();
      let data;
      try { data = JSON.parse(texto); } catch (e) { data = { msj: texto }; }

      if (respuesta.ok) {
        Alert.alert('🗑️ Pista eliminada');
        setModalEliminar(false);
        obtenerPistas();
      } else {
        Alert.alert('❌ Error', data?.msj || texto || 'No se pudo eliminar');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error de conexión');
    }
  };

  const limpiarFormulario = () => {
    setNombre(''); 
    setPais(''); 
    setLongitud(''); 
    setVueltas('');
  };

  const abrirModalEditar = (item) => {
    setPistaSeleccionada(item);
    setNombre(item.nombre);
    setPais(item.pais);
    setLongitud(item.longitud_km.toString());
    setVueltas(item.vueltas.toString());
    setModalEditar(true);
  };

  return (
    <ImageBackground
      source={require('./assets/imagenes/fondo.jpeg')}
      style={styles.background}
      resizeMode="cover"
    >
      <SafeAreaView style={styles.overlay}>
        <Text style={styles.title}>🏁 Pistas</Text>

        {isAdmin && (
          <Button title="➕ Agregar pista" onPress={() => setModalAgregar(true)} color="#d0aaff" />
        )}

        {loading ? (
          <ActivityIndicator size="large" color="#d0aaff" />
        ) : (
          <FlatList
            data={pistas}
            keyExtractor={(item, index) => item._id?.toString() || index.toString()}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <Text style={styles.name}>{item.nombre}</Text>
                <Text style={styles.detail}>País: {item.pais}</Text>
                <Text style={styles.detail}>Longitud: {item.longitud_km} km</Text>
                <Text style={styles.detail}>Vueltas: {item.vueltas}</Text>

                {isAdmin && (
                  <View style={styles.buttonsRow}>
                    <Button
                      title="✏️ Editar"
                      color="#ffaa00"
                      onPress={() => abrirModalEditar(item)}
                    />

                    <Button
                      title="🗑️ Eliminar"
                      color="#ff4444"
                      onPress={() => {
                        setPistaSeleccionada(item);
                        setModalEliminar(true);
                      }}
                    />
                  </View>
                )}
              </View>
            )}
          />
        )}


        <Modal visible={modalAgregar} animationType="slide" transparent={true}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Agregar Pista</Text>

              <TextInput style={styles.input} placeholder="Nombre" value={nombre} onChangeText={setNombre} />
              <TextInput style={styles.input} placeholder="País" value={pais} onChangeText={setPais} />
              <TextInput style={styles.input} placeholder="Longitud (km)" keyboardType="numeric" value={longitud} onChangeText={setLongitud} />
              <TextInput style={styles.input} placeholder="Vueltas" keyboardType="numeric" value={vueltas} onChangeText={setVueltas} />

              <View style={styles.buttonsRow}>
                <Button title="Cancelar" onPress={() => setModalAgregar(false)} color="#888" />
                <Button title="Confirmar" onPress={confirmarAgregar} color="#28a745" />
              </View>
            </View>
          </View>
        </Modal>

        <Modal visible={modalEditar} animationType="slide" transparent={true}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Editar Pista</Text>

              <TextInput style={styles.input} placeholder="Nombre" value={nombre} onChangeText={setNombre} />
              <TextInput style={styles.input} placeholder="País" value={pais} onChangeText={setPais} />
              <TextInput style={styles.input} placeholder="Longitud (km)" keyboardType="numeric" value={longitud} onChangeText={setLongitud} />
              <TextInput style={styles.input} placeholder="Vueltas" keyboardType="numeric" value={vueltas} onChangeText={setVueltas} />

              <View style={styles.buttonsRow}>
                <Button title="Cancelar" onPress={() => setModalEditar(false)} color="#888" />
                <Button title="Confirmar" onPress={confirmarEditar} color="#28a745" />
              </View>
            </View>
          </View>
        </Modal>
        <Modal visible={modalEliminar} animationType="fade" transparent={true}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>
                ¿Eliminar pista {pistaSeleccionada?.nombre}?
              </Text>

              <View style={styles.buttonsRow}>
                <Button title="Cancelar" onPress={() => setModalEliminar(false)} color="#888" />
                <Button title="Confirmar" onPress={confirmarEliminar} color="#ff4444" />
              </View>
            </View>
          </View>
        </Modal>

      </SafeAreaView>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: { flex: 1, width: '100%', height: '100%' },
  overlay: { flex: 1, padding: 20, backgroundColor: 'rgba(20,0,40,0.6)' },
  title: { fontSize: 24, color: '#fff', fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  card: {
    backgroundColor: 'rgba(60,0,100,0.7)',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10
  },
  name: { fontSize: 18, color: '#d0aaff', fontWeight: 'bold' },
  detail: { fontSize: 14, color: '#fff' },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)'
  },
  modalContent: {
    backgroundColor: '#fff',
    margin: 20,
    padding: 20,
    borderRadius: 10
  },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 15 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    marginBottom: 10,
    borderRadius: 5
  },
  buttonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10
  }
});

export default PistasScreen;