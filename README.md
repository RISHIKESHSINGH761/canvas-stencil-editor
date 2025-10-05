# Canvas Stencil Editor

A React-based image editor using Fabric.js and Redux that allows users to upload images and position them within customizable frames.

## Features

- Image upload and placement within frames
- Multiple frame styles with rounded corners
- Drag to move image within frame boundaries
- Zoom in/out using corner handles
- Reset to original position
- Real-time transform tracking with Redux
- Responsive canvas design

## Tech Stack

- React.js
- Fabric.js
- Redux Toolkit
- HTML5 Canvas

## Installation

1. Clone the repository
2. Install dependencies:
   
   npm installl
   
3. Start the development server:
   
   npm run dev
   
4. Open http://localhost:3000 in your browser

## How to Use

1. Upload an image using the upload button
2. Select a frame style from the available options
3. Drag the image to reposition it within the frame
4. Use the corner handles to zoom in or out
5. Click Reset to restore the image to its original position

## Project Structure

src/
├── components/
│   └── CanvasEditor.js (Main canvas component)
├── store/
│   └── imageSlice.js (Redux state management)
├── App.js (Root component)
└── index.js (Application entry)


## Key Implementation

### Canvas Setup
- Fabric.js canvas with fixed dimensions
- Custom stencil frames with clipping masks
- Layered frame objects (outer frame, stencil, inner border)

### Image Handling
- Automatic scaling to fit stencil bounds
- Constrained movement within frame boundaries
- Event handlers for moving and scaling

### State Management
- Redux store for image source and transform data
- Real-time synchronization between canvas and state
- Reset functionality that restores default positioning

## Frame System

Each frame consists of three layers:
1. Outer decorative frame with shadow effects
2. Stencil/mask area that clips the image
3. Inner border for visual accent

## Controls

- Drag: Click and drag the image to move it within the frame
- Zoom: Use the circular corner handles to scale the image
- Reset: Button to restore original image position and scale

The image is automatically constrained to stay within the frame boundaries during all interactions.

## Browser Support

Works on modern browsers including Chrome, Firefox, Safari, and Edge.

## License

MIT License - Rishikesh Kumar Singh (NIT JAMSHEDPUR)