import { getImageProps } from "next/image";

type Props = { slug: string; label: string; className?: string };

/**
 * A narrated explainer film. Unlike site recordings it never autoplays: the viewer presses play,
 * so the voiceover starts with sound and nothing downloads until then.
 */
export default function FilmPlayer({ slug, label, className }: Props) {
  const poster = getImageProps({ src: `/work/thumb/${slug}-film.jpg`, alt: "", width: 1920, height: 1080, sizes: "100vw" }).props.src;
  return (
    <video className={className} poster={poster} controls playsInline preload="none" aria-label={label} controlsList="nodownload">
      <source src={`/work/film/${slug}.mp4`} type="video/mp4" />
    </video>
  );
}
