const { spawn } = require('child_process');
const os = require('os');

function getLocalIp() {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            // Skip internal (i.e. 127.0.0.1) and non-ipv4 addresses
            if (iface.family === 'IPv4' && !iface.internal) {
                return iface.address;
            }
        }
    }
    return 'localhost';
}

const ip = getLocalIp();
console.log('\x1b[36m%s\x1b[0m', `\n🚀 Server starting! Access it on your phone at: http://${ip}:3000\n`);

const nextDev = spawn('next', ['dev', '-H', '0.0.0.0'], {
    stdio: 'inherit',
    shell: true
});

nextDev.on('close', (code) => {
    process.exit(code);
});
