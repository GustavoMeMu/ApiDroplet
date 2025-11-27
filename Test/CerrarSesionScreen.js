import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const CerrarSesionScreen = ({ cerrarSesion }) => {
    const navigation = useNavigation();

    useEffect(() => {
        const cerrar = async () => {
            try {
                
                await cerrarSesion();

                const response = { status: 200 }; 
                const data = { msj: "Sesión cerrada correctamente" };

                if (response.status === 200) {
                    alert("✅ Sesión cerrada correctamente");
                
                    setTimeout(() => {
                        navigation.navigate("Home");
                    }, 1000);
                } else {
                    alert(`❌ Error: ${data.msj || "No se pudo cerrar sesión"}`);
                }
            } catch (error) {
                console.error("Error al cerrar sesión:", error);
                alert("❌ Error: No se pudo cerrar sesión");
            }
        };

        cerrar();
    }, []);

    return (
        <View style={styles.container}>
            <Text style={styles.text}>👋 Cerrando sesión...</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#2a003f' },
    text: { color: '#d0aaff', fontSize: 18, fontWeight: 'bold' }
});

export default CerrarSesionScreen;
