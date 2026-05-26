import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
    const [socket, setSocket] = useState(null);
    const [waStatus, setWaStatus] = useState('DISCONNECTED');
    const [logs, setLogs] = useState([]);
    const [progress, setProgress] = useState({ progress: 0, sentCount: 0, failedCount: 0 });

    useEffect(() => {
        const s = io('http://localhost:5000');
        setSocket(s);

        s.on('wa-status', (data) => setWaStatus(data.status));
        s.on('broadcast-log', (log) => {
            setLogs(prev => [log, ...prev].slice(0, 100));
        });
        s.on('broadcast-progress', (p) => setProgress(p));

        return () => s.disconnect();
    }, []);

    return (
        <SocketContext.Provider value={{ socket, waStatus, logs, progress, setProgress }}>
            {children}
        </SocketContext.Provider>
    );
};

export const useSocket = () => useContext(SocketContext);
