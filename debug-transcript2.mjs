import ytdl from '@distube/ytdl-core';

const videoId = 'W6NZfCO5SIk';
const url = `https://www.youtube.com/watch?v=${videoId}`;

console.log('Testing ytdl-core for video:', videoId, '\n');

try {
  const info = await ytdl.getInfo(url);
  
  console.log('Video title:', info.videoDetails.title);
  console.log('Duration:', info.videoDetails.lengthSeconds, 'seconds');
  
  // Check for captions
  const captions = info.player_response?.captions?.playerCaptionsTracklistRenderer?.captionTracks;
  
  if (captions && captions.length > 0) {
    console.log('\nFound', captions.length, 'caption tracks:');
    
    captions.forEach((track, i) => {
      console.log(`  ${i + 1}. ${track.languageCode} - ${track.name?.simpleText || 'unnamed'}`);
    });
    
    // Get English track
    const track = captions.find(t => t.languageCode === 'en') || captions[0];
    
    if (track?.baseUrl) {
      console.log('\nFetching captions from:', track.baseUrl.slice(0, 80) + '...');
      
      const response = await fetch(track.baseUrl);
      const xml = await response.text();
      
      console.log('Caption response size:', xml.length, 'bytes');
      
      if (xml && xml.length > 0) {
        console.log('\nFirst 300 chars:');
        console.log(xml.slice(0, 300));
        
        // Parse
        const segments = [];
        const regex = /<text start="([\d.]+)" dur="([\d.]+)"[^>]*>([^<]*)<\/text>/g;
        let match;
        
        while ((match = regex.exec(xml)) !== null) {
          segments.push({
            start: parseFloat(match[1]),
            text: match[3]
              .replace(/&amp;/g, '&')
              .replace(/&#39;/g, "'")
              .replace(/&quot;/g, '"')
          });
        }
        
        console.log('\n✅ Parsed', segments.length, 'segments');
        
        if (segments.length > 0) {
          console.log('\nFirst 5 segments:');
          segments.slice(0, 5).forEach(s => {
            const m = Math.floor(s.start / 60);
            const sec = Math.floor(s.start % 60);
            console.log(`[${m}:${sec.toString().padStart(2, '0')}] ${s.text}`);
          });
          
          const fullText = segments.map(s => s.text).join(' ');
          console.log('\n=== FULL TEXT (first 1000 chars) ===');
          console.log(fullText.slice(0, 1000));
        }
      }
    }
  } else {
    console.log('No captions found');
  }
} catch (error) {
  console.error('Error:', error.message);
}
