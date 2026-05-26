require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const multer = require('multer');
const path = require('path');

const WhatsAppService = require('./services/whatsapp.service');
const QueueService = require('./services/queue.service');
const DBService = require('./services/db.service');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

const upload = multer({ dest: 'uploads/' });

const db = new DBService();
const waService = new WhatsAppService(io);
const queueService = new QueueService(waService, io, db);

app.get('/api/contacts', async (req, res) => {
    try {
        const contacts = await waService.getContacts();
        res.json(contacts);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.post('/api/broadcast/start', upload.single('image'), async (req, res) => {
    const { caption, minDelay, maxDelay, dailyLimit, cooldownAfter, cooldownDuration } = req.body;
    const contacts = JSON.parse(req.body.contacts);
    
    const settings = {
        minDelay: parseInt(minDelay) || process.env.DEFAULT_MIN_DELAY,
        maxDelay: parseInt(maxDelay) || process.env.DEFAULT_MAX_DELAY,
        dailyLimit: parseInt(dailyLimit) || process.env.DAILY_LIMIT,
        cooldownAfter: parseInt(cooldownAfter) || process.env.COOLDOWN_AFTER_MSGS,
        cooldownDuration: parseInt(cooldownDuration) || process.env.COOLDOWN_DURATION_SEC
    };

    queueService.startBroadcast({
        imagePath: req.file.path,
        caption,
        contacts,
        settings
    });

    res.json({ message: 'Broadcast started successfully' });
});

app.post('/api/broadcast/stop', (req, res) => {
    queueService.stop();
    res.json({ message: 'Broadcast stopped' });
});

app.get('/api/logs', (req, res) => {
    res.json(db.getLogs());
});

waService.initialize();

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
