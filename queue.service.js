const { promisify } = require('util');
const sleep = promisify(setTimeout);

class QueueService {
    constructor(waService, io, db) {
        this.waService = waService;
        this.io = io;
        this.db = db;
        this.isRunning = false;
        this.currentQueue = [];
    }

    async startBroadcast({ imagePath, caption, contacts, settings }) {
        this.isRunning = true;
        this.currentQueue = contacts;
        
        const total = contacts.length;
        let sentCount = 0;
        let failedCount = 0;

        this.io.emit('broadcast-start', { total });

        for (let i = 0; i < this.currentQueue.length; i++) {
            if (!this.isRunning) break;

            const contact = this.currentQueue[i];
            const number = contact.number;

            try {
                const dailySent = this.db.getSentCountToday();
                if (dailySent >= settings.dailyLimit) {
                    this.io.emit('broadcast-log', { type: 'ERROR', message: 'Daily limit reached. Stopping.' });
                    break;
                }

                this.io.emit('broadcast-log', { type: 'INFO', message: `Preparing message for ${contact.name || number}...` });
                await sleep(2000 + Math.random() * 3000);

                await this.waService.sendMedia(number, imagePath, caption);
                
                sentCount++;
                this.db.logMessage(number, 'SUCCESS');

                const progress = Math.round(((i + 1) / total) * 100);
                this.io.emit('broadcast-progress', { progress, sentCount, failedCount });
                this.io.emit('broadcast-log', { type: 'SUCCESS', message: `Sent successfully to ${contact.name || number}` });

                if ((i + 1) % settings.cooldownAfter === 0) {
                    this.io.emit('broadcast-log', { type: 'INFO', message: `Cooldown triggered. Resting for ${settings.cooldownDuration}s...` });
                    await sleep(settings.cooldownDuration * 1000);
                }

                const delay = Math.floor(Math.random() * (settings.maxDelay - settings.minDelay + 1) + settings.minDelay);
                this.io.emit('broadcast-log', { type: 'INFO', message: `Waiting ${delay}s before next contact...` });
                await sleep(delay * 1000);

            } catch (error) {
                console.error(`Failed for ${number}:`, error);
                failedCount++;
                this.db.logMessage(number, 'FAILED');
                this.io.emit('broadcast-log', { type: 'ERROR', message: `Failed to send to ${number}: ${error.message}` });
                
                try {
                    await sleep(5000);
                    await this.waService.sendMedia(number, imagePath, caption);
                    sentCount++;
                    this.io.emit('broadcast-log', { type: 'SUCCESS', message: `Retry successful for ${number}` });
                } catch (retryErr) {
                    this.io.emit('broadcast-log', { type: 'ERROR', message: `Retry failed for ${number}` });
                }
            }
        }

        this.isRunning = false;
        this.io.emit('broadcast-complete', { sentCount, failedCount });
    }

    stop() {
        this.isRunning = false;
        this.io.emit('broadcast-log', { type: 'WARN', message: 'Broadcast stopped by user.' });
    }
}

module.exports = QueueService;
