#!/usr/bin/env python3
"""
Local Whisper transcription service
Requires: pip install openai-whisper

This script runs whisper locally to transcribe audio files.
"""

import sys
import os
import json

try:
    import whisper
except ImportError:
    print("Error: openai-whisper not installed. Run: pip install openai-whisper")
    sys.exit(1)


def transcribe_audio(audio_path):
    """
    Transcribe audio file using local Whisper model
    
    Args:
        audio_path: Path to audio file (WAV format)
    
    Returns:
        Transcription text
    """
    try:
        # Load Whisper model (base model for faster processing)
        # Available models: tiny, base, small, medium, large
        print(f"Loading Whisper model...")
        model = whisper.load_model("base")
        
        print(f"Transcribing audio: {audio_path}")
        
        # Transcribe audio
        result = model.transcribe(
            audio_path,
            language="en",  # Set to None for auto-detect
            task="transcribe"  # Use "translate" to translate to English
        )
        
        transcription = result["text"].strip()
        
        print(f"Transcription complete. Length: {len(transcription)} chars")
        
        return transcription
    
    except Exception as e:
        print(f"Error during transcription: {str(e)}")
        sys.exit(1)


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python whisper.py <audio_file_path>")
        sys.exit(1)
    
    audio_file = sys.argv[1]
    
    if not os.path.exists(audio_file):
        print(f"Error: Audio file not found: {audio_file}")
        sys.exit(1)
    
    transcript = transcribe_audio(audio_file)
    
    # Output transcript as JSON
    output = json.dumps({"transcript": transcript}, indent=2)
    print(output)


