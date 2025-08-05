const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const { IsraeliVisaAutomationDemo } = require('./israeli-visa-automation-demo');
const path = require('path');
const fs = require('fs');

class AutomationWatcher {
  constructor() {
    this.app = express();
    this.server = http.createServer(this.app);
    this.io = socketIo(this.server, {
      cors: {
        origin: "*",
        methods: ["GET", "POST"]
      }
    });
    
    this.automation = null;
    this.isRunning = false;
    this.screenshots = [];
    this.logs = [];
    
    this.setupRoutes();
    this.setupSocketHandlers();
  }

  setupRoutes() {
    this.app.use(cors());
    this.app.use(express.json());
    this.app.use(express.static('public'));

    // Serve the main dashboard
    this.app.get('/', (req, res) => {
      res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
    });

    // API endpoints
    this.app.get('/api/status', (req, res) => {
      res.json({
        isRunning: this.isRunning,
        screenshots: this.screenshots,
        logs: this.logs.slice(-50) // Last 50 logs
      });
    });

    this.app.post('/api/start', async (req, res) => {
      if (this.isRunning) {
        return res.json({ error: 'Automation already running' });
      }

      try {
        this.isRunning = true;
        this.io.emit('status', { isRunning: true, message: 'Starting automation...' });
        
        // Start automation in background
        this.startAutomation();
        
        res.json({ success: true, message: 'Automation started' });
      } catch (error) {
        this.isRunning = false;
        res.json({ error: error.message });
      }
    });

    this.app.post('/api/stop', (req, res) => {
      this.stopAutomation();
      res.json({ success: true, message: 'Automation stopped' });
    });

    this.app.get('/api/screenshots', (req, res) => {
      const screenshotsPath = './screenshots/';
      if (fs.existsSync(screenshotsPath)) {
        const files = fs.readdirSync(screenshotsPath)
          .filter(file => file.endsWith('.png'))
          .map(file => ({
            name: file,
            url: `/screenshots/${file}`,
            timestamp: fs.statSync(path.join(screenshotsPath, file)).mtime
          }))
          .sort((a, b) => b.timestamp - a.timestamp);
        
        res.json(files);
      } else {
        res.json([]);
      }
    });

    // Serve screenshots
    this.app.use('/screenshots', express.static('./screenshots'));
  }

  setupSocketHandlers() {
    this.io.on('connection', (socket) => {
      console.log('Client connected:', socket.id);
      
      socket.emit('status', { 
        isRunning: this.isRunning, 
        message: this.isRunning ? 'Automation running' : 'Ready to start' 
      });

      socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
      });
    });
  }

  async startAutomation() {
    try {
      this.automation = new IsraeliVisaAutomationDemo();
      
      // Override screenshot and log methods to emit events
      const originalTakeScreenshot = this.automation.takeScreenshot.bind(this.automation);
      this.automation.takeScreenshot = async (name) => {
        const filepath = await originalTakeScreenshot(name);
        this.screenshots.push({
          name: path.basename(filepath),
          url: `/screenshots/${path.basename(filepath)}`,
          timestamp: new Date()
        });
        
        this.io.emit('screenshot', {
          name: path.basename(filepath),
          url: `/screenshots/${path.basename(filepath)}`,
          timestamp: new Date()
        });
        
        return filepath;
      };

      const originalLogAction = this.automation.logAction.bind(this.automation);
      this.automation.logAction = async (action, details) => {
        await originalLogAction(action, details);
        
        const logEntry = {
          timestamp: new Date(),
          action,
          details
        };
        
        this.logs.push(logEntry);
        this.io.emit('log', logEntry);
      };

      await this.automation.initialize();
      this.io.emit('status', { isRunning: true, message: 'Browser initialized' });

      // Run the demo
      const result = await this.automation.demoIsraeliVisaForm();
      
      this.io.emit('automation-complete', result);
      this.isRunning = false;
      
    } catch (error) {
      console.error('Automation failed:', error);
      this.io.emit('error', { message: error.message });
      this.isRunning = false;
    } finally {
      if (this.automation) {
        await this.automation.cleanup();
      }
    }
  }

  stopAutomation() {
    this.isRunning = false;
    if (this.automation) {
      this.automation.cleanup();
    }
    this.io.emit('status', { isRunning: false, message: 'Automation stopped' });
  }

  start(port = 3001) {
    this.server.listen(port, () => {
      console.log(`🚀 Automation Watcher running on http://localhost:${port}`);
      console.log('📊 Dashboard available at http://localhost:3001');
      console.log('👀 Watch the automation in real-time!');
    });
  }
}

// Create public directory and dashboard HTML
const publicDir = path.join(__dirname, 'public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir);
}

const dashboardHTML = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Israeli Visa Automation Watcher</title>
    <script src="/socket.io/socket.io.js"></script>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            color: #333;
        }
        
        .container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 20px;
        }
        
        .header {
            text-align: center;
            margin-bottom: 30px;
            color: white;
        }
        
        .header h1 {
            font-size: 2.5rem;
            margin-bottom: 10px;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
        }
        
        .header p {
            font-size: 1.1rem;
            opacity: 0.9;
        }
        
        .controls {
            background: white;
            border-radius: 15px;
            padding: 20px;
            margin-bottom: 20px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
        }
        
        .btn {
            background: linear-gradient(45deg, #667eea, #764ba2);
            color: white;
            border: none;
            padding: 12px 24px;
            border-radius: 8px;
            cursor: pointer;
            font-size: 1rem;
            margin: 5px;
            transition: transform 0.2s;
        }
        
        .btn:hover {
            transform: translateY(-2px);
        }
        
        .btn:disabled {
            opacity: 0.6;
            cursor: not-allowed;
        }
        
        .btn.stop {
            background: linear-gradient(45deg, #ff6b6b, #ee5a52);
        }
        
        .status {
            display: inline-block;
            padding: 8px 16px;
            border-radius: 20px;
            font-weight: bold;
            margin-left: 10px;
        }
        
        .status.running {
            background: #4CAF50;
            color: white;
        }
        
        .status.stopped {
            background: #f44336;
            color: white;
        }
        
        .grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
            margin-top: 20px;
        }
        
        .panel {
            background: white;
            border-radius: 15px;
            padding: 20px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
            max-height: 500px;
            overflow-y: auto;
        }
        
        .panel h3 {
            margin-bottom: 15px;
            color: #333;
            border-bottom: 2px solid #667eea;
            padding-bottom: 10px;
        }
        
        .log-entry {
            background: #f8f9fa;
            border-left: 4px solid #667eea;
            padding: 10px;
            margin-bottom: 10px;
            border-radius: 5px;
        }
        
        .log-entry .timestamp {
            color: #666;
            font-size: 0.8rem;
        }
        
        .log-entry .action {
            font-weight: bold;
            color: #333;
        }
        
        .screenshot-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
            gap: 15px;
        }
        
        .screenshot-item {
            border: 2px solid #ddd;
            border-radius: 8px;
            overflow: hidden;
            transition: transform 0.2s;
        }
        
        .screenshot-item:hover {
            transform: scale(1.05);
            border-color: #667eea;
        }
        
        .screenshot-item img {
            width: 100%;
            height: 150px;
            object-fit: cover;
        }
        
        .screenshot-item .caption {
            padding: 8px;
            background: #f8f9fa;
            font-size: 0.8rem;
            text-align: center;
        }
        
        .stats {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
            gap: 15px;
            margin-bottom: 20px;
        }
        
        .stat-card {
            background: white;
            border-radius: 10px;
            padding: 15px;
            text-align: center;
            box-shadow: 0 5px 15px rgba(0,0,0,0.1);
        }
        
        .stat-card .number {
            font-size: 2rem;
            font-weight: bold;
            color: #667eea;
        }
        
        .stat-card .label {
            color: #666;
            font-size: 0.9rem;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🇮🇱 Israeli Visa Automation Watcher</h1>
            <p>Watch the automation fill out Israeli visa forms in real-time</p>
        </div>
        
        <div class="controls">
            <button id="startBtn" class="btn">🚀 Start Automation</button>
            <button id="stopBtn" class="btn stop" disabled>⏹️ Stop Automation</button>
            <span id="status" class="status stopped">Stopped</span>
        </div>
        
        <div class="stats">
            <div class="stat-card">
                <div class="number" id="screenshotCount">0</div>
                <div class="label">Screenshots</div>
            </div>
            <div class="stat-card">
                <div class="number" id="logCount">0</div>
                <div class="label">Log Entries</div>
            </div>
            <div class="stat-card">
                <div class="number" id="fieldsFilled">0</div>
                <div class="label">Fields Filled</div>
            </div>
            <div class="stat-card">
                <div class="number" id="successRate">0%</div>
                <div class="label">Success Rate</div>
            </div>
        </div>
        
        <div class="grid">
            <div class="panel">
                <h3>📝 Live Logs</h3>
                <div id="logs"></div>
            </div>
            
            <div class="panel">
                <h3>📸 Screenshots</h3>
                <div id="screenshots" class="screenshot-grid"></div>
            </div>
        </div>
    </div>

    <script>
        const socket = io();
        let isRunning = false;
        let logs = [];
        let screenshots = [];
        
        // DOM elements
        const startBtn = document.getElementById('startBtn');
        const stopBtn = document.getElementById('stopBtn');
        const status = document.getElementById('status');
        const logsContainer = document.getElementById('logs');
        const screenshotsContainer = document.getElementById('screenshots');
        const screenshotCount = document.getElementById('screenshotCount');
        const logCount = document.getElementById('logCount');
        const fieldsFilled = document.getElementById('fieldsFilled');
        const successRate = document.getElementById('successRate');
        
        // Event listeners
        startBtn.addEventListener('click', () => {
            fetch('/api/start', { method: 'POST' })
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        console.log('Automation started');
                    } else {
                        alert('Error: ' + data.error);
                    }
                });
        });
        
        stopBtn.addEventListener('click', () => {
            fetch('/api/stop', { method: 'POST' })
                .then(response => response.json())
                .then(data => {
                    console.log('Automation stopped');
                });
        });
        
        // Socket events
        socket.on('status', (data) => {
            isRunning = data.isRunning;
            startBtn.disabled = isRunning;
            stopBtn.disabled = !isRunning;
            status.textContent = isRunning ? 'Running' : 'Stopped';
            status.className = 'status ' + (isRunning ? 'running' : 'stopped');
        });
        
        socket.on('log', (logEntry) => {
            logs.unshift(logEntry);
            if (logs.length > 100) logs = logs.slice(0, 100);
            
            const logElement = document.createElement('div');
            logElement.className = 'log-entry';
            logElement.innerHTML = \`
                <div class="timestamp">\${new Date(logEntry.timestamp).toLocaleTimeString()}</div>
                <div class="action">\${logEntry.action}</div>
            \`;
            
            logsContainer.insertBefore(logElement, logsContainer.firstChild);
            logCount.textContent = logs.length;
        });
        
        socket.on('screenshot', (screenshot) => {
            screenshots.unshift(screenshot);
            if (screenshots.length > 20) screenshots = screenshots.slice(0, 20);
            
            const screenshotElement = document.createElement('div');
            screenshotElement.className = 'screenshot-item';
            screenshotElement.innerHTML = \`
                <img src="\${screenshot.url}" alt="\${screenshot.name}">
                <div class="caption">\${screenshot.name}</div>
            \`;
            
            screenshotsContainer.insertBefore(screenshotElement, screenshotsContainer.firstChild);
            screenshotCount.textContent = screenshots.length;
        });
        
        socket.on('automation-complete', (result) => {
            fieldsFilled.textContent = Object.keys(result.results || {}).length;
            const successCount = Object.values(result.results || {}).filter(r => r.success).length;
            const totalCount = Object.keys(result.results || {}).length;
            successRate.textContent = totalCount > 0 ? Math.round((successCount / totalCount) * 100) + '%' : '0%';
        });
        
        // Load initial data
        fetch('/api/status')
            .then(response => response.json())
            .then(data => {
                logs = data.logs || [];
                screenshots = data.screenshots || [];
                logCount.textContent = logs.length;
                screenshotCount.textContent = screenshots.length;
                
                // Display existing logs
                logs.forEach(log => {
                    const logElement = document.createElement('div');
                    logElement.className = 'log-entry';
                    logElement.innerHTML = \`
                        <div class="timestamp">\${new Date(log.timestamp).toLocaleTimeString()}</div>
                        <div class="action">\${log.action}</div>
                    \`;
                    logsContainer.appendChild(logElement);
                });
                
                // Display existing screenshots
                screenshots.forEach(screenshot => {
                    const screenshotElement = document.createElement('div');
                    screenshotElement.className = 'screenshot-item';
                    screenshotElement.innerHTML = \`
                        <img src="\${screenshot.url}" alt="\${screenshot.name}">
                        <div class="caption">\${screenshot.name}</div>
                    \`;
                    screenshotsContainer.appendChild(screenshotElement);
                });
            });
    </script>
</body>
</html>
`;

fs.writeFileSync(path.join(publicDir, 'dashboard.html'), dashboardHTML);

// Start the watcher
const watcher = new AutomationWatcher();
watcher.start(3001);