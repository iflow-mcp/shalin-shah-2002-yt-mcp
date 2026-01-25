import { YouTubeService } from "./src/services/youtubeService.js";

const yt = new YouTubeService();

// Test with JavaScript tutorial video that has captions
const videoId = "W6NZfCO5SIk";
console.log("Fetching transcript for video:", videoId);
console.log("");

const result = await yt.getTranscript(videoId);

console.log("=".repeat(60));
console.log("VIDEO INFORMATION");
console.log("=".repeat(60));
console.log("Title:", result.videoTitle);
console.log("Channel:", result.channel);
console.log("Duration:", result.duration);
console.log("URL:", result.videoUrl);
console.log("");

if (result.success) {
  console.log("✅ TRANSCRIPT FETCHED SUCCESSFULLY!");
  console.log("Language:", result.languageName || result.language);
  console.log("Total Segments:", result.totalSegments);
  console.log("\n📚 SECTIONS:");
  result.sections.slice(0, 3).forEach((s, i) => {
    console.log(`\n[${s.start}] Section ${i + 1}`);
    console.log("Key terms:", s.summary?.keyTerms?.join(", ") || "N/A");
    console.log("Preview:", (s.summary?.preview || s.text).substring(0, 150) + "...");
  });
  console.log("\n... and", result.sections.length - 3, "more sections");
  console.log("\n=== FULL TEXT PREVIEW (first 1000 chars) ===");
  console.log(result.fullText.slice(0, 1000) + "...");
} else {
  console.log("⚠️  TRANSCRIPT NOT AVAILABLE");
  console.log("Reason:", result.error);
  
  if (result.availableLanguages) {
    console.log("\nAvailable caption languages:");
    result.availableLanguages.forEach(lang => {
      if (typeof lang === 'object') {
        console.log(`  - ${lang.code}: ${lang.name}`);
      } else {
        console.log(`  - ${lang}`);
      }
    });
  }
  
  if (result.suggestedTopics && result.suggestedTopics.length > 0) {
    console.log("\n📌 SUGGESTED TOPICS (from metadata):");
    console.log(result.suggestedTopics.join(", "));
  }
  
  if (result.description) {
    console.log("\n📝 VIDEO DESCRIPTION:");
    console.log(result.description.slice(0, 500) + (result.description.length > 500 ? "..." : ""));
  }
  
  if (result.workaround) {
    console.log("\n💡 WORKAROUND:");
    console.log(result.workaround);
  }
}
