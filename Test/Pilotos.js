import React, { useEffect, useState, useContext } from 'react';
import {
    View, Text, StyleSheet, ImageBackground, FlatList,
    ActivityIndicator, Button, Alert, Modal, TextInput
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SessionContext } from './SessionContext';

const PilotosScreen = () => {
    const [pilotos, setPilotos] = useState([]);
    const [loading, setLoading] = useState(true);

    
    const { token, user } = useContext(SessionContext);
    
    
    const isAdmin = token && user && user.estado === 0;

    
    const [modalAgregar, setModalAgregar] = useState(false);
    const [modalEditar, setModalEditar] = useState(false);
    const [modalEliminar, setModalEliminar] = useState(false);

    const [nombre, setNombre] = useState('');
    const [equipo, setEquipo] = useState('');
    const [numero, setNumero] = useState('');
    const [pilotoSeleccionado, setPilotoSeleccionado] = useState(null);

    const obtenerPilotos = async () => {
        try {
            const respuesta = await fetch('https://novenosis.xyz:3013/formula1/pilotos', {
                method: 'GET',
                credentials: 'include' 
            });
            const datos = await respuesta.json();
            setPilotos(Array.isArray(datos) ? datos : datos.pilotos || []);
        } catch (error) {
            console.error('❌ Error al obtener pilotos:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        obtenerPilotos();
    }, []);

   
    const confirmarAgregar = async () => {
        try {
            const respuesta = await fetch('https://novenosis.xyz:3013/formula1/agregarPiloto', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                    'token': token
                },
                credentials: 'include',
                body: JSON.stringify({ nombre, equipo, numero: parseInt(numero) })
            });

            const textoRespuesta = await respuesta.text();
            let data;
            try { data = JSON.parse(textoRespuesta); } catch(e) { data = { message: textoRespuesta }; }

            if (respuesta.ok) {
                Alert.alert('✅ Piloto agregado');
                setModalAgregar(false);
                setNombre(''); setEquipo(''); setNumero('');
                obtenerPilotos();
            } else {
                Alert.alert('❌ Error', data?.msj || data?.message || 'Error desconocido');
            }
        } catch (error) {
            console.error('Error en fetch:', error);
        }
    };

    const confirmarEditar = async () => {
        try {
            const respuesta = await fetch(`https://novenosis.xyz:3013/formula1/editarPiloto/${pilotoSeleccionado.nombre}`, {
                method: 'PUT',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                    'token': token 
                },
                credentials: 'include',
                body: JSON.stringify({ nombre, equipo, numero: parseInt(numero) })
            });
            
            const textoRespuesta = await respuesta.text();
            
            if (respuesta.ok) {
                Alert.alert('✏️ Piloto editado');
                setModalEditar(false);
                obtenerPilotos();
            } else {
                Alert.alert('❌ Error', 'No se pudo editar el piloto');
                console.log("Error server edit:", textoRespuesta);
            }
        } catch (error) {
            console.error(error);
        }
    };

    // 🔹 Eliminar piloto
    const confirmarEliminar = async () => {
        try {
            const respuesta = await fetch(`https://novenosis.xyz:3013/formula1/eliminarPiloto/${pilotoSeleccionado.nombre}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`, 
                    'token': token,                     
                    'x-access-token': token             
                },
                credentials: 'include' 
            });

            const textoRespuesta = await respuesta.text();
            let data;
            try { data = JSON.parse(textoRespuesta); } catch (e) { data = { msj: textoRespuesta }; }

            if (respuesta.ok) {
                Alert.alert('🗑️ Piloto eliminado');
                setModalEliminar(false);
                obtenerPilotos();
            } else {
                Alert.alert('❌ Error del Servidor', data?.msj || data?.message || 'Revisa la consola');
            }
        } catch (error) {
            console.error(error);
            Alert.alert('Error de conexión');
        }
    };

    return (
        <ImageBackground
            source={require('./assets/imagenes/fondo.jpeg')}
            style={styles.background}
            resizeMode="cover"
        >
            <SafeAreaView style={styles.overlay}>
                <Text style={styles.title}>🏎️ Pilotos de Fórmula 1</Text>

                
                {isAdmin && (
                    <Button title="➕ Agregar Piloto" onPress={() => setModalAgregar(true)} color="#d0aaff" />
                )}

                {loading ? (
                    <ActivityIndicator size="large" color="#d0aaff" />
                ) : (
                    <FlatList
                        data={pilotos}
                        keyExtractor={(item, index) => item._id?.toString() || index.toString()}
                        renderItem={({ item }) => (
                            <View style={styles.card}>
                                <Text style={styles.name}>{item.nombre}</Text>
                                <Text style={styles.detail}>Equipo: {item.equipo}</Text>
                                <Text style={styles.detail}>Número: {item.numero}</Text>

                                
                                {isAdmin && (
                                    <View style={styles.buttonsRow}>
                                        <Button
                                            title="✏️ Editar"
                                            onPress={() => {
                                                setPilotoSeleccionado(item);
                                                setNombre(item.nombre);
                                                setEquipo(item.equipo);
                                                setNumero(item.numero.toString());
                                                setModalEditar(true);
                                            }}
                                            color="#ffaa00"
                                        />
                                        <Button
                                            title="🗑️ Eliminar"
                                            onPress={() => {
                                                setPilotoSeleccionado(item);
                                                setModalEliminar(true);
                                            }}
                                            color="#ff4444"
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
                            <Text style={styles.modalTitle}>Agregar Piloto</Text>
                            <TextInput style={styles.input} placeholder="Nombre" value={nombre} onChangeText={setNombre} />
                            <TextInput style={styles.input} placeholder="Equipo" value={equipo} onChangeText={setEquipo} />
                            <TextInput style={styles.input} placeholder="Número" keyboardType="numeric" value={numero} onChangeText={setNumero} />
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
                            <Text style={styles.modalTitle}>Editar Piloto</Text>
                            <TextInput style={styles.input} placeholder="Nombre" value={nombre} onChangeText={setNombre} />
                            <TextInput style={styles.input} placeholder="Equipo" value={equipo} onChangeText={setEquipo} />
                            <TextInput style={styles.input} placeholder="Número" keyboardType="numeric" value={numero} onChangeText={setNumero} />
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
                            <Text style={styles.modalTitle}>¿Eliminar piloto {pilotoSeleccionado?.nombre}?</Text>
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

export default PilotosScreen;