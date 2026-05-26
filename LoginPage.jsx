import React from 'react';
import { useSocket } from '../context/SocketContext';
import { motion } from 'framer-motion';
import { Smartphone, ShieldCheck } from 'lucide-react';

const LoginPage = () => {
    const { socket, waStatus } = useSocket();
    const [qr, setQr] = React.useState(null);

    React.useEffect(() => {
        if (socket) {
            socket.on('wa-qr', (image) => setQr(image));
        }
    }, [socket]);

    return (
        <div className="flex flex-col items-center justify-center min-h-[80vh] text-center">
            <motion.div 
                initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                className="bg-glassPurple backdrop-blur-2xl p-10 rounded-[40px] border border-neonPurple/30 shadow-2xl max-w-md w-full"
            >
                <div className="bg-neonPurple/20 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6 text-neonPurple">
                    <Smartphone size={40} />
                </div>
                <h1 className="text-3xl font-bold mb-2">WhatsApp Connect</h1>
                <p className="text-gray-400 mb-8">Scan the QR code with your WhatsApp app to begin automation</p>
                
                <div className="relative bg-white p-4 rounded-3xl inline-block mb-8 shadow-[0_0_50px_rgba(188,19,254,0.3)]">
                    {qr ? (
                        <img src={qr} alt="WhatsApp QR" className="w-64 h-64" />
                    ) : (
                        <div className="w-64 h-64 flex items-center justify-center text-gray-400 animate-pulse">
                            Generating QR...
                        </div>
                    )}
                </div>

                <div className="flex items-center justify-center gap-2 text-sm text-gray-400">
                    <ShieldCheck size={16} className="text-green-400" />
                    <span>End-to-end encrypted session</span>
                </div>
            </motion.div>
        </div>
    );
};

export default LoginPage;
