# Lottie Animation Viewer

A simple web-based viewer for Lottie animation files that supports both compressed (.lottie) and uncompressed (.json) formats.

## Features

- 🎬 **File Support**: Upload and view .lottie (compressed) and .json (uncompressed) Lottie files
- 🖱️ **Drag & Drop**: Easy file upload via drag and drop interface
- ⏯️ **Playback Controls**: Play, pause, stop, and loop toggle
- ⚡ **Speed Control**: Adjustable playback speed (0.1x - 3x)
- 📊 **File Information**: Display animation metadata (dimensions, duration, frame rate, etc.)
- 🎨 **Optimized Viewing**: Light gray background for better visibility of white stroke animations
- 📱 **Responsive Design**: Works on desktop and mobile devices

## Usage

1. Open `index.html` in your web browser
2. Drag and drop your .lottie or .json file onto the upload area
3. Use the playback controls to interact with your animation

## File Format Support

- **.lottie**: Compressed Lottie files (ZIP format with animations folder)
- **.json**: Standard Lottie JSON animation files

## Technologies Used

- [Lottie Player](https://github.com/LottieFiles/lottie-player) - For animation playback
- [JSZip](https://github.com/Stuk/jszip) - For .lottie file decompression
- Vanilla JavaScript, HTML5, CSS3

## Browser Compatibility

Works in all modern browsers that support ES6+ features.

## License

MIT License - feel free to use and modify as needed.