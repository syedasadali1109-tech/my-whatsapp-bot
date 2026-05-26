const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const qrcode = require('qrcode');

class WhatsAppService {
    constructor(io) {
        this.io = io;
        this.client = new Client({
            authStrategy: new LocalAuth({ dataPath: './sessions' }),
            puppeteer: {
                headless: true,
                args: [
                    '--no-sandbox',
                    '--disable-setuid-sandbox',
                    '--disable-dev-shm-usage',
                    '--disable-accelerated-2d-canvas',
                    '--no-first-run',
                    '--no-zygote',
                    '--disable-gpu'
                ],
            }
        });

        this.setupEventListeners();
    }

    setupEventListeners() {
        this.client.on('qr', async (qr) => {
            const qrImage = await qrcode.toDataURL(qr);
            this.io.emit('wa-qr', qrImage);
            console.log('QR Code generated');
        });

        this.client.on('ready', () => {
            this.io.emit('wa-status', { status: 'CONNECTED', message: 'WhatsApp is ready!' });
            console.log('WhatsApp Client Ready');
        });

        this.client.on('authenticated', () => {
            this.io.emit('wa-status', { status: 'AUTHENTICATED', message: 'Authenticated successfully' });
        });

        this.client.on('disconnected', (reason) => {
            this.io.emit('wa-status', { status: 'DISCONNECTED', message: `Disconnected: ${reason}` });
            this.client.initialize();
        });
    }

    async initialize() {
        try {
            await this.client.initialize();
        } catch (error) {
            console.error('Initialization error:', error);
        }
    }

    async getContacts() {
        const contacts = await this.client.getContacts();
        return contacts.filter(c => c.isUser && c.isMyContact);
    }

    async sendMedia(number, imagePath, caption) {
        const media = MessageMedia.fromFilePath(imagePath);
        const chatId = number.includes('@c.us') ? number : `${number}@c.us`;
        return await this.client.sendMessage(chatId, media, { caption });
    }
}

module.exports = WhatsAppService;
