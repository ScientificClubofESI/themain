// import styles from './About.module.css';

// export default function About() {
//   return (
//     <section className={styles.section}>
//       <div className={styles.card}>

//         {/* Dark overlay on top of the photo */}
//         <div className={styles.overlay} />

//         {/* Text content */}
//         <div className={styles.content}>
//           <span className={styles.eyebrow}>About CSE</span>
//           <p className={styles.mainText}>
//             The CSE is one of Algeria&apos;s largest scientific clubs. Active since 2008,
//             it aims to provide innovative content through hackathons, workshops, training,
//             and social media, fostering a dynamic and engaging learning environment for all
//             passionate about technology and innovation.
//           </p>
//         </div>

//         {/* Orange decorative parallelogram */}
//         <div className={styles.parallelogram} aria-hidden="true" />

//       </div>
//     </section>
//   );
// }

'use client';

import { useState, useEffect } from 'react';
import styles from './About.module.css';

const IMAGES = [
  '/Frame13.png',
  '/Frame14.png',
  '/Frame15.png',
  '/Frame16.png',
];

const INTERVAL_MS = 2000;   // ← change duration here

export default function About() {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % IMAGES.length);
    }, INTERVAL_MS);
    return () => clearInterval(timer);   // cleanup on unmount
  }, []);

  return (
    <section className={styles.section}>
      <div className={styles.card}>

        {/* Crossfading background layers — one per image */}
        {IMAGES.map((src, i) => (
          <div
            key={src}
            className={styles.bgSlide}
            style={{
              backgroundImage: `url(${src})`,
              opacity: i === currentIndex ? 1 : 0,
            }}
          />
        ))}

        {/* Dark overlay */}
        <div className={styles.overlay} />

        {/* Text content */}
        <div className={styles.content}>
          <span className={styles.eyebrow}>About CSE</span>
          <p className={styles.mainText}>
            The CSE is one of Algeria&apos;s largest scientific clubs. Active since 2008,
            it aims to provide innovative content through hackathons, workshops, training,
            and social media, fostering a dynamic and engaging learning environment for all
            passionate about technology and innovation.
          </p>
        </div>

        {/* Orange decorative parallelogram */}
        <div className={styles.parallelogram} aria-hidden="true" />

      </div>
    </section>
  );
}