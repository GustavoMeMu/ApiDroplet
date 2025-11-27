import React, { useEffect, useState, useContext } from 'react';
import {
  View, Text, StyleSheet, ImageBackground, FlatList,
  ActivityIndicator, Button, Alert, Modal, TextInput
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SessionContext } from './SessionContext';

const MaximosGanadoresScreen = () => {

  const { token, user } = useContext(SessionContext);
  

  const isAdmin = token && user && user.estado === 0;

  const [ganadores, setGanadores] = useState([]);
  const [loading, setLoading] = useState(true);


  const [modalAgregar, setModalAgregar] = useState(false);
  const [modalEditar, setModalEditar] = useState(false);
  const [modalEliminar, setModalEliminar] = useState(false);


  const [nombre, setNombre] = useState('');
  const [pais, setPais] = useState('');
  const [victorias, setVictorias] = useState('');
  const [titulos, setTitulos] = useState('');

  const [seleccionado, setSeleccionado] = useState(null);

  const obtenerGanadores = async () => {
    try {
      const respuesta = await fetch('https://novenosis.xyz:3013/formula1/maximosganadores', {
        method: 'GET',
        headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
        },
        credentials: 'include'
      });

      const datos = await respuesta.json();
      setGanadores(Array.isArray(datos) ? datos : datos.maximosganadores || []);
    } catch (error) {
      console.error('❌ Error al obtener ganadores:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    obtenerGanadores();
  }, []);

  const confirmarAgregar = async () => {
    try {
      const respuesta = await fetch('https://novenosis.xyz:3013/formula1/agregarMaximoGanador', {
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
          victorias: parseInt(victorias),
          titulos: parseInt(titulos)
        })
      });

      const texto = await respuesta.text();
      let data;
      try { data = JSON.parse(texto); } catch (e) { data = { msj: texto }; }

      if (respuesta.ok) {
        Alert.alert('🏆 Ganador agregado');
        setModalAgregar(false);
        limpiarFormulario();
        obtenerGanadores();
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
      const respuesta = await fetch(`https://novenosis.xyz:3013/formula1/editarMaximoGanador/${seleccionado.nombre}`, {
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
          victorias: parseInt(victorias), 
          titulos: parseInt(titulos) 
        })
      });
      
      const textoRespuesta = await respuesta.text();
      
      if (respuesta.ok) {
        Alert.alert('✏️ Registro editado');
        setModalEditar(false);
        limpiarFormulario();
        obtenerGanadores();
      } else {
        Alert.alert('❌ Error', 'No se pudo editar el registro');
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
        `https://novenosis.xyz:3013/formula1/eliminarMaximoGanador/${seleccionado.nombre}`,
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
        Alert.alert('🗑️ Registro eliminado');
        setModalEliminar(false);
        obtenerGanadores();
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
    setVictorias(''); 
    setTitulos('');
  };

  const abrirModalEditar = (item) => {
    setSeleccionado(item);
    setNombre(item.nombre);
    setPais(item.pais);
    setVictorias(item.victorias.toString());
    setTitulos(item.titulos.toString());
    setModalEditar(true);
  };

  return (
    <ImageBackground
      source={require('./assets/imagenes/fondo.jpeg')}
      style={styles.background}
      resizeMode="cover"
    >
      <SafeAreaView style={styles.overlay}>
        <Text style={styles.title}>🏆 Máximos Ganadores</Text>

        {isAdmin && (
          <Button title="➕ Agregar Ganador" onPress={() => setModalAgregar(true)} color="#d0aaff" />
        )}

        {loading ? (
          <ActivityIndicator size="large" color="#d0aaff" />
        ) : (
          <FlatList
            data={ganadores}
            keyExtractor={(item, index) => item._id?.toString() || index.toString()}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <Text style={styles.name}>{item.nombre}</Text>
                <Text style={styles.detail}>País: {item.pais}</Text>
                <Text style={styles.detail}>Victorias: {item.victorias}</Text>
                <Text style={styles.detail}>Títulos: {item.titulos}</Text>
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
                        setSeleccionado(item);
                        setModalEliminar(true);
                      }}
                    />
                  </View>
                )}
              </View>
            )}
          />
        )}

        {/* 🔹 Modal Agregar */}
        <Modal visible={modalAgregar} animationType="slide" transparent={true}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Agregar Ganador</Text>

              <TextInput style={styles.input} placeholder="Nombre" value={nombre} onChangeText={setNombre} />
              <TextInput style={styles.input} placeholder="País" value={pais} onChangeText={setPais} />
              <TextInput style={styles.input} placeholder="Victorias" keyboardType="numeric" value={victorias} onChangeText={setVictorias} />
              <TextInput style={styles.input} placeholder="Títulos" keyboardType="numeric" value={titulos} onChangeText={setTitulos} />

              <View style={styles.buttonsRow}>
                <Button title="Cancelar" onPress={() => setModalAgregar(false)} color="#888" />
                <Button title="Confirmar" onPress={confirmarAgregar} color="#28a745" />
              </View>
            </View>
          </View>
        </Modal>

        {/* 🔹 Modal Editar */}
        <Modal visible={modalEditar} animationType="slide" transparent={true}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Editar Ganador</Text>

              <TextInput style={styles.input} placeholder="Nombre" value={nombre} onChangeText={setNombre} />
              <TextInput style={styles.input} placeholder="País" value={pais} onChangeText={setPais} />
              <TextInput style={styles.input} placeholder="Victorias" keyboardType="numeric" value={victorias} onChangeText={setVictorias} />
              <TextInput style={styles.input} placeholder="Títulos" keyboardType="numeric" value={titulos} onChangeText={setTitulos} />

              <View style={styles.buttonsRow}>
                <Button title="Cancelar" onPress={() => setModalEditar(false)} color="#888" />
                <Button title="Confirmar" onPress={confirmarEditar} color="#28a745" />
              </View>
            </View>
          </View>
        </Modal>

        {/* 🔹 Modal Eliminar */}
        <Modal visible={modalEliminar} animationType="fade" transparent={true}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>
                ¿Eliminar a {seleccionado?.nombre}?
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

export default MaximosGanadoresScreen;