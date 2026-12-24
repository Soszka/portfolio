import {
  technologyIcons, technologyOrbitCenter, technologyOrbitLanes, technologyOrbitScale, technologyOrbitTilt, TechnologyGlyph,
} from './technologyIcons';
import styles from './Splash.module.scss';
import cursorStyles from './MagneticCursor.module.scss';
import Achivments from '../Achivments/Achivments';
import splashPhoto from '../../assets/HomePhotos/heroPortraitExact.webp';
import Navigation from '../Navigation/Navigation';
import Button from '@mui/material/Button';
import { useTranslation } from 'react-i18next';
import { useLayoutEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import usePortalNavigation from '../Skills/usePortalNavigation';
import { warmSkills } from '../Skills/preloadSkills';
import HologramPortrait from '../Experience/HologramPortrait';
import { motionAudit } from '../../motion/audit';
import { createFrameGate } from '../../motion/frameBudget';

const { x: centerX, y: centerY } = technologyOrbitCenter;
const { cos: orbitCos, sin: orbitSin } = technologyOrbitTilt;

const Splash = ({ active = true, orbitHandoff }) => {
  const { state } = useLocation();
  const handoff = useRef(null);
  handoff.current = orbitHandoff || state;
  const { t } = useTranslation();
  const enterPortal = usePortalNavigation();
  const imageStageRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0, active: false });

  useLayoutEffect(() => {
    const stage = imageStageRef.current;
    if (!stage) return undefined;
    if (!active) {
      stage.dataset.motionPaused = 'true';
      stage.parentElement.dataset.motionPaused = 'true';
      stage.dataset.pointerActive = 'false';
      pointerRef.current.active = false;
      return undefined;
    }

    const iconNodes = Array.from(
      stage.querySelectorAll('[data-magnetic-icon]')
    );
    const cursor = stage.querySelector('[data-field-cursor]');
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const audit = motionAudit('icons');
    const gate = createFrameGate();
    let reducedMotion = motionPreference.matches;
    const modestDevice = (navigator.hardwareConcurrency || 8) <= 4 ||
      (navigator.deviceMemory || 8) <= 4;
    let particles = [];
    const breathing = new Array(technologyOrbitLanes.length);
    let stageWidth = 0;
    let stageHeight = 0;
    let frameId = null;
    let lastRenderedTime = 0;
    const inherited = handoff.current;
    let motionTime = (inherited?.orbitClock || 0) / .14 + (inherited?.orbitTime === undefined ? 0 :
      Math.max(0, performance.now() - inherited.orbitTime) / 1000);
    let compactMotion = window.innerWidth <= 768;
    let navigationOpen = false;
    let stageVisible = true;
    let visibilityObserver;
    let navigationObserver;
    let resizeObserver;
    const navigation = document.querySelector('nav[data-menu-open]');
    const refreshStageVisibility = () => {
      const stageRect = stage.getBoundingClientRect();
      stageVisible =
        stageRect.bottom > -100 && stageRect.top < window.innerHeight + 100;
    };

    const syncNavigationState = () => {
      navigationOpen = Boolean(
        window.innerWidth <= 1200 && navigation?.dataset.menuOpen === 'true'
      );
      if (!navigationOpen) refreshStageVisibility();
      lastRenderedTime = 0;
      syncAnimation();
    };

    const setStageSize = () => {
      const nextWidth = stage.clientWidth;
      const nextHeight = stage.clientHeight;
      if (!nextWidth || !nextHeight) return;
      compactMotion = window.innerWidth <= 768;
      if (stageWidth === nextWidth && stageHeight === nextHeight) return;
      // Scale with the field, including large monitors; keep the laptop proportions.
      const scale = technologyOrbitScale(nextWidth, nextHeight);

      if (!particles.length) {
        particles = technologyIcons.map((icon, index) => {
          const { lane, orbitAngle: phase } = icon;
          const { x: orbitX, y: orbitY, depth } = technologyOrbitLanes[lane];
          const radius = (icon.size * scale * depth) / 2;

          return {
            phase,
            offsetX: 0,
            offsetY: 0,
            velocityX: 0,
            velocityY: 0,
            nextBounce: 0,
            orbitX,
            orbitY,
            lane,
            depth,
            radius,
            upright: icon.upright,
            seed: index * 1.731 + 0.4,
          };
        });
      } else if (stageWidth && stageHeight) {
        particles.forEach((particle, index) => {
          particle.offsetX *= nextWidth / stageWidth;
          particle.offsetY *= nextHeight / stageHeight;
          particle.velocityX *= nextWidth / stageWidth;
          particle.velocityY *= nextHeight / stageHeight;
          particle.radius = (technologyIcons[index].size * scale * particle.depth) / 2;
        });
      }

      stageWidth = nextWidth;
      stageHeight = nextHeight;

      iconNodes.forEach((node, index) => {
        const diameter = particles[index].radius * 2;
        node.style.width = `${diameter}px`;
        node.style.height = `${diameter}px`;
        node.style.opacity = particles[index].depth < 0.9 ? '0.86' : '1';
      });

    };

    const animateField = (time) => {
      frameId = null;
      if (navigationOpen || !stageVisible || document.hidden) return;

      // Follow the display on desktop. A hard 60 Hz gate discards whole frames
      // at 75/120/144 Hz and produces an uneven cadence even with spare CPU time.
      if (!gate.due(time, compactMotion || modestDevice ? 30 : 0)) {
        frameId = window.requestAnimationFrame(animateField);
        return;
      }

      const sample = audit?.start(time);
      // Coalesce high-frequency mouse events into one layout read per rendered frame.
      const pointer = pointerRef.current;
      if (pointer.dirty) {
        const rect = stage.getBoundingClientRect();
        pointer.x = (pointer.clientX - rect.left) * stageWidth / (rect.width || stageWidth);
        pointer.y = (pointer.clientY - rect.top) * stageHeight / (rect.height || stageHeight);
        if (cursor) cursor.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0)`;
        pointer.dirty = false;
      }
      const deltaTime = lastRenderedTime
        ? Math.min((time - lastRenderedTime) / 1000, 0.05)
        : 0;
      lastRenderedTime = time;
      if (!reducedMotion) motionTime += deltaTime;

      const steps = Math.max(1, Math.ceil(deltaTime / .012));
      const dt = deltaTime / steps;
      for (let lane = 0; lane < breathing.length; lane++) {
        breathing[lane] = 1 + Math.sin(motionTime * .65 + lane) * .008;
      }
      const pointerRange = Math.min(stageWidth, stageHeight) * .12;

      particles.forEach((particle, index) => {
        // Evenly spaced slots per lane share one clock: they cannot bunch up
        // or overtake each other. Cursor offsets never alter the orbital phase.
        const angle = particle.phase + motionTime * .14;
        const { orbitX, orbitY } = particle;
        const breathe = breathing[particle.lane];
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        const baseX = stageWidth * (centerX + (cos * orbitX * orbitCos - sin * orbitY * orbitSin) * breathe);
        const baseY = stageHeight * (centerY + (cos * orbitX * orbitSin + sin * orbitY * orbitCos) * breathe);
        if (reducedMotion) {
          particle.offsetX = particle.offsetY = 0;
          particle.velocityX = particle.velocityY = 0;
        } else {
          // Kick the actual icon, then let a damped spring return it to its moving slot.
          // Cooldown prevents repeated impulses from accumulating on every frame.
          if (pointer.active && motionTime >= particle.nextBounce) {
            const dx = baseX + particle.offsetX - pointer.x;
            const dy = baseY + particle.offsetY - pointer.y;
            const reach = particle.radius + pointerRange;
            if (dx * dx + dy * dy < reach * reach) {
              const distance = Math.hypot(dx, dy);
              const nx = distance > .01 ? dx / distance : Math.cos(particle.seed);
              const ny = distance > .01 ? dy / distance : Math.sin(particle.seed);
              const kick = particle.radius * (14 + 14 * (1 - distance / reach));
              const outwardSpeed = particle.velocityX * nx + particle.velocityY * ny;
              const impulse = Math.max(0, kick - outwardSpeed);
              particle.velocityX += nx * impulse;
              particle.velocityY += ny * impulse;
              particle.nextBounce = motionTime + .28;
            }
          }
          // Small integration steps keep the bounce consistent on 30 and 60 Hz devices.
          // Most icons are on their orbit with a resting spring. Only integrate
          // icons that have actually been displaced by the pointer or an edge.
          for (let step = 0; step < steps &&
            (particle.offsetX || particle.offsetY || particle.velocityX || particle.velocityY); step++) {
            particle.velocityX += (-14 * particle.offsetX - 4.8 * particle.velocityX) * dt;
            particle.velocityY += (-14 * particle.offsetY - 4.8 * particle.velocityY) * dt;
            particle.offsetX += particle.velocityX * dt;
            particle.offsetY += particle.velocityY * dt;
          }
          // Keep energetic interactions inside the visible field.
          const x = baseX + particle.offsetX;
          const y = baseY + particle.offsetY;
          if (x < particle.radius || x > stageWidth - particle.radius) {
            particle.offsetX = Math.max(particle.radius, Math.min(stageWidth - particle.radius, x)) - baseX;
            particle.velocityX *= -.55;
          }
          if (y < particle.radius || y > stageHeight - particle.radius) {
            particle.offsetY = Math.max(particle.radius, Math.min(stageHeight - particle.radius, y)) - baseY;
            particle.velocityY *= -.55;
          }
        }
        const x = baseX + particle.offsetX;
        const y = baseY + particle.offsetY;
        const rotation = particle.upright ? 0 : (index % 3 - 1) * 5 + Math.sin(motionTime * .6 + particle.seed) * 3
          + Math.max(-18, Math.min(18, particle.velocityX / particle.radius));
        const node = iconNodes[index];
        node.style.transform = `translate3d(${x - particle.radius}px, ${y - particle.radius}px, 0) rotate(${rotation}deg)`;
      });

      audit?.end(sample, { icons: particles.length });
      if (!reducedMotion) {
        frameId = window.requestAnimationFrame(animateField);
      }
    };

    function syncAnimation() {
      if (document.hidden || navigationOpen || !stageVisible) {
        pointerRef.current.active = false;
        stage.dataset.pointerActive = 'false';
      }
      const running = stageVisible && !navigationOpen && !document.hidden;
      stage.dataset.motionPaused = String(!running || reducedMotion);
      stage.parentElement.dataset.motionPaused = stage.dataset.motionPaused;
      if (frameId !== null) window.cancelAnimationFrame(frameId);
      frameId = null;
      lastRenderedTime = 0;
      gate.reset();
      // Reduced motion draws one static frame, then leaves the animation loop stopped.
      if (running) frameId = window.requestAnimationFrame(animateField);
    }

    const handleMotionPreference = () => {
      reducedMotion = motionPreference.matches;
      syncAnimation();
    };

    const handleNavigationToggle = (event) => {
      navigationOpen = Boolean(
        window.innerWidth <= 1200 && event.detail?.open
      );
      if (!navigationOpen) refreshStageVisibility();
      lastRenderedTime = 0;
      syncAnimation();
    };

    syncNavigationState();
    setStageSize();
    window.addEventListener(
      'portfolio:navigation-toggle',
      handleNavigationToggle
    );
    window.addEventListener('resize', setStageSize);
    document.addEventListener('visibilitychange', syncAnimation);
    motionPreference.addEventListener('change', handleMotionPreference);

    resizeObserver = new ResizeObserver(() => {
      setStageSize();
      syncAnimation();
    });
    resizeObserver.observe(stage);

    if (navigation && 'MutationObserver' in window) {
      navigationObserver = new MutationObserver(syncNavigationState);
      navigationObserver.observe(navigation, {
        attributes: true,
        attributeFilter: ['data-menu-open'],
      });
    }

    if ('IntersectionObserver' in window) {
      visibilityObserver = new IntersectionObserver(
        ([entry]) => {
          stageVisible = entry.isIntersecting;
          lastRenderedTime = 0;
          syncAnimation();
        },
        { rootMargin: '0px' }
      );
      visibilityObserver.observe(stage);
    }

    // Paint the inherited orbital phase before the browser presents the new route.
    if (frameId !== null) window.cancelAnimationFrame(frameId);
    animateField(performance.now());
    syncAnimation();

    return () => {
      window.cancelAnimationFrame(frameId);
      visibilityObserver?.disconnect();
      navigationObserver?.disconnect();
      resizeObserver?.disconnect();
      document.removeEventListener('visibilitychange', syncAnimation);
      motionPreference.removeEventListener('change', handleMotionPreference);
      window.removeEventListener(
        'portfolio:navigation-toggle',
        handleNavigationToggle
      );
      window.removeEventListener('resize', setStageSize);
    };
  }, [active]);

  const handlePointerMove = (event) => {
    const stage = imageStageRef.current;
    if (!stage) return;

    if (event.pointerType && event.pointerType !== 'mouse') return;
    const pointer = pointerRef.current;
    pointer.clientX = event.clientX;
    pointer.clientY = event.clientY;
    pointer.active = true;
    if (stage.dataset.pointerActive !== 'true') stage.dataset.pointerActive = 'true';
    pointer.dirty = true;
  };

  const resetPointerPosition = () => {
    const stage = imageStageRef.current;
    if (!stage) return;

    pointerRef.current.active = false;
    stage.dataset.pointerActive = 'false';
  };

  return (
    <div className={styles.splash}>
      <section className={styles.hero} data-portal-return={state?.portalReturn || undefined} aria-label={t('splash.socha')}>
        <Navigation />
        <div className={styles.content}>
          <div
            ref={imageStageRef}
            className={styles.imageStage + ' ' + cursorStyles.field}
            style={{ '--cutout': `url("${splashPhoto}")` }}
            data-chaos-field
            onPointerMove={handlePointerMove}
            onPointerLeave={resetPointerPosition}
          >
            <span className={cursorStyles.cursor} data-field-cursor aria-hidden="true"><i /><i /></span>
            <span className={styles.photoGlow} aria-hidden="true" />
            <span className={styles.magneticMist} aria-hidden="true" />

            <div className={styles.iconField}>
              {technologyIcons.map((icon, index) => (
                <span
                  key={icon.name}
                  className={styles.techIcon}
                  data-magnetic-icon
                  data-technology={icon.name}
                  data-flat-glyph={icon.upright || undefined}
                  title={icon.name}
                  style={{
                    '--tech-color': icon.color,
                    '--icon-tilt': `${index % 2 ? -10 : 10}deg`,
                  }}
                >
                  <span className={styles.techIconCore}>
                    <TechnologyGlyph icon={icon} />
                  </span>
                </span>
              ))}
            </div>

            <div className={styles.image}>
              <span className={styles.portraitHalo} aria-hidden="true" />
              <HologramPortrait
                className={styles.personPhoto}
                alt={t('splash.socha')}
                src={splashPhoto}
                active={active}
              />
            </div>

          </div>
          <div className={styles.description}>
            <h1 className={styles.name}>
              {t('splash.socha').split(' ')[0]} <span className={styles.surname}>Socha</span>
              <span className={styles.nameHalo} aria-hidden="true">{t('splash.socha').split(' ')[0]} <span className={styles.surname}>Socha</span></span>
              <span className={styles.nameShine} aria-hidden="true">{t('splash.socha').split(' ')[0]} <span className={styles.surname}>Socha</span></span>
            </h1>
            <p className={styles.role}>{t('splash.frontend.developer')}</p>
            <span className={styles.divider} aria-hidden="true" />
            <p className={styles.summary}>{t('splash.description')}</p>
            <div className={styles.contactRow}><Button component={Link} to="/skills" onPointerEnter={warmSkills} onFocus={warmSkills} onClick={enterPortal} className={styles.button}>
              {t('navigation.link.skills')}
            </Button></div>
          </div>
        </div>
      </section>
      <Achivments active={active} />
    </div>
  );
};

export default Splash;
