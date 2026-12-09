import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    // Revalidate the client layout and homepage
    revalidatePath('/(client)', 'layout');
    revalidatePath('/');
    revalidatePath('/programs');
    
    return NextResponse.json({ 
      revalidated: true, 
      now: Date.now(),
      message: 'Cache cleared successfully'
    });
  } catch (err) {
    return NextResponse.json({ 
      revalidated: false, 
      error: 'Failed to revalidate',
      details: err instanceof Error ? err.message : 'Unknown error'
    }, { status: 500 });
  }
}
