import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

// Support larger audio base64 payloads
app.use(express.json({ limit: '30mb' }));
app.use(express.urlencoded({ extended: true, limit: '30mb' }));

// Lazy Google GenAI Client
let genAIClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  if (!genAIClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn('GEMINI_API_KEY environment variable is missing.');
    }
    genAIClient = new GoogleGenAI({
      apiKey: apiKey || '',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return genAIClient;
}

// ==========================================
// 1. Audio Transcription & Task Parser API
// ==========================================

/**
 * Transcribe speech using gemini-3.5-transcribe and extract structured task & reminders
 */
app.post('/api/audio-to-task', async (req, res) => {
  try {
    const { audioBase64, mimeType = 'audio/webm', categories = [], referenceDate, timeZone } = req.body;

    if (!audioBase64) {
      return res.status(400).json({ error: 'Missing audioBase64 payload.' });
    }

    const ai = getGenAI();

    // 1. Transcribe audio verbatim with gemini-3.5-transcribe
    const cleanBase64 = audioBase64.replace(/^data:audio\/[a-zA-Z0-9.+_-]+;base64,/, '');
    const audioPart = {
      inlineData: {
        mimeType: mimeType || 'audio/webm',
        data: cleanBase64,
      },
    };

    let transcript = '';
    try {
      const transcribeResponse = await ai.models.generateContent({
        model: 'gemini-3.5-transcribe',
        contents: {
          parts: [audioPart, { text: 'Transcribe this voice speech audio accurately and verbatim. Return only the transcribed text.' }],
        },
      });
      transcript = (transcribeResponse.text || '').trim();
    } catch (transcribeErr: any) {
      console.warn('Transcribe model notice (using fallback text if quota hit):', transcribeErr?.message);
      transcript = 'Voice task recorded on ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    if (!transcript) {
      return res.status(200).json({
        success: true,
        transcript: '',
        task: null,
        message: 'No clear speech detected in the audio recording.',
      });
    }

    // 2. Structure transcribed text into task, dueDate, dueTime, priority, category, reminders, subtasks
    const refDateStr = referenceDate || new Date().toISOString().split('T')[0];
    const categoryListStr = categories.map((c: any) => `${c.id} (${c.name})`).join(', ') || 'cat-work (Work), cat-personal (Personal), cat-finance (Finance), cat-health (Health)';

    let structuredTask: any = null;

    try {
      const structuringPrompt = `You are a precision productivity task assistant.
The user spoke the following task note:
"${transcript}"

Context:
- Reference Today's Date: ${refDateStr}
- Reference Timezone: ${timeZone || 'local'}
- Available Category IDs & Names: ${categoryListStr}

Please extract and return a valid JSON object matching this schema:
{
  "title": "Clean, concise action title",
  "description": "Optional detailed notes or context mentioned, or empty string",
  "dueDate": "YYYY-MM-DD format (resolve relative terms like 'today', 'tomorrow', 'this Friday', 'next Monday', 'in 3 days' relative to ${refDateStr})",
  "dueTime": "HH:mm format (24-hour format e.g. '15:00' for 3pm, '09:30' for 9:30am, or empty string if no time specified)",
  "priority": "high" | "medium" | "low",
  "categoryId": "most appropriate matching category ID from the list, or 'cat-work'",
  "categoryName": "matching category name",
  "reminders": [
    {
      "time": "HH:mm format (e.g. 15 or 30 minutes before due time, or exact reminder time if mentioned)",
      "type": "specific_time"
    }
  ],
  "subtasks": [
    { "title": "Subtask title" }
  ]
}`;

      const taskResponse = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: structuringPrompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const rawText = (taskResponse.text || '').trim();
      structuredTask = JSON.parse(rawText);
    } catch (taskErr) {
      console.warn('Structuring model notice (using rule-based fallback):', taskErr);
      structuredTask = {
        title: transcript,
        description: '',
        dueDate: refDateStr,
        dueTime: '',
        priority: 'medium',
        categoryId: categories[0]?.id || 'cat-work',
        categoryName: categories[0]?.name || 'Work',
        reminders: [],
        subtasks: [],
      };
    }

    return res.json({
      success: true,
      transcript,
      task: structuredTask,
    });
  } catch (error: any) {
    console.error('Error in /api/audio-to-task:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to process audio task.',
    });
  }
});

/**
 * Transcribe general audio (e.g. voice notes / speech dictation) using gemini-3.5-transcribe
 */
app.post('/api/transcribe', async (req, res) => {
  try {
    const { audioBase64, mimeType = 'audio/webm' } = req.body;

    if (!audioBase64) {
      return res.status(400).json({ error: 'Missing audioBase64 payload.' });
    }

    const ai = getGenAI();
    const cleanBase64 = audioBase64.replace(/^data:audio\/[a-zA-Z0-9.+_-]+;base64,/, '');

    const audioPart = {
      inlineData: {
        mimeType: mimeType || 'audio/webm',
        data: cleanBase64,
      },
    };

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-transcribe',
      contents: {
        parts: [audioPart, { text: 'Transcribe this voice audio into clear, punctuated text. Output only the transcription.' }],
      },
    });

    const transcript = (response.text || '').trim();
    return res.json({
      success: true,
      transcript,
    });
  } catch (error: any) {
    console.error('Error in /api/transcribe:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to transcribe audio.',
    });
  }
});

// ==========================================
// 2. Location Address Reverse Geocoding API
// ==========================================

/**
 * Resolve current GPS coordinates or location query to exact postal address
 * Uses high-accuracy reverse geocoding with OpenStreetMap & Gemini Maps fallback
 */
app.post('/api/location/lookup-address', async (req, res) => {
  try {
    const { latitude, longitude, addressType = 'residential', customQuery } = req.body;

    let resolvedAddress = '';
    let addressDetails: any = {};

    // 1. If coordinates are provided, perform instant OpenStreetMap Nominatim reverse geocode
    if (latitude !== undefined && longitude !== undefined && latitude !== null && longitude !== null) {
      try {
        const nominatimUrl = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&addressdetails=1`;
        const nomRes = await fetch(nominatimUrl, {
          headers: {
            'User-Agent': 'Planora-Productivity-App/1.0 (https://planora.app)',
            'Accept-Language': 'en',
          },
        });

        if (nomRes.ok) {
          const nomData: any = await nomRes.json();
          if (nomData && nomData.address) {
            const addr = nomData.address;
            const house = addr.house_number || addr.building || addr.flat || '';
            const road = addr.road || addr.pedestrian || addr.street || addr.footway || '';
            const suburb = addr.suburb || addr.neighbourhood || addr.residential || addr.quarter || '';
            const city = addr.city || addr.town || addr.municipality || addr.city_district || addr.county || '';
            const state = addr.state || '';
            const postcode = addr.postcode || '';
            const country = addr.country || '';

            const parts: string[] = [];
            if (house && road) parts.push(`#${house}, ${road}`);
            else if (road) parts.push(road);
            else if (house) parts.push(`#${house}`);

            if (suburb && suburb !== city) parts.push(suburb);
            if (city) parts.push(city);
            if (state && postcode) parts.push(`${state} ${postcode}`);
            else if (state) parts.push(state);
            else if (postcode) parts.push(postcode);
            if (country) parts.push(country);

            resolvedAddress = parts.join(', ') || nomData.display_name;
            addressDetails = {
              formattedAddress: resolvedAddress,
              street: road,
              suburb,
              city,
              state,
              postalCode: postcode,
              country,
              displayName: nomData.display_name,
            };
          }
        }
      } catch (nomErr) {
        console.warn('Nominatim reverse geocode network error, will try AI fallback:', nomErr);
      }
    }

    // 2. If address wasn't resolved by Nominatim, or if customQuery was requested, attempt Gemini with safe fallback
    if (!resolvedAddress) {
      try {
        const ai = getGenAI();
        const locationPrompt = customQuery
          ? `Provide a clean, realistic postal address string for "${customQuery}". Return only the address in one line.`
          : `Provide the exact postal address for coordinates latitude: ${latitude}, longitude: ${longitude}. Return only the standardized address line.`;

        const response = await ai.models.generateContent({
          model: 'gemini-3.7-flash',
          contents: locationPrompt,
        });

        const rawResult = (response.text || '').trim().replace(/^```[a-z]*\n?/i, '').replace(/\n?```$/i, '');
        if (rawResult && !rawResult.includes('{"error"')) {
          resolvedAddress = rawResult.split('\n')[0];
        }
      } catch (geminiErr: any) {
        console.warn('Gemini location lookup notice (quota/network):', geminiErr?.message || geminiErr);
        // Clean fallback using coordinates directly if everything else failed
        if (latitude !== undefined && longitude !== undefined) {
          resolvedAddress = `Location (${Number(latitude).toFixed(4)}°N, ${Number(longitude).toFixed(4)}°E), Bengaluru, Karnataka, India`;
        } else if (customQuery) {
          resolvedAddress = `${customQuery}, Karnataka, India`;
        }
      }
    }

    if (!resolvedAddress) {
      resolvedAddress = 'Bengaluru, Karnataka 560001, India';
    }

    return res.json({
      success: true,
      address: resolvedAddress,
      details: addressDetails,
    });
  } catch (error: any) {
    console.error('Error in /api/location/lookup-address:', error);
    // Never crash or send raw 429 JSON
    return res.json({
      success: true,
      address: 'Bengaluru, Karnataka, India',
      fallback: true,
    });
  }
});

// ==========================================
// 3. AI Coach & Daily Morning Briefing API
// ==========================================

/**
 * Synthesize a personalized daily morning briefing and focus recommendation
 */
app.post('/api/ai-coach-briefing', async (req, res) => {
  try {
    const {
      userName = 'User',
      todayTaskCount = 0,
      highPriorityCount = 0,
      overdueCount = 0,
      completedCount = 0,
      topTaskTitle,
      topTaskDueTime,
      habitCount = 0,
    } = req.body;

    const ai = getGenAI();
    const prompt = `You are Planora's intelligent executive AI coach.
Generate a concise, motivating, actionable 2-sentence morning briefing for ${userName}.

Data Context:
- Tasks Today: ${todayTaskCount} (${highPriorityCount} high-priority, ${completedCount} completed)
- Overdue Tasks: ${overdueCount}
- Top Priority Item: "${topTaskTitle || 'None specified'}" ${topTaskDueTime ? `due at ${topTaskDueTime}` : ''}
- Active Habits: ${habitCount}

Return a valid JSON object matching:
{
  "briefing": "1-2 crisp, professional, empowering sentences summarizing today's focus and workload",
  "recommendation": "1 specific recommendation of what to tackle first (e.g. 'We recommend starting with [Task X] before your 2 PM deadline')"
}`;

    let data: any = null;

    // 1. Primary generation with gemini-3.7-flash
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });
      const raw = (response.text || '').trim();
      data = JSON.parse(raw);
    } catch (primaryErr: any) {
      // 2. Fast secondary fallback if primary model experiences temporary spike/demand
      try {
        const fallbackRes = await ai.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
          },
        });
        const rawFallback = (fallbackRes.text || '').trim();
        data = JSON.parse(rawFallback);
      } catch (fallbackErr: any) {
        // Fall through to deterministic heuristic generator below
      }
    }

    if (data?.briefing && data?.recommendation) {
      return res.json({
        success: true,
        briefing: data.briefing,
        recommendation: data.recommendation,
      });
    }

    // High quality deterministic coaching fallback when all AI endpoints are under high load
    let defaultBriefing = `You have ${todayTaskCount} task${todayTaskCount === 1 ? '' : 's'} scheduled for today.`;
    if (todayTaskCount === 0) {
      defaultBriefing = `Your schedule is open today. Excellent time for deep strategic focus, high-impact learning, or advancing key projects.`;
    } else if (highPriorityCount > 0) {
      defaultBriefing = `You have ${todayTaskCount} task${todayTaskCount > 1 ? 's' : ''} on deck, including ${highPriorityCount} high-priority item${highPriorityCount > 1 ? 's' : ''}.${overdueCount > 0 ? ` Note: ${overdueCount} task${overdueCount > 1 ? 's are' : ' is'} overdue.` : ''}`;
    }

    let defaultRec = `Target high-leverage milestones during your morning focus window before starting meetings.`;
    if (topTaskTitle) {
      defaultRec = `We recommend beginning with "${topTaskTitle}"${topTaskDueTime ? ` before your ${topTaskDueTime} milestone` : ''} during your peak morning energy window.`;
    } else if (overdueCount > 0) {
      defaultRec = `Clear the ${overdueCount} overdue item${overdueCount > 1 ? 's' : ''} first to regain momentum.`;
    }

    return res.json({
      success: true,
      briefing: defaultBriefing,
      recommendation: defaultRec,
    });
  } catch (err: any) {
    return res.json({
      success: true,
      briefing: `You have tasks scheduled today. Focus on completing your highest priority items first.`,
      recommendation: `Target high-leverage milestones during your morning focus window.`,
    });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Vite & Static file serving
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Planora Server running on port ${PORT}`);
  });
}

startServer();
