# EcoKid Explorer

# Build EcoKid — AI-Powered STEM Learning App

Build a fully functional, polished, mobile-first Next.js web application called **EcoKid**.

## Tagline

**Scan. Discover. Learn.**

EcoKid is an interactive STEM education tool for children. Kids use their phone or laptop camera to scan supported everyday objects and animals. The app uses AI-assisted image recognition to identify the item and then teaches children:

* 🌳 **Objects:** How everyday objects are made, from natural/raw materials to the final product.
* 🐣 **Animals:** How animals grow through their life cycle.

The app is visually impressive, fun, educational, child-friendly, and ready for use.

---

#  IMPORTANT: EXACTLY 10 SUPPORTED ITEMS


* **5 Objects**
* **5 Animals**
* Scan history
* Unique discoveries
* Badge progress
* Theme preference


1. Capture the image from the webcam.
2. Send the image to the server function.
3. Ask Nemotron to choose only from the 10 supported items.
4. Parse the structured item id and confidence.
5. Only automatically select an item when the match confidence is reliable.
6. Never expose the OpenRouter API key in the browser.

Use approximately:

```text
60% confidence threshold
```

If confidence is below the threshold, show:

> 🤔 Hmm, we're not completely sure!

Then display:

* Top AI suggestions
* A manual selection option
* A visual grid containing all 10 supported items
