# EcoKid

## Hackathon Submission Summary

- Participant: Linn Myat Maung
- Participation: Solo
- Ticket: Remote
- Project Type: Web Service
- Project Title: EcoKid — AI-Powered STEM Learning App


## Project Description

EcoKid is an AI-powered educational web app that helps children explore the world around them through a simple camera scan. When a child points the camera at an object or animal, the app identifies it using AI and then shows an engaging learning experience about how the item is made or how it grows.

The experience is designed to be fun, mobile-friendly, and child-safe. Users can scan supported items, learn from visual step-by-step journeys, and discover real-world science in a playful way.

## What I Built

EcoKid is a web service that combines:

- camera-based image capture
- AI object and animal identification
- educational storytelling for each item
- animated learning videos
- saving and revisiting discoveries in a local history flow

The app focuses on STEM education for kids by turning everyday items into interactive learning moments.

## How AI Was Used

EcoKid uses AI in two core ways:

1. Image recognition
   - The app captures a photo from the webcam.
   - A server-side OpenRouter model identifies the main object or animal from a fixed set of supported items.
   - Model used: `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free`
   - The model returns a structured result with confidence and the best-matching item.

2. Generative video creation
   - If a matching animated video is not already in the library, EcoKid triggers a generative AI video request via OpenRouter.
   - Model used: `google/veo-3.1-lite`
   - The app creates a child-friendly educational animation based on the item type:
     - objects: manufacturing process
     - animals: life cycle
   - The generated MP4 is stored and reused for future users, so the same item does not need to be regenerated again.

## Features

- 10 supported items total
  - 5 objects: chair, pencil, notebook, chocolate, shoes
  - 5 animals: butterfly, frog, bee, ladybug, spider
- Camera scan flow with AI detection
- Reliable-match logic with confidence threshold
- Manual fallback and item selection
- Educational timeline and fun fact for each item
- Eco-friendly learning tips
- Discovery history and saved items
- Animated video playback for lesson content
- Vercel-ready deployment with AI API integration

## Tech Stack

- Frontend: React, TypeScript, Vite
- App framework: TanStack Start / React Router
- Styling: Tailwind CSS, custom UI components
- UI library: shadcn/ui-inspired component system
- Animation: Motion library
- AI APIs: OpenRouter
- Image recognition model: `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free`
- Video generation model: `google/veo-3.1-lite`
- Media generation: OpenRouter video generation API
- Storage: Vercel Blob
- Camera access: react-webcam
- Deployment: Vercel

## Project Highlights

- Mobile-first educational UX
- Focus on sustainability and STEM learning
- Supports everyday objects and animals
- Encourages curiosity through AI-assisted discovery
- Designed for children, families, and classroom use

## Environment Variables

For deployment, set these values in Vercel:

```env
OPENROUTER_API_KEY=your_openrouter_api_key
BLOB_READ_WRITE_TOKEN=your_vercel_blob_token
```

## Run Locally

```bash
npm install
npm run dev
```

Then open the local app in your browser to test the camera flow and educational result pages.

## Repository Notes

This project demonstrates how a lightweight educational app can combine computer vision, AI classification, and generative media to create an engaging learning experience without replacing the current working product flow.

## Submission Statement

EcoKid is an AI-powered educational app that helps children discover the science behind everyday objects and animals. By combining image recognition with generative video creation, the app turns a simple scan into a learning experience that is interactive, educational, and memorable.
