import { NextRequest, NextResponse } from 'next/server';
import { getTimestampedTranscript } from '@/lib/transcript';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { videoUrl } = body;

    if (!videoUrl) {
      return NextResponse.json(
        { success: false, error: 'Video URL is required' },
        { status: 400 }
      );
    }

    try {
      const timestampedTranscript = await getTimestampedTranscript(videoUrl);

      // Allow all videos with transcripts
      if (!timestampedTranscript.items || timestampedTranscript.items.length === 0) {
        return NextResponse.json(
          {
            success: false,
            error: 'No transcript available for this video. Make sure it has captions.',
            hint: 'Enable captions or add subtitles to the video and try again.',
          },
          { status: 200 }
        );
      }

      return NextResponse.json({
        success: true,
        data: timestampedTranscript,
      });
    } catch (transcriptError: any) {
      // Handle transcript-specific errors with helpful messages
      const errorMessage = transcriptError instanceof Error ? transcriptError.message : String(transcriptError);
      console.error('[Transcript API] Error fetching transcript:', errorMessage);
      
      return NextResponse.json(
        {
          success: false,
          error: errorMessage || 'Could not fetch transcript for this video.',
          hint: 'Please try a different video with captions/subtitles enabled.',
        },
        { status: 200 } // Return 200 so UI doesn't show server error
      );
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch transcript. Please try again.';
    console.error('[Transcript API] Unexpected error:', message);
    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 500 }
    );
  }
}
