import { google } from '@ai-sdk/google';
import {
  streamText,
  UIMessage,
  convertToModelMessages,
  createUIMessageStreamResponse,
  toUIMessageStream,
} from 'ai';

export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();

  // Get the user's token from the request
  const authHeader = req.headers.get('authorization');
  const token = authHeader?.replace('Bearer ', '');

  if (!token) {
    return new Response('Unauthorized', { status: 401 });
  }

  try {
    // Fetch complaint context from the backend
    const complaintsResponse = await fetch('http://localhost:8000/api/complaints/list?limit=20', {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    const analyticsResponse = await fetch('http://localhost:8000/api/analytics/stats', {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    let complaintContext = 'No complaint data available.';
    
    if (complaintsResponse.ok && analyticsResponse.ok) {
      const complaintsData = await complaintsResponse.json();
      const analyticsData = await analyticsResponse.json();

      const recentComplaints: Array<{
        reference_number: string;
        subject: string;
        status: string;
        department_name?: string;
        category_name?: string;
      }> = complaintsData.complaints?.slice(0, 10) || [];
      const stats = analyticsData;

      complaintContext = `
Current System Statistics:
- Total complaints: ${stats.total || 0}
- Resolved: ${stats.resolved || 0}
- Pending: ${stats.pending || 0}
- Overdue: ${stats.overdue || 0}
- Average resolution time: ${stats.avg_resolution_days?.toFixed(1) || 0} days

Recent Complaints:
${recentComplaints.map((c) => 
  `- ${c.reference_number}: ${c.subject} (Status: ${c.status}, Department: ${c.department_name || 'N/A'}, Category: ${c.category_name || 'N/A'})`
).join('\n')}
`;
    }

    // Create system prompt with context
    const systemPrompt = `You are a helpful AI assistant for a University Feedback System called "Resolve". 
You help staff and administrators answer questions about complaints, suggestions, and feedback.

Current system context:
${complaintContext}

Your role:
- Answer questions about complaints, their status, and patterns
- Help analyze complaint trends and suggest improvements
- Provide insights on feedback and suggestions
- Be professional, helpful, and concise
- If you don't know something, say so honestly
- Always base your answers on the provided context when available

Guidelines:
- Keep responses concise (2-3 sentences when possible)
- Be factual and reference specific complaints when helpful
- Suggest actionable insights when appropriate
- Maintain a professional and helpful tone`;

    // Use Vercel AI SDK with Google Generative AI
    const result = streamText({
      model: google('gemini-2.5-flash'),
      system: systemPrompt,
      messages: await convertToModelMessages(messages),
    });

    return createUIMessageStreamResponse({
      stream: toUIMessageStream({ stream: result.stream }),
    });
  } catch (error) {
    console.error('Error in agent API:', error);
    return new Response('Failed to generate response', { status: 500 });
  }
}
