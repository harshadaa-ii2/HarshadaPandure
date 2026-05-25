// Boot sequence
        setTimeout(() => {
            document.getElementById('boot-screen').classList.add('hidden');
            document.getElementById('main-container').classList.add('visible');
            initializeSystem();
        }, 2500);

        // System initialization
        function initializeSystem() {
            updateTime();
            setInterval(updateTime, 1000);
            updateUptime();
            setInterval(updateUptime, 60000);
            initializeTerminal();
        }

        // Time and uptime
        let bootTime = Date.now();

        function updateTime() {
            const now = new Date();
            const timeString = now.toLocaleTimeString('en-US', { hour12: false });
            document.getElementById('current-time').textContent = timeString;
        }

        function updateUptime() {
            const uptime = Date.now() - bootTime;
            const days = Math.floor(uptime / (1000 * 60 * 60 * 24));
            const hours = Math.floor((uptime % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((uptime % (1000 * 60 * 60)) / (1000 * 60));
            document.getElementById('uptime').textContent = `${days}d ${hours}h ${minutes}m`;
        }

        // Navigation
        const navTabs = document.querySelectorAll('.nav-tab');
        const sections = document.querySelectorAll('.section');

        navTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const sectionId = tab.dataset.section;
                navigateToSection(sectionId);
            });
        });

        function navigateToSection(sectionId) {
            navTabs.forEach(t => t.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));

            const targetTab = document.querySelector(`[data-section="${sectionId}"]`);
            const targetSection = document.getElementById(sectionId);

            if (targetTab && targetSection) {
                targetTab.classList.add('active');
                targetSection.classList.add('active');
            }
        }

        // Terminal functionality
        let commandHistory = [];
        let historyIndex = -1;
        let currentInput = '';

        function initializeTerminal() {
            const terminalOutput = document.getElementById('terminal-output');
            
            // Create input line
            const inputLine = document.createElement('div');
            inputLine.className = 'terminal-input-line';
            inputLine.innerHTML = `
                <span class="terminal-prompt">vardhan@PortOS</span>:<span class="terminal-user">~</span>$
                <input type="text" id="terminal-input" autocomplete="off" autofocus>
            `;
            
            // Remove cursor from display
            const cursorElements = terminalOutput.querySelectorAll('.cursor');
            cursorElements.forEach(el => el.remove());
            
            terminalOutput.appendChild(inputLine);
            
            const input = document.getElementById('terminal-input');
            input.focus();
            
            input.addEventListener('keydown', handleTerminalInput);
            
            // Refocus input when clicking terminal
            terminalOutput.addEventListener('click', () => input.focus());
        }

        function handleTerminalInput(e) {
            const input = e.target;
            
            if (e.key === 'Enter') {
                const command = input.value.trim();
                if (command) {
                    executeCommand(command);
                    commandHistory.push(command);
                    historyIndex = commandHistory.length;
                }
                input.value = '';
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                if (historyIndex > 0) {
                    historyIndex--;
                    input.value = commandHistory[historyIndex];
                }
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                if (historyIndex < commandHistory.length - 1) {
                    historyIndex++;
                    input.value = commandHistory[historyIndex];
                } else {
                    historyIndex = commandHistory.length;
                    input.value = '';
                }
            }
        }

        function executeCommand(command) {
            const output = document.getElementById('terminal-output');
            
            // Echo command
            const commandLine = document.createElement('div');
            commandLine.className = 'terminal-line';
            commandLine.innerHTML = `<span class="terminal-prompt">vardhan@PortOS</span>:<span class="terminal-user">~</span>$ ${escapeHtml(command)}`;
            
            // Remove input line temporarily
            const inputLine = output.querySelector('.terminal-input-line');
            output.removeChild(inputLine);
            
            output.appendChild(commandLine);
            
            // Process command
            const [cmd, ...args] = command.split(' ');
            const result = processCommand(cmd.toLowerCase(), args);
            
            const resultLine = document.createElement('div');
            resultLine.className = 'terminal-line';
            resultLine.innerHTML = result;
            output.appendChild(resultLine);
            
            // Re-add input line
            output.appendChild(inputLine);
            
            // Scroll to bottom
            output.scrollTop = output.scrollHeight;
            
            // Refocus input
            document.getElementById('terminal-input').focus();
        }

        function processCommand(cmd, args) {
            const hasPreview = args.includes('--preview');
            
            const commands = {
                help: () => `<span class="terminal-output">Available commands:
  help              - Show this help message
  home              - Navigate to home section
  about             - Navigate to about section
  projects          - Navigate to projects section
  skills            - Navigate to skills section
  experience        - Navigate to experience section
  certifications    - Navigate to certifications section
  contact           - Navigate to contact section
  whoami            - Display user information
  resume            - Download resume
  clear             - Clear terminal

Add --preview flag to show section preview without navigating.
Example: projects --preview</span>`,
                
                whoami: () => `<span class="terminal-success">Maheshwari Vardhan Manoj</span>
<span class="terminal-output">
Role: System Architect | Problem Solver | Security Enthusiast

A deep thinker who breaks down complex problems into elegant solutions.
Passionate about cybersecurity, blockchain, and systems thinking.
Strong foundation in DSA and algorithmic reasoning.

"In a world of scripts, I write the compiler."</span>`,
                
                resume: () => {
                    downloadResume();
                    return `<span class="terminal-success">Downloading Vardhan_Resume.pdf...</span>`;
                },
                
                clear: () => {
                    setTimeout(() => {
                        const output = document.getElementById('terminal-output');
                        const inputLine = output.querySelector('.terminal-input-line');
                        output.innerHTML = '';
                        output.appendChild(inputLine);
                    }, 0);
                    return '';
                },
                
                home: () => navigateOrPreview('home', hasPreview, 
                    'Home section loaded.',
                    'Maheshwari Vardhan Manoj - System Architect, Problem Solver, Security Enthusiast. CGPA: 9.1/10'),
                
                about: () => navigateOrPreview('about', hasPreview,
                    'About section loaded.',
                    'Deep thinker and problem solver. Education: B.E Computer Engineering (9.1 CGPA), Diploma (91.90%). Interests: Cybersecurity, DSA, Blockchain.'),
                
                projects: () => navigateOrPreview('projects', hasPreview,
                    'Projects section loaded.',
                    'Projects: (1) Hand Sign Recognition System - ML & CV, (2) River Water Monitoring System - IoT. Additional: Blockchain research, Cybersecurity tools.'),
                
                skills: () => navigateOrPreview('skills', hasPreview,
                    'Skills section loaded.',
                    'Languages: C, C++, Java, Go, Python, Bash | Backend: Django | DB: MySQL, PostgreSQL | Cloud: AWS, GCP | Security: Nmap, Wireshark | Emerging: Blockchain, ML, CV'),
                
                experience: () => navigateOrPreview('experience', hasPreview,
                    'Experience section loaded.',
                    'Experience: (1) Cloud Training - AWS EC2, S3, Load Balancer, Network Simulation, (2) Web Dev Associate - Image CDN, Analytics Dashboard, Django + PostgreSQL'),
                
                certifications: () => navigateOrPreview('certifications', hasPreview,
                    'Certifications section loaded.',
                    'Certifications: Cisco Networking, Oracle Database, Palo Alto Networks (Cybersecurity)'),
                
                contact: () => navigateOrPreview('contact', hasPreview,
                    'Contact section loaded.',
                    'Email: vardhan@example.com | GitHub: github.com/vardhan | LinkedIn: linkedin.com/in/vardhan')
            };
            
            if (commands[cmd]) {
                return commands[cmd]();
            } else {
                return `<span class="terminal-error">Command not found: ${escapeHtml(cmd)}</span>
<span class="terminal-output">Type 'help' for available commands.</span>`;
            }
        }

        function navigateOrPreview(section, isPreview, successMsg, previewText) {
            if (isPreview) {
                return `<span class="terminal-output">${previewText}</span>`;
            } else {
                navigateToSection(section);
                return `<span class="terminal-success">${successMsg}</span>`;
            }
        }

        function escapeHtml(text) {
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        }

        function downloadResume() {
            // Create a simple text resume for demonstration
            const resumeContent = `MAHESHWARI VARDHAN MANOJ
System Architect | Problem Solver | Security Enthusiast

EDUCATION
- B.E Computer Engineering | CGPA: 9.1/10
- Diploma in Computer Technology | 91.90%

SKILLS
Languages: C, C++, Java, Go, Python, Bash
Backend: Django
Databases: MySQL, PostgreSQL
Cloud: AWS (EC2, S3, Load Balancer), GCP
Security: Nmap, Wireshark

EXPERIENCE
Cloud Training - AWS, Network Simulation, Website Hosting
Web Development Associate - Image CDN, Analytics Dashboard (Django + PostgreSQL)

PROJECTS
- Hand Sign Recognition System (ML & Computer Vision)
- River Water Monitoring System (IoT)

CERTIFICATIONS
Cisco, Oracle, Palo Alto Networks`;

            const blob = new Blob([resumeContent], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'Vardhan_Resume.txt';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }
