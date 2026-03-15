# Campaign Generator

This project is a **Campaign Generator** application built with Next.js, React, and Tailwind CSS. It leverages Google's Gemini AI to generate marketing ad creatives based on user-provided configuration and assets.

## How It Works

The application is composed of a frontend user interface and a backend API route that handles the AI-powered image generation.

### Core Logic

1.  **Configuration Upload**: The user uploads a `JSON` or `YAML` file containing campaign details such as the target audience, region, products, and a central campaign message.
2.  **Asset Upload (Optional)**: The user can upload one or more images to serve as inspiration for the AI. These can be added and removed before generation.
3.  **API Request**: Clicking "Generate Campaign Post" sends the configuration and asset files to a Next.js API route (`/api/generate`).
4.  **AI Prompting**: The backend API parses the configuration file and constructs a detailed prompt for the Google Gemini AI model. If assets were provided, they are included in the prompt as multimodal input.
5.  **Base Image Generation**: The API requests a single 16:9 aspect ratio image from Gemini, based on the constructed prompt. 
6.  **Image Processing**: Once the 16:9 image is received from Gemini, it's saved locally. The `sharp` library is then used to perform image processing:
    *   The original 16:9 image is retained.
    *   A 1:1 (square) version is created by cropping the base image.
    *   A 9:16 (vertical) version is created by cropping the base image.
7.  **Response**: The API sends back the three processed images (as base64 data URLs), the campaign message, and a generation timestamp.
8.  **Display Results**: The frontend displays the three creatives in a grid, each with its aspect ratio, the campaign message, and a download button. The download filename is formatted as `timestamp-ratio.png`.

## Getting Started

Follow these instructions to get a local copy up and running.

### Prerequisites

- Node.js (version 18.x or later recommended)
- A package manager like `npm`, `yarn`, `pnpm`, or `bun`
- A **Google Gemini API Key**. You can get one from the Google AI Studio.

### Installation

1. Clone the repository:
   ```bash
   git clone git remote add origin https://github.com/gursahani/ad-campaign.git
   cd ad-campaign
   ```

2. Install the dependencies:
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   # or
   bun install
   ```

### Configuration

1. Create a new file named `.env.local` in the root of your project.
2. Add your Gemini API key to this file:
   ```
   GEMINI_API_KEY="YOUR_API_KEY_HERE"
   ```

### Running the Development Server

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Using the application

- Once the application is running, upload the campaign brief file in JSON/YAML format with the following fields:
    - Product(s) – at least two different products  
    - Target region/market  
    - Target audience  
    - Campaign message 

- Upload the optional asset files in .png/.jpg format

- Click the Generate Campagin Post button to view and download the generated campaign post

 
## Use of Generative AI
- The code was generated using Gemini Code Assist