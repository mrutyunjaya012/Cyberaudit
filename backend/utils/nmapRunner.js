import dns from 'dns';
import { promisify } from 'util';
import { execFile } from 'child_process';
import xml2js from 'xml2js';
import fs from 'fs';

const resolveDns = promisify(dns.resolve);

// Validate IP address format (IPv4)
export function isValidIP(ip) {
  const ipv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
  return ipv4Regex.test(ip);
}

// Generate realistic XML Mock Nmap output for a given IP address
function generateMockXml(ip) {
  // Let's vary the open ports based on the last octet of the IP to make simulation look dynamic
  const lastOctet = parseInt(ip.split('.').pop()) || 0;
  
  // Decide which mock ports are open
  let portsXml = '';
  
  if (lastOctet % 3 === 0) {
    // Has high risk ports (Telnet/FTP)
    portsXml += `
      <port protocol="tcp" portid="21"><state state="open" reason="syn-ack" reason_ttl="64"/><service name="ftp" product="vsftpd" version="3.0.3" method="probed" conf="10"/></port>
      <port protocol="tcp" portid="23"><state state="open" reason="syn-ack" reason_ttl="64"/><service name="telnet" product="Linux telnetd" method="probed" conf="10"/></port>
      <port protocol="tcp" portid="80"><state state="open" reason="syn-ack" reason_ttl="64"/><service name="http" product="Apache httpd" version="2.4.41" method="probed" conf="10"/></port>
    `;
  } else if (lastOctet % 3 === 1) {
    // Normal medium risk setup (SSH open, SSL open)
    portsXml += `
      <port protocol="tcp" portid="22"><state state="open" reason="syn-ack" reason_ttl="64"/><service name="ssh" product="OpenSSH" version="8.2p1 Ubuntu 4ubuntu0.5" method="probed" conf="10"/></port>
      <port protocol="tcp" portid="443"><state state="open" reason="syn-ack" reason_ttl="64"/><service name="https" product="nginx" version="1.18.0" method="probed" conf="10"/></port>
      <port protocol="tcp" portid="8080"><state state="open" reason="syn-ack" reason_ttl="64"/><service name="http-proxy" product="Squid" method="probed" conf="10"/></port>
    `;
  } else {
    // Fairly locked down
    portsXml += `
      <port protocol="tcp" portid="443"><state state="open" reason="syn-ack" reason_ttl="64"/><service name="https" product="Cloudflare-nginx" method="probed" conf="10"/></port>
    `;
  }

  const mockOS = lastOctet % 2 === 0 ? 'Linux 5.4 (Ubuntu)' : 'Windows Server 2019';

  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE nmaprun SYSTEM "https://nmap.org/data/nmap.dtd">
<nmaprun scanner="nmap" args="nmap -A -oX temp.xml ${ip}" start="1609459200" version="7.91" xmloutputversion="1.05">
  <host starttime="1609459200" endtime="1609459210">
    <status state="up" reason="echo-reply" reason_ttl="64"/>
    <address addr="${ip}" addrtype="ipv4"/>
    <hostnames>
      <hostname name="target-enterprise.local" type="user"/>
    </hostnames>
    <ports>
      ${portsXml}
    </ports>
    <os>
      <osmatch name="${mockOS}" accuracy="98" line="1023">
        <osclass type="general purpose" vendor="Linux" osfamily="Linux" osgen="5.X" accuracy="98"/>
      </osmatch>
    </os>
  </host>
</nmaprun>`;
}

// Executes real nmap. Throw error if nmap fails so the user can debug system configurations.
export async function executeNmapScan(ipAddress) {
  if (!isValidIP(ipAddress)) {
    throw new Error('Invalid IP Address configuration for scanning.');
  }

  return new Promise((resolve, reject) => {
    // Execute: nmap -A <ip> -oX temp.xml
    execFile('nmap', ['-A', '-oX', 'temp.xml', ipAddress], (error, stdout, stderr) => {
      if (error) {
        console.error('Nmap command execution failed:', error.message, stderr);
        return reject(new Error(
          `Nmap command execution failed. Ensure Nmap is installed, in your PATH, and you have sufficient permissions.\n` +
          `Error Details: ${error.message}\n` +
          `Stderr: ${stderr}\n` +
          `Note: Nmap '-A' (aggressive scan) requires administrator/root privileges. Try running the backend with 'sudo npm run dev'.`
        ));
      }
      
      try {
        const xmlData = fs.readFileSync('temp.xml', 'utf8');
        resolve({ xmlData, isSimulated: false });
      } catch (readErr) {
        reject(new Error(`Failed to read Nmap output temp.xml: ${readErr.message}`));
      }
    });
  });
}


// Parse Nmap XML into Structured Scan Data
export async function parseNmapXml(xmlString) {
  const parser = new xml2js.Parser({ explicitArray: false, mergeAttrs: true });
  
  return new Promise((resolve, reject) => {
    parser.parseString(xmlString, (err, result) => {
      if (err) {
        return reject(new Error('Failed to parse Nmap XML output.'));
      }

      try {
        const nmaprun = result.nmaprun;
        if (!nmaprun || !nmaprun.host) {
          return resolve({
            hostStatus: 'down',
            os: 'Unknown',
            openPorts: []
          });
        }

        const host = nmaprun.host;
        const hostStatus = host.status ? host.status.state : 'down';
        
        let os = 'Unknown';
        if (host.os && host.os.osmatch) {
          if (Array.isArray(host.os.osmatch)) {
            os = host.os.osmatch[0].name || 'Unknown';
          } else {
            os = host.os.osmatch.name || 'Unknown';
          }
        }

        const openPorts = [];
        
        if (host.ports && host.ports.port) {
          const portsList = Array.isArray(host.ports.port) ? host.ports.port : [host.ports.port];
          
          for (const p of portsList) {
            // Only care about open ports
            const state = p.state ? p.state.state : '';
            if (state === 'open') {
              const portNum = parseInt(p.portid);
              const protocol = p.protocol || 'tcp';
              const serviceName = p.service ? p.service.name : 'unknown';
              
              // Assign severity mapping
              // Port 23 -> High, Port 21 -> High, Port 22 -> Medium, Port 80 -> Low, Port 443 -> Low, Unknown -> Medium
              let severity = 'Medium';
              if (portNum === 23 || portNum === 21) {
                severity = 'High';
              } else if (portNum === 80 || portNum === 443) {
                severity = 'Low';
              } else if (portNum === 22) {
                severity = 'Medium';
              }

              openPorts.push({
                port: portNum,
                protocol,
                state,
                service: serviceName,
                severity
              });
            }
          }
        }

        resolve({
          hostStatus,
          os,
          openPorts
        });
      } catch (parseError) {
        reject(new Error(`Failed parsing xml object structure: ${parseError.message}`));
      }
    });
  });
}
