# TravelAIBot Netlify Upload

Upload the contents of this directory to the root of your GitHub branch.

Netlify settings:

- Build command: leave empty
- Publish directory: `mockup`
- Functions directory: `netlify/functions`

Required Netlify environment variables:

```txt
GROQ_API_KEY=your_groq_key
GROQ_MODEL=llama-3.1-8b-instant
```

Do not upload a local `.env` file with real keys.
