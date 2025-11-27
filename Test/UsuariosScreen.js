import React, { useState, useEffect, useContext } from 'react';
import { 
    View, 
    Text, 
    FlatList, 
    TouchableOpacity, 
    StyleSheet, 
    ActivityIndicator, 
    Modal, 
    TextInput, 
    Alert,
    KeyboardAvoidingView,
    Platform
} from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { SessionContext } from './SessionContext';
import { SafeAreaView } from 'react-native-safe-area-context';

const UsuariosScreen = () => {
    const { token } = useContext(SessionContext);
    
    const [usuarios, setUsuarios] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const [modalVisible, setModalVisible] = useState(false);
    const [usuarioSeleccionado, setUsuarioSeleccionado] = useState(null);

    const [editRol, setEditRol] = useState('');
    const [editEstado, setEditEstado] = useState(1);
    const [editPassword, setEditPassword] = useState('');

    const fetchUsuarios = async () => {
        try {
            const response = await fetch('https://novenosis.xyz:3013/formula1/usuarios');
            const data = await response.json();
            setUsuarios(data);
        } catch (error) {
            console.error("Error al obtener usuarios:", error);
            Alert.alert("Error", "No se pudieron cargar los usuarios");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchUsuarios();
    }, []);

    const abrirModalEditar = (usuario) => {
        setUsuarioSeleccionado(usuario);
        setEditRol(usuario.rol);
        setEditEstado(usuario.estado);
        setEditPassword(''); 
        setModalVisible(true);
    };

    const guardarCambios = async () => {
        if (!usuarioSeleccionado) return;

        const bodyData = {
            rol: editRol,
            estado: editEstado
        };

        if (editPassword.trim().length > 0) {
            bodyData.password = editPassword;
        }

        try {
            const response = await fetch(`https://novenosis.xyz:3013/formula1/usuarios/editar/${usuarioSeleccionado.usuario}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(bodyData)
            });

            const data = await response.json();

            if (response.status === 200) {
                Alert.alert("Éxito", "Usuario actualizado correctamente");
                setModalVisible(false);
                fetchUsuarios(); 
            } else {
                Alert.alert("Error", data.msj || "No se pudo actualizar");
            }

        } catch (error) {
            Alert.alert("Error", "Fallo de conexión al actualizar");
        }
    };


    const renderItem = ({ item }) => (
        <View style={styles.card}>
            <View style={styles.cardHeader}>
                <View>
                    <Text style={styles.userName}>{item.usuario}</Text>
                    <Text style={styles.userId}>ID: {item._id.slice(-6)}...</Text>
                </View>
                <TouchableOpacity onPress={() => abrirModalEditar(item)} style={styles.editBtn}>
                    <FontAwesome name="pencil" size={20} color="#2a003f" />
                </TouchableOpacity>
            </View>

            <View style={styles.infoRow}>
                <View style={styles.badgeContainer}>
                    <Text style={styles.label}>Rol:</Text>
                    <Text style={[styles.badge, item.rol === 'Activo' ? styles.activeBadge : styles.inactiveBadge]}>
                        {item.rol}
                    </Text>
                </View>
                
                <View style={styles.badgeContainer}>
                    <Text style={styles.label}>Tipo:</Text>
                    <Text style={[styles.badge, styles.roleBadge]}>
                        {item.estado === 0 ? "Admin (0)" : "Usuario (1)"}
                    </Text>
                </View>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <Text style={styles.title}>Gestión de Usuarios</Text>

            {loading ? (
                <ActivityIndicator size="large" color="#d0aaff" style={{ marginTop: 20 }} />
            ) : (
                <FlatList
                    data={usuarios}
                    keyExtractor={(item) => item._id}
                    renderItem={renderItem}
                    contentContainerStyle={styles.list}
                    refreshing={refreshing}
                    onRefresh={() => { setRefreshing(true); fetchUsuarios(); }}
                />
            )}

            
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Editar a {usuarioSeleccionado?.usuario}</Text>
                        
                        
                        <Text style={styles.inputLabel}>Estado de Cuenta (Rol):</Text>
                        <View style={styles.optionsRow}>
                            {["Activo", "Inactivo", "Inhabilitado"].map((opcion) => (
                                <TouchableOpacity 
                                    key={opcion}
                                    style={[styles.optionBtn, editRol === opcion && styles.optionBtnSelected]}
                                    onPress={() => setEditRol(opcion)}
                                >
                                    <Text style={[styles.optionText, editRol === opcion && styles.optionTextSelected]}>
                                        {opcion}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        
                        <Text style={styles.inputLabel}>Nivel de Acceso (Estado):</Text>
                        <View style={styles.optionsRow}>
                            <TouchableOpacity 
                                style={[styles.optionBtn, editEstado === 0 && styles.optionBtnSelected]}
                                onPress={() => setEditEstado(0)}
                            >
                                <Text style={[styles.optionText, editEstado === 0 && styles.optionTextSelected]}>
                                    Admin (0)
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity 
                                style={[styles.optionBtn, editEstado === 1 && styles.optionBtnSelected]}
                                onPress={() => setEditEstado(1)}
                            >
                                <Text style={[styles.optionText, editEstado === 1 && styles.optionTextSelected]}>
                                    Usuario (1)
                                </Text>
                            </TouchableOpacity>
                        </View>

                        
                        <Text style={styles.inputLabel}>Nueva Contraseña (Opcional):</Text>
                        <TextInput 
                            style={styles.input}
                            placeholder="Dejar vacío para mantener actual"
                            placeholderTextColor="#aaa"
                            secureTextEntry
                            value={editPassword}
                            onChangeText={setEditPassword}
                        />

                        
                        <View style={styles.actionButtons}>
                            <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                                <Text style={styles.cancelText}>Cancelar</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.saveBtn} onPress={guardarCambios}>
                                <Text style={styles.saveText}>Guardar Cambios</Text>
                            </TouchableOpacity>
                        </View>

                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#2a003f', paddingHorizontal: 10 },
    title: { fontSize: 24, fontWeight: 'bold', color: '#d0aaff', textAlign: 'center', marginVertical: 15 },
    list: { paddingBottom: 20 },
    
   
    card: {
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        padding: 15,
        borderRadius: 12,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#d0aaff'
    },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
    userName: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
    userId: { fontSize: 12, color: '#aaa' },
    editBtn: { backgroundColor: '#d0aaff', padding: 8, borderRadius: 20 },

    infoRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 5 },
    badgeContainer: { flexDirection: 'row', alignItems: 'center' },
    label: { color: '#ccc', marginRight: 5, fontSize: 14 },
    badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 5, overflow: 'hidden', fontSize: 12, fontWeight: 'bold' },
    
    activeBadge: { backgroundColor: '#4caf50', color: '#fff' }, 
    inactiveBadge: { backgroundColor: '#f44336', color: '#fff' }, 
    roleBadge: { backgroundColor: '#2196f3', color: '#fff' }, 

    
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', padding: 20 },
    modalContent: { backgroundColor: '#3e1654', padding: 20, borderRadius: 15, elevation: 5 },
    modalTitle: { fontSize: 20, color: '#fff', fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
    
    inputLabel: { color: '#d0aaff', marginTop: 10, marginBottom: 5, fontWeight: 'bold' },
    input: { backgroundColor: 'rgba(0,0,0,0.3)', color: '#fff', padding: 10, borderRadius: 8, borderWidth: 1, borderColor: '#d0aaff' },
    
    optionsRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 10 },
    optionBtn: { padding: 8, borderRadius: 8, borderWidth: 1, borderColor: '#d0aaff', marginRight: 10, marginBottom: 5 },
    optionBtnSelected: { backgroundColor: '#d0aaff' },
    optionText: { color: '#d0aaff' },
    optionTextSelected: { color: '#2a003f', fontWeight: 'bold' },

    actionButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 25 },
    cancelBtn: { padding: 12 },
    cancelText: { color: '#ff6b6b', fontWeight: 'bold' },
    saveBtn: { backgroundColor: '#d0aaff', paddingVertical: 12, paddingHorizontal: 20, borderRadius: 8 },
    saveText: { color: '#2a003f', fontWeight: 'bold' }
});

export default UsuariosScreen;