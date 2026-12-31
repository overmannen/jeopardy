import { JSX, useState } from "react";
import { Media } from "../../types";
import { getYoutubeId } from "../../utils/media";

type MediaViewProps = {
  media: Media;
  className?: string;
  /** Called when an image or video fails to load. */
  onError?: () => void;
};

export const MediaView = ({
  media,
  className = "",
  onError,
}: MediaViewProps): JSX.Element | null => {
  // Remember which URL failed, so a new URL gets a fresh try.
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const classes = `media-view ${className}`.trim();

  const handleError = () => {
    setFailedUrl(media.url);
    onError?.();
  };

  if (failedUrl === media.url) {
    return (
      <div className="media-error">
        Kunne ikke laste {media.type === "video" ? "videoen" : "bildet"}.
      </div>
    );
  }

  if (media.type === "image") {
    return <img className={classes} src={media.url} alt="" onError={handleError} />;
  }

  if (media.type === "video") {
    return (
      <video
        className={classes}
        src={media.url}
        controls
        preload="metadata"
        onError={handleError}
      />
    );
  }

  const youtubeId = getYoutubeId(media.url);
  if (!youtubeId) return null;
  return (
    <iframe
      className={`${classes} media-youtube`}
      src={`https://www.youtube-nocookie.com/embed/${youtubeId}`}
      title="YouTube video"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      allowFullScreen
    />
  );
};
