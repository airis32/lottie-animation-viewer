class LottieViewer {
    constructor() {
        this.player = null;
        this.currentAnimation = null;
        this.isLooping = true;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.player = document.getElementById('lottiePlayer');
    }

    setupEventListeners() {
        const fileInput = document.getElementById('fileInput');
        const uploadArea = document.getElementById('uploadArea');
        
        // File input change
        fileInput.addEventListener('change', (e) => {
            this.handleFiles(e.target.files);
        });

        // Drag and drop
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('drag-over');
        });

        uploadArea.addEventListener('dragleave', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('drag-over');
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('drag-over');
            this.handleFiles(e.dataTransfer.files);
        });

        // Control buttons
        document.getElementById('playBtn').addEventListener('click', () => {
            if (this.player) this.player.play();
        });

        document.getElementById('pauseBtn').addEventListener('click', () => {
            if (this.player) this.player.pause();
        });

        document.getElementById('stopBtn').addEventListener('click', () => {
            if (this.player) this.player.stop();
        });

        document.getElementById('loopBtn').addEventListener('click', () => {
            this.toggleLoop();
        });

        // Speed control
        const speedControl = document.getElementById('speedControl');
        speedControl.addEventListener('input', (e) => {
            const speed = parseFloat(e.target.value);
            if (this.player) {
                this.player.speed = speed;
            }
            document.getElementById('speedValue').textContent = speed + 'x';
        });
    }

    async handleFiles(files) {
        console.log('Files received:', files);
        for (let file of files) {
            console.log('Processing file:', file.name, file.type);
            if (this.isValidFile(file)) {
                try {
                    console.log('Loading animation for:', file.name);
                    await this.loadAnimation(file);
                    break; // Load only the first valid file
                } catch (error) {
                    console.error('Error loading file:', error);
                    this.showError(`Error loading ${file.name}: ${error.message}`);
                }
            } else {
                console.log('Invalid file type:', file.name);
                this.showError(`Unsupported file type: ${file.name}. Please use .lottie or .json files.`);
            }
        }
    }

    isValidFile(file) {
        const validExtensions = ['.lottie', '.json'];
        const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
        console.log('File extension:', fileExtension, 'Valid:', validExtensions.includes(fileExtension));
        return validExtensions.includes(fileExtension);
    }

    async loadAnimation(file) {
        const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
        
        let animationData;
        
        if (fileExtension === '.lottie') {
            animationData = await this.decompressLottieFile(file);
        } else if (fileExtension === '.json') {
            const text = await this.readFileAsText(file);
            animationData = JSON.parse(text);
        }

        if (animationData) {
            this.displayAnimation(animationData, file);
            this.showFileInfo(file, animationData);
        }
    }

    async decompressLottieFile(file) {
        try {
            console.log('Starting decompression of .lottie file');
            const arrayBuffer = await this.readFileAsArrayBuffer(file);
            const zip = new JSZip();
            const zipFile = await zip.loadAsync(arrayBuffer);
            
            console.log('ZIP file loaded, contents:', Object.keys(zipFile.files));
            
            // Look for common animation file patterns
            let animationFile = 
                zipFile.file('animation.json') || 
                zipFile.file('data.json') ||
                zipFile.file('animations/animation.json') ||
                zipFile.file('animations/data.json');
            
            // If not found, try to find any .json file in the animations folder first, then root
            if (!animationFile) {
                const jsonFiles = Object.keys(zipFile.files).filter(name => 
                    name.endsWith('.json') && !zipFile.files[name].dir
                );
                console.log('Found JSON files:', jsonFiles);
                
                // Prioritize files in animations folder
                const animationsFolderFiles = jsonFiles.filter(name => name.startsWith('animations/'));
                const rootFiles = jsonFiles.filter(name => !name.includes('/') && name !== 'manifest.json');
                
                if (animationsFolderFiles.length > 0) {
                    animationFile = zipFile.file(animationsFolderFiles[0]);
                } else if (rootFiles.length > 0) {
                    animationFile = zipFile.file(rootFiles[0]);
                } else if (jsonFiles.length > 0) {
                    animationFile = zipFile.file(jsonFiles[0]);
                }
            }
            
            if (!animationFile) {
                throw new Error('No JSON animation file found in .lottie archive');
            }
            
            console.log('Found animation file:', animationFile.name);
            const jsonContent = await animationFile.async('string');
            console.log('JSON content loaded, parsing...');
            const parsedData = JSON.parse(jsonContent);
            console.log('Animation data parsed successfully');
            return parsedData;
        } catch (error) {
            console.error('Decompression error:', error);
            throw new Error('Failed to decompress .lottie file. Make sure it\'s a valid Lottie file.');
        }
    }

    readFileAsText(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = e => resolve(e.target.result);
            reader.onerror = reject;
            reader.readAsText(file);
        });
    }

    readFileAsArrayBuffer(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = e => resolve(e.target.result);
            reader.onerror = reject;
            reader.readAsArrayBuffer(file);
        });
    }

    displayAnimation(animationData, file) {
        this.currentAnimation = animationData;
        
        // Show viewer section
        document.getElementById('viewerSection').style.display = 'block';
        
        // Load animation into player
        this.player.load(animationData);
        
        // Set initial properties
        this.player.loop = this.isLooping;
        this.player.play();
    }

    showFileInfo(file, animationData) {
        const fileDetails = document.getElementById('fileDetails');
        const fileSize = (file.size / 1024).toFixed(2);
        
        fileDetails.innerHTML = `
            <p><strong>File Name:</strong> ${file.name}</p>
            <p><strong>File Size:</strong> ${fileSize} KB</p>
            <p><strong>File Type:</strong> ${file.type || 'Unknown'}</p>
            <p><strong>Animation Name:</strong> ${animationData.nm || 'Unnamed'}</p>
            <p><strong>Version:</strong> ${animationData.v || 'Unknown'}</p>
            <p><strong>Frame Rate:</strong> ${animationData.fr || 'Unknown'} fps</p>
            <p><strong>Duration:</strong> ${animationData.op ? (animationData.op / animationData.fr).toFixed(2) + 's' : 'Unknown'}</p>
            <p><strong>Dimensions:</strong> ${animationData.w || 'Unknown'} x ${animationData.h || 'Unknown'}</p>
        `;
    }

    toggleLoop() {
        this.isLooping = !this.isLooping;
        const loopBtn = document.getElementById('loopBtn');
        loopBtn.textContent = `🔄 Loop: ${this.isLooping ? 'ON' : 'OFF'}`;
        
        if (this.player) {
            this.player.loop = this.isLooping;
        }
    }

    showError(message) {
        alert(message);
    }
}

// Initialize the viewer when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new LottieViewer();
});