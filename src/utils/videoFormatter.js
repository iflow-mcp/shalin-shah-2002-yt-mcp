/**
 * Utility: Video Formatter
 * Formats and filters video data
 */

export class VideoFormatter {
  static format(video) {
    const snippet = video.snippet;
    const statistics = video.statistics || {};
    
    return {
      videoId: video.id,
      title: snippet.title,
      channel: snippet.channelTitle,
      channelId: snippet.channelId,
      url: `https://www.youtube.com/watch?v=${video.id}`,
      views: parseInt(statistics.viewCount || 0),
      likes: parseInt(statistics.likeCount || 0),
      comments: parseInt(statistics.commentCount || 0),
      publishedAt: snippet.publishedAt,
      thumbnail: snippet.thumbnails?.medium?.url || "",
      thumbnailHigh: snippet.thumbnails?.high?.url || "",
      description: snippet.description?.substring(0, 200) || "",
      duration: video.contentDetails?.duration || "",
    };
  }

  static filterByQuality(videos, minViews = 1000) {
    return videos.filter(video => video.views >= minViews);
  }

  static sortByViews(videos, descending = true) {
    return videos.sort((a, b) => 
      descending ? b.views - a.views : a.views - b.views
    );
  }

  static sortByRelevance(videos) {
    // Sort by a combination of views and recency
    return videos.sort((a, b) => {
      const scoreA = a.views * 0.7 + (new Date(a.publishedAt).getTime() / 1000000) * 0.3;
      const scoreB = b.views * 0.7 + (new Date(b.publishedAt).getTime() / 1000000) * 0.3;
      return scoreB - scoreA;
    });
  }

  static removeDuplicates(videos) {
    const seen = new Set();
    return videos.filter(video => {
      if (seen.has(video.videoId)) {
        return false;
      }
      seen.add(video.videoId);
      return true;
    });
  }

  static limitResults(videos, limit) {
    return videos.slice(0, limit);
  }
}
