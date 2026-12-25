import { parseYouTubeId, youtubeEmbedUrl } from '../../lib/media/youtube';

type Props = {
  url: string | null | undefined;
  title: string;
};

// يعرض فيديو يوتيوب فقط. أي رابط آخر لا يُضمَّن إطلاقاً
export default function VideoEmbed({ url, title }: Props) {
  const videoId = parseYouTubeId(url);
  if (!videoId) return null;

  return (
    <div className="media-frame">
      <iframe
        src={youtubeEmbedUrl(videoId)}
        title={title}
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
}
