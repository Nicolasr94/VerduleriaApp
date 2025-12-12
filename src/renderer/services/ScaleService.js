const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');

class ScaleService {
    constructor() {
        this.port = null;
        this.parser = null;
        this.currentWeight = 0;
        this.callbacks = [];
        this.isConnected = false;
    }

    async listPorts() {
        try {
            return await SerialPort.list();
        } catch (err) {
            console.error('Error listing ports:', err);
            return [];
        }
    }

    connect(path, baudRate = 9600) {
        if (this.port && this.port.isOpen) {
            this.disconnect();
        }

        try {
            this.port = new SerialPort({
                path,
                baudRate,
                dataBits: 8,
                stopBits: 1,
                parity: 'none',
                autoOpen: false
            });

            // Systel scales often send data on request or continuous.
            // Common format: STX (0x02) + Weight + ETX (0x03)
            // Or just ASCII weight with CR/LF.
            // We'll try a flexible parser or raw data handling.
            // For now, let's use a Readline parser which is common for ASCII protocols.
            // Systel Clipse might use CR as delimiter.
            this.parser = this.port.pipe(new ReadlineParser({ delimiter: '\r' }));

            this.port.open((err) => {
                if (err) {
                    console.error('Error opening port:', err);
                    this.isConnected = false;
                    this.notifyListeners();
                } else {
                    console.log('Port opened:', path);
                    this.isConnected = true;
                    this.notifyListeners();
                }
            });

            this.port.on('close', () => {
                console.log('Port closed');
                this.isConnected = false;
                this.notifyListeners();
            });

            this.parser.on('data', (data) => {
                this.parseData(data);
            });

        } catch (err) {
            console.error('Failed to connect:', err);
        }
    }

    disconnect() {
        if (this.port && this.port.isOpen) {
            this.port.close();
        }
        this.port = null;
        this.parser = null;
        this.isConnected = false;
        this.notifyListeners();
    }

    parseData(data) {
        // Systel format example: " 12.500" or "02...03"
        // We'll try to extract a float from the string.
        try {
            // Remove non-numeric chars except dot and minus
            const cleanData = data.replace(/[^\d.-]/g, '');
            const weight = parseFloat(cleanData);

            if (!isNaN(weight)) {
                this.currentWeight = weight;
                this.notifyListeners();
            }
        } catch (err) {
            console.error('Error parsing weight:', err);
        }
    }

    subscribe(callback) {
        this.callbacks.push(callback);
        return () => {
            this.callbacks = this.callbacks.filter(cb => cb !== callback);
        };
    }

    notifyListeners() {
        this.callbacks.forEach(cb => cb({
            isConnected: this.isConnected,
            weight: this.currentWeight
        }));
    }
}

export default new ScaleService();
