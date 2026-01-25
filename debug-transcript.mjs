import axios from 'axios';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);
const videoId = 'SqcY0GlETPk';

async function getTranscript(videoId) {
  console.log('Fetching transcript for video:', videoId, '\n');
  
  // Use curl which might have better success with YouTube
  console.log('Using curl to fetch video page...');
  
  try {
    const { stdout: html } = await execAsync(
      `curl -s -L "https://www.youtube.com/watch?v=${videoId}" -H "User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36" -H "Accept-Language: en-US,en;q=0.9"`,
      { maxBuffer: 10 * 1024 * 1024 }
    );
    
    console.log('Page size:', html.length, 'bytes');
    
    // Extract caption tracks
    const captionMatch = html.match(/"captionTracks":(\[[\s\S]*?\]),"audioTracks"/);
    if (!captionMatch) {
      console.log('No caption tracks found in page');
      return null;
    }
    
    const tracks = JSON.parse(captionMatch[1]);
    console.log('Found', tracks.length, 'caption tracks');
    
    const track = tracks.find(t => t.languageCode === 'en') || tracks[0];
    if (!track?.baseUrl) {
      console.log('No valid track URL');
      return null;
    }
    
    // Clean URL
    let captionUrl = track.baseUrl.replace(/\\u0026/g, '&');
    console.log('\nCaption URL (first 100 chars):', captionUrl.slice(0, 100));
    
    // Try fetching with curl
    console.log('\nFetching captions with curl...');
    
    const { stdout: captionXml } = await execAsync(
      `curl -s -L "${captionUrl}" -H "User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"`,
      { maxBuffer: 5 * 1024 * 1024 }
    );
    
    console.log('Caption XML size:', captionXml.length, 'bytes');
    
    if (captionXml.length > 0) {
      console.log('First 500 chars:', captionXml.slice(0, 500));
      
      // Parse XML
      const textRegex = /<text start="([\d.]+)" dur="([\d.]+)"[^>]*>([^<]*)<\/text>/g;
      const segments = [];
      let m;
      
      while ((m = textRegex.exec(captionXml)) !== null) {
        segments.push({
          start: parseFloat(m[1]),
          duration: parseFloat(m[2]),
          text: m[3]
            .replace(/&amp;/g, '&')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&#39;/g, "'")
            .replace(/&quot;/g, '"')
        });
      }
      
      console.log('\nParsed', segments.length, 'segments');
      
      if (segments.length > 0) {
        console.log('\nFirst 10:');
        segments.slice(0, 10).forEach(s => {
          const mins = Math.floor(s.start / 60);
          const secs = Math.floor(s.start % 60);
          console.log(`[${mins}:${secs.toString().padStart(2, '0')}] ${s.text}`);
        });
        
        const fullText = segments.map(s => s.text).join(' ');
        console.log('\n=== FULL TEXT ===\n');
        console.log(fullText.slice(0, 2000));
        
        return { success: true, segments, fullText };
      }
    }
    
    return { success: false, error: 'Empty caption response' };
  } catch (error) {
    console.error('Error:', error.message);
    return { success: false, error: error.message };
  }
}

getTranscript(videoId);
