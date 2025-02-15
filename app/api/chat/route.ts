import { Model, Settings } from "@/types";
import { openai } from '@ai-sdk/openai';
import { generateId, createDataStreamResponse, streamText } from 'ai';


export const runtime = "edge";

export async function POST(req: Request) {
  const { messages, pdf, model, settings } = await req.json();

  // Set default model if not provided
  let submittedModel = model as Model;
  if (!submittedModel?.key) {
    submittedModel = {
      // key: "gpt-3.5-turbo",
      // name: "gpt-3.5",
      // provider: "OpenAI"
      key: "gemini-1.5-pro",
      name: "gemini-1.5-pro",
      provider: "HKBU"
    }
  }

  const submittedSettings = settings as Settings;

  // Format chat history
  const chatHistory = messages
    .slice(0, messages.length - 1)
    .map(message => ({
      role: message.role,
      content: message.content,
    }));

  const input = messages[messages.length - 1];
  // Extract quotes and user input from annotations
  const quotes = input.annotations?.find(annotation => 'quotes' in annotation)?.quotes || [];
  const userInput = input.annotations?.find(annotation => 'input' in annotation)?.input || input.content;

  // Prepare the request body for Flask server
  const requestBody = {
    question: input.content,
    chat_history: chatHistory,
    pdf: pdf,
    model: submittedModel,
    settings: submittedSettings,
    user_input: userInput,
    quotes: quotes.map(quote => ({
      text: quote.text,
      page: quote.page,
    }))
  };

  // Check if FLASK_SERVER_URL exists and make the appropriate call
  if (process.env.FLASK_SERVER_URL) {
    try {
      const response = await fetch(process.env.FLASK_SERVER_URL + '/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorText = await response.text();
        // Log the full error for debugging
        console.error('Flask server error:', {
          status: response.status,
          statusText: response.statusText,
          fullError: errorText,
          requestBody
        });

        const errorMessage = errorText.includes('DOCTYPE') 
          ? 'Server error occurred. Please try again.' 
          : errorText;
        return new Response(JSON.stringify({ error: errorMessage }), {
          status: response.status,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      const data = await response.json();
      return new Response(JSON.stringify(data), {
        headers: { 'Content-Type': 'application/json' },
      });
    } catch (error) {
      // Log the caught error
      console.error('Chat API error:', {
        error: error.message,
        stack: error.stack,
        requestBody
      });

      return new Response(
        JSON.stringify({ 
          error: 'Failed to connect to the server. Please try again later.' 
        }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }
  }

  // If no FLASK_SERVER_URL, use direct OpenAI streaming
  return createDataStreamResponse({
    execute: dataStream => {
      dataStream.writeData('initialized call');

      const result = streamText({
        model: openai('gpt-3.5-turbo'),
        messages,
        onChunk() {
          dataStream.writeMessageAnnotation({ chunk: '123' });
        },
        onFinish() {
          dataStream.writeMessageAnnotation({
            id: generateId(),
            other: 'information',
          });
          dataStream.writeData('call completed');
        },
      });

      result.mergeIntoDataStream(dataStream);
    },
    onError: error => {
      return error instanceof Error ? error.message : String(error);
    },
  });
}
