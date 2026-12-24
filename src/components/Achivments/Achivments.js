import styles from './Achivments.module.scss';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faGraduationCap, faLaptop, faShareNodes, faScrewdriverWrench, faBriefcase, faCalendarDays } from '@fortawesome/free-solid-svg-icons';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import useMotionVisibility from '../../hooks/useMotionVisibility';
import useOpticalMetricAlignment from '../../hooks/useOpticalMetricAlignment';
import useScrollReveal from '../../hooks/useScrollReveal';
import { technologyIcons } from '../Splash/technologyIcons';
const metrics = [
  { value: 2, labelKey: 'studies', icon: faGraduationCap },
  { value: 6, labelKey: 'projects', icon: faShareNodes },
  { value: 11, labelKey: 'courses', icon: faLaptop },
  { value: technologyIcons.length, labelKey: 'technologies', icon: faScrewdriverWrench },
  { value: 11, labelKey: 'internship', icon: faBriefcase },
  { value: 2, suffix: '+', labelKey: 'experience', icon: faCalendarDays },
];
const countDuration = 2200;
const finalCounts = metrics.map(({ value }) => value);

const Achivments = ({ active = true }) => {
  const { t } = useTranslation();
  const sectionRef = useRef(null);
  const cardRefs = useRef([]);
  const countStarts = useRef(metrics.map(() => null));
  const internshipMetricRef = useRef(null);
  const revealStates = useScrollReveal(cardRefs, metrics.length);
  const revealed = revealStates.some(state => state.visible);
  const [inView, setInView] = useState(false);
  const [counts, setCounts] = useState(() => {
    const reduceMotion = typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    return metrics.map(({ value }) => reduceMotion ? value : 0);
  });
  useOpticalMetricAlignment(internshipMetricRef, counts[4], t('achivements.internship.statLabel'));
  const displayed = useRef(counts);
  useMotionVisibility(sectionRef, setInView);

  useEffect(() => {
    if (!revealed) return undefined;
    const now = performance.now();
    revealStates.forEach((state, index) => {
      if (state.visible && countStarts.current[index] === null) countStarts.current[index] = now + state.delay;
    });
    const preference = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    // Keep the original timestamps so a returning visitor sees the same values.
    if (!active || !inView) return undefined;
    if (revealStates.every((state, i) => !state.visible || displayed.current[i] === finalCounts[i])) return undefined;
    let frame = null;
    let completed = false;
    const finish = () => {
      completed = true;
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      displayed.current = finalCounts;
      setCounts(finalCounts);
    };
    const onPreferenceChange = () => { if (preference.matches) finish(); };
    preference?.addEventListener('change', onPreferenceChange);
    if (preference?.matches) {
      finish();
    } else {
      const update = now => {
        let pending = false;
        let next;
        metrics.forEach(({ value }, index) => {
          const start = countStarts.current[index];
          if (start === null || displayed.current[index] === value) return;
          const progress = Math.min(1, Math.max(0, (now - start) / countDuration));
          if (progress < 1) pending = true;
          const count = Math.floor(value * progress);
          if (count === displayed.current[index]) return;
          if (!next) next = displayed.current.slice();
          next[index] = count;
        });
        if (next) {
          displayed.current = next;
          setCounts(next);
        }
        if (pending && !completed) frame = requestAnimationFrame(update);
        else frame = null;
      };
      frame = requestAnimationFrame(update);
    }
    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      preference?.removeEventListener('change', onPreferenceChange);
    };
  }, [active, inView, revealed, revealStates]);

  return <section id="achievements" className={styles.achivments} ref={sectionRef} data-revealed={revealed} aria-label={t('achivements.label')}>
    <div className={styles.container}>
      {metrics.map(({ labelKey, icon, value, suffix = '' }, index) => <div className={styles.achievementSlot} key={labelKey}
        ref={element => { cardRefs.current[index] = element; }} data-revealed={revealStates[index].visible}
        style={{ '--reveal-delay': `${revealStates[index].delay}ms` }}>
        <article className={styles.achivment}>
          <div className={styles.achivmentHeader}>
            <span className={styles.iconWrap}><FontAwesomeIcon icon={icon} aria-hidden="true" /></span>
            <h3>{t(`achivements.${labelKey}.title`)}</h3>
          </div>
          <p>{t(`achivements.${labelKey}.description`)}</p>
          <div className={styles.metric} role="img" data-metric={labelKey}
            ref={labelKey === 'internship' ? internshipMetricRef : undefined}
            aria-label={`${value}${suffix} ${t(`achivements.${labelKey}.statLabel`)}`}>
            <span className={styles.metricNumber} aria-hidden="true">{counts[index]}{suffix}</span>
            <span className={styles.metricLabel} aria-hidden="true">{t(`achivements.${labelKey}.statLabel`)}</span>
          </div>
          <span className={styles.lightTrace} aria-hidden="true" />
          <span className={styles.borderOrbit} aria-hidden="true" />
          <span className={styles.hoverFlash} aria-hidden="true" />
        </article></div>)}
    </div>
  </section>;
};
export default Achivments;
