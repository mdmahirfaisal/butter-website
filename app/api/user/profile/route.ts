import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { 
        status: 401,
        headers: getCorsHeaders(request)
      }
    );
  }

  // Return the user object from auth directly as the 'profiles' table doesn't exist yet.
  return NextResponse.json(
    { user },
    { 
      headers: getCorsHeaders(request)
    }
  );
}

// OPTIONS handler for CORS preflight
export async function OPTIONS(request: Request) {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(request),
  });
}

function getCorsHeaders(request: Request) {
  const origin = request.headers.get('origin');
  
  // In production, you should validate the origin against your known extension IDs
  const allowedOrigins = [
    'https://www.shopwithbutter.com',
    'http://localhost:3000',
    'http://localhost:3001',
    // Add your production extension origin here, e.g., 'chrome-extension://abcdefg...'
  ];

  const headers: Record<string, string> = {
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info',
    'Access-Control-Allow-Credentials': 'true',
  };

  if (origin && (allowedOrigins.includes(origin) || origin.startsWith('chrome-extension://'))) {
    headers['Access-Control-Allow-Origin'] = origin;
  } else {
    // Default to * for dev if no origin, or specific domain
    headers['Access-Control-Allow-Origin'] = origin || '*';
  }

  return headers;
}
