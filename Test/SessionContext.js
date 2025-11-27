import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const SessionContext = createContext();

export const SessionProvider = ({ children }) => {
    const [token, setToken] = useState(null);
    const [user, setUser] = useState(null); 
    const [loadingSession, setLoadingSession] = useState(true);

    useEffect(() => {
        const loadSession = async () => {
            try {
                // 2. Cargamos tanto el token como el usuario guardado
                const storedToken = await AsyncStorage.getItem('token');
                const storedUser = await AsyncStorage.getItem('user');

                if (storedToken) {
                    setToken(storedToken);
                }
                
                if (storedUser) {
                    
                    setUser(JSON.parse(storedUser)); 
                }
            } catch (error) {
                console.error("Error cargando la sesión:", error);
            } finally {
                setLoadingSession(false);
            }
        };
        loadSession();
    }, []);

   
    const iniciarSesion = async (nuevoToken, nuevoUsuario) => {
        try {
            await AsyncStorage.setItem('token', nuevoToken);
            
            await AsyncStorage.setItem('user', JSON.stringify(nuevoUsuario)); 
            
            setToken(nuevoToken);
            setUser(nuevoUsuario);
        } catch (error) {
            console.error("Error iniciando sesión:", error);
        }
    };

    const cerrarSesion = async () => {
        try {
            await AsyncStorage.removeItem('token');
            await AsyncStorage.removeItem('user'); 
            
            setToken(null);
            setUser(null);
        } catch (error) {
            console.error("Error cerrando sesión:", error);
        }
    };

    return (
        
        <SessionContext.Provider value={{ token, user, iniciarSesion, cerrarSesion, loadingSession }}>
            {children}
        </SessionContext.Provider>
    );
};