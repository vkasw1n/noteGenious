import googleTTS from 'google-tts-api';

export async function getAudioUrl(text) {
  try {
    // Returns a public Google TTS mp3 URL for the given text
    return googleTTS.getAudioUrl(text, { lang: 'en', slow: false });
  } catch (err) {
    return '';
  }
}