import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useSocket } from '../context/SocketContext';
import { Upload, Play, Square, Users, Send } from 'lucide-react';
import { motion } from 'framer-motion';

const BroadcastPage = () => {
    const { socket, progress, logs } = useSocket();
    const [file, setFile] = useState(null);
    const [caption, setCaption] = useState('');
    const [contacts, setContacts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [settings, setSettings] = useState({
        minDelay: 10, maxDelay: 18, dailyLimit: 500, cooldownAfter: 25, cooldownDuration: 180
    });

    useEffect(() => {
        fetchContacts();
    }, []);

    const fetchContacts = async () => {
        const res = await axios.get('http://localhost:5000/api/contacts');
        setContacts(res.data);
    };

    const handleStart = async () => {
        const formData = new FormData();
        formData.append('image', file);
        formData.append('caption', caption);
        formData.append('contacts', JSON.stringify(contacts));
        Object.keys(settings).forEach(key => formData.append(key, settings[key]));

        setLoading(true);
        try {
            await axios.post('http://localhost:5000/api/broadcast/start', formData);
        } catch (e) {
            alert('Broadcast failed to start');
        }
        setLoading(false);
    };

    const handleStop = async () => {
        await axios.post('http://localhost:5000/api/broadcast/stop');
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <motion.div 
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                className="lg:col-span-1 bg-glassPurple backdrop-blur-xl border border-neonPurple/30 p-6 rounded-3xl shadow-2xl"
            >
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2 text-neonPurple">
                    <Send size={24} /> Campaign Setup
                </h2>
                
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm text-gray-400 mb-2">Post Image</label>
                        <div className="relative border-2 border-dashed border-neonPurple/30 rounded-xl p-4 text-center hover:border-neonPurple transition-colors cursor-pointer">
                            <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => setFile(e.target.files[0])} />
                            {file ? <span className="text-green-400">{file.name}</span> : <div className="flex flex-col items-center text-gray-500"><Upload size={30} className="mb-2" /> Upload Image</div>}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm text-gray-400 mb-2">Caption</label>
                        <textarea 
                            className="w-full bg-darkPurple border border-neonPurple/30 rounded-xl p-3 focus:outline-none focus:ring-2 ring-neonPurple transition-all"
                            rows="4" 
                            placeholder="Write your marketing message..."
                            value={caption}
                            onChange={(e) => setCaption(e.target.value)}
                        />
                    </div>

                    <div className="flex items-center justify-between p-3 bg-darkPurple/50 rounded-xl border border-neonPurple/10">
                        <div className="flex items-center gap-2 text-sm text-gray-300">
                            <Users size={16} /> {contacts.length} Contacts Found
                        </div>
                        <button onClick={fetchContacts} className="text-xs text-neonPurple hover:underline">Refresh</button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <button 
                            onClick={handleStart}
                            disabled={!file || loading}
                            className="flex items-center justify-center gap-2 bg-neonPurple hover:bg-purple-600 disabled:bg-gray-700 text-white font-bold py-3 rounded-xl transition-all"
                        >
                            <Play size={18} /> START
                        </button>
                        <button 
                            onClick={handleStop}
                            className="flex items-center justify-center gap-2 bg-red-500/20 hover:bg-red-500/40 text-red-500 border border-red-500/50 font-bold py-3 rounded-xl transition-all"
                        >
                            <Square size={18} /> STOP
                        </button>
                    </div>
                </div>
            </motion.div>

            <motion.div 
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                className="lg:col-span-2 space-y-6"
            >
                <div className="bg-glassPurple backdrop-blur-xl border border-neonPurple/30 p-6 rounded-3xl">
                    <div className="flex justify-between items-end mb-4">
                        <div>
                            <h3 className="text-xl font-semibold">Broadcast Progress</h3>
                            <p className="text-sm text-gray-400">Real-time automation monitoring</p>
                        </div>
                        <div className="text-right">
                            <span className="text-3xl font-bold text-neonPurple">{progress.progress}%</span>
                        </div>
                    </div>
                    <div className="w-full bg-gray-800 rounded-full h-4 overflow-hidden border border-neonPurple/20">
                        <motion.div 
                            className="bg-neonPurple h-full" 
                            initial={{ width: 0 }} 
                            animate={{ width: `${progress.progress}%` }}
                        />
                    </div>
                    <div className="grid grid-cols-3 gap-4 mt-6">
                        <div className="p-4 bg-darkPurple/50 rounded-2xl border border-neonPurple/10 text-center">
                            <div className="text-gray-400 text-xs uppercase">Sent</div>
                            <div className="text-2xl font-bold text-green-400">{progress.sentCount}</div>
                        </div>
                        <div className="p-4 bg-darkPurple/50 rounded-2xl border border-neonPurple/10 text-center">
                            <div className="text-gray-400 text-xs uppercase">Failed</div>
                            <div className="text-2xl font-bold text-red-400">{progress.failedCount}</div>
                        </div>
                        <div className="p-4 bg-darkPurple/50 rounded-2xl border border-neonPurple/10 text-center">
                            <div className="text-gray-400 text-xs uppercase">Pending</div>
                            <div className="text-2xl font-bold text-blue-400">{contacts.length - (progress.sentCount + progress.failedCount)}</div>
                        </div>
                    </div>
                </div>

                <div className="bg-glassPurple backdrop-blur-xl border border-neonPurple/30 p-6 rounded-3xl h-[400px] flex flex-col">
                    <h3 className="text-xl font-semibold mb-4">Activity Logs</h3>
                    <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                        {logs.map((log, i) => (
                            <div key={i} className={`text-sm p-2 rounded-lg border ${
                                log.type === 'SUCCESS' ? 'bg-green-500/10 border-green-500/30 text-green-300' : 
                                log.type === 'ERROR' ? 'bg-red-500/10 border-red-500/30 text-red-300' : 
                                'bg-blue-500/10 border-blue-500/30 text-blue-300'
                            }`}>
                                <span className="opacity-50 mr-2">[{new Date().toLocaleTimeString()}]</span> {log.message}
                            </div>
                        ))}
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default BroadcastPage;
