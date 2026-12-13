import Image from "next/image";
import Link from "next/link";
import {
  gospelMovementsAlbums,
  gospelMovementsDescription,
  gospelMovementsPlaylists,
  gospelMovementsProfile,
  gospelMovementsYouTubeChannel,
  gospelMovementsYouTubePlaylists,
} from "@/data/gospelMovements";
import { createPageMetadata } from "@/lib/metadata";
import styles from "@/components/music/MusicPage.module.css";

export const metadata = createPageMetadata({
  title: "The Gospel Movements | Scripture-Inspired Music",
  description: gospelMovementsDescription,
  path: "/music",
  image: "/images/music/sanctuary.webp",
  imageAlt: "Sunlight through a stained-glass window in a quiet chapel",
});

export default function MusicPage() {
  return (
    <div className={styles.page}>
      <div className={styles.container}>
      <nav aria-label="Breadcrumb" className={styles.breadcrumb}><Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Music</span></nav>
      <section aria-labelledby="music-title" className={styles.hero}>
        <div className={styles.heroPicture}>
          <Image src="/images/music/sanctuary.webp" alt="" fill quality={85} sizes="(max-width: 767px) calc(100vw - 40px), (max-width: 1279px) 50vw, 650px" preload className={styles.heroImage} />
        </div>
        <div className={styles.heroBody}>
          <p className={styles.eyebrow}>Music for the Soul</p>
          <h1 id="music-title">The Gospel <span>Movements</span></h1>
          <p className={styles.description}>{gospelMovementsDescription}</p>
          <p className={styles.attribution}>@thegospelmovements</p>
          <div className={styles.heroActions}>
            <a href={gospelMovementsProfile} target="_blank" rel="noopener noreferrer" aria-label="View All Songs on Suno (opens in a new tab)" className={styles.primaryButton}>View All Songs on Suno</a>
            <a
              href={gospelMovementsYouTubeChannel}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="View YouTube Channel (opens in a new tab)"
              className={styles.secondaryButton}
            >
              View YouTube Channel
            </a>
            <a href="#youtube-playlists" className={styles.secondaryButton}>Browse Playlists</a>
          </div>
        </div>
      </section>
      <section id="youtube-playlists" aria-labelledby="youtube-playlists-title" className={styles.collection}>
        <div className={styles.collectionHeading}>
          <h2 id="youtube-playlists-title">YouTube Playlists</h2>
        </div>
        <ul className={styles.grid}>
          {gospelMovementsYouTubePlaylists.map((playlist) => (
            <li key={playlist.href} className={styles.card}>
              <a
                href={playlist.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${playlist.title}: Open on YouTube (opens in a new tab)`}
                className={styles.cardLink}
              >
                <div className={`${styles.artwork} ${styles.youtubeArtwork}`}>
                  <Image src={playlist.image} alt="" fill unoptimized />
                </div>
                <div className={styles.cardBody}>
                  <h3>{playlist.title}</h3>
                  <span className={styles.cardButton}>Open on YouTube</span>
                </div>
              </a>
            </li>
          ))}
        </ul>
      </section>
      <section id="albums" aria-labelledby="albums-title" className={styles.collection}>
        <div className={styles.collectionHeading}>
          <h2 id="albums-title">Albums</h2>
        </div>
        <ul className={styles.grid}>
          {gospelMovementsAlbums.map((album) => (
            <li key={album.href} className={styles.card}>
              <a
                href={album.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${album.title}: Listen on Suno (opens in a new tab)`}
                className={styles.cardLink}
              >
                <div className={styles.artwork}>
                  <Image
                    src={album.image}
                    alt=""
                    width={960}
                    height={960}
                    unoptimized
                    className={styles.cover}
                  />
                </div>
                <div className={styles.cardBody}>
                  <h3>{album.title}</h3>
                  <span className={styles.cardButton}>Listen on Suno</span>
                </div>
              </a>
            </li>
          ))}
        </ul>
      </section>
      <section id="playlists" aria-labelledby="playlists-title" className={styles.collection}>
        <div className={styles.collectionHeading}>
          <div>
          <p className={styles.eyebrow}>Many sounds. One inspiration.</p>
          <h2 id="playlists-title">Suno Playlists</h2>
          <p>Choose a collection and listen on Suno.</p>
          </div>
          <p className={styles.count}>{gospelMovementsPlaylists.length} playlists</p>
        </div>
        <ul className={styles.grid}>
          {gospelMovementsPlaylists.map((playlist) => (
            <li key={playlist.href} className={styles.card}>
              <a href={playlist.href} target="_blank" rel="noopener noreferrer" aria-label={`${playlist.title}: Open on Suno (opens in a new tab)`} className={styles.cardLink}>
              <div className={styles.artwork}>
              <Image src={playlist.image} alt="" width={640} height={640} quality={85} sizes="(max-width: 639px) calc(100vw - 40px), (max-width: 1023px) calc((100vw - 64px) / 2), (max-width: 1279px) calc((100vw - 88px) / 3), 400px" className={styles.cover} />
              </div>
              <div className={styles.cardBody}>
                <h3>{playlist.title}</h3>
                <span className={styles.cardButton}>Open on Suno</span>
              </div>
              </a>
            </li>
          ))}
        </ul>
        <div className={styles.footer}>
        <p>Music opens on Suno in a new tab.</p>
        <Link href="/#gospel-movements">Back to Daily Oratory</Link>
        </div>
      </section>
      </div>
    </div>
  );
}
