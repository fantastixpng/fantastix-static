import React, { useRef, useEffect } from 'react';
import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';
import Draggable from 'gsap/Draggable';
import { throttle } from "lodash";

gsap.registerPlugin(ScrollTrigger, Draggable);

const Timeline = () => {
  const navRef = useRef(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const sectionsRef = useRef([]);
  const navLinksRef = useRef([]);
  const markerRef = useRef(null);

  useEffect(() => {
    const scrollContainer = document.querySelector('[data-scroller]');
    const sections = gsap.utils.toArray('section') as HTMLDivElement[];
    const track = trackRef.current;
    const navLinks = gsap.utils.toArray('[data-link]') as HTMLDivElement[];
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const lastItemWidth = () => navLinks[navLinks.length - 1].offsetWidth;
    const getUseableHeight = () => document.documentElement.offsetHeight - window.innerHeight;
    const getDraggableWidth = () => {
      if (!track) return 1;
      return ((track.offsetWidth * 0.5) - lastItemWidth());
    };

    const updatePosition = () => {
      if (!track) return;
      const left = track.getBoundingClientRect().left * -1;
      const width = getDraggableWidth();
      const useableHeight = getUseableHeight();
      const y = gsap.utils.mapRange(0, width, 0, useableHeight, left);
      st.scroll(y);
    };

    const tl = gsap.timeline().to(track, {
      x: () => getDraggableWidth() * -1,
      ease: 'none'
    });

    const st = ScrollTrigger.create({
      animation: tl,
      scrub: 0,
    });

    const draggableInstance = Draggable.create(track, {
      type: 'x',
      inertia: true,
      bounds: {
        minX: 0,
        maxX: getDraggableWidth() * -1
      },
      edgeResistance: 1,
      onDragStart: () => st.disable(),
      onDragEnd: () => st.enable(),
      onDrag: updatePosition,
      onThrowUpdate: updatePosition
    });

    const initSectionAnimation = () => {
      if (prefersReducedMotion.matches) return;

      sections.forEach((section, index) => {
        const heading = section.querySelector('h2');
        const image = section.querySelector('.section__image');

        gsap.set(heading, { opacity: 0, y: 50 });
        gsap.set(image, { opacity: 0, rotateY: 15 });

        const sectionTl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: () => 'top center',
            end: () => `+=${window.innerHeight}`,
            toggleActions: 'play reverse play reverse',
          }
        });

        sectionTl.to(image, {
          opacity: 1,
          rotateY: -5,
          duration: 6,
          ease: 'elastic'
        }).to(heading, {
          opacity: 1,
          y: 0,
          duration: 2
        }, 0.5);

        const sectionTl2 = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top 20px',
            end: () => `bottom top`,
            toggleActions: 'play none play reverse',
            onToggle: ({ isActive }) => {
              const sectionLink = navLinks[index];
              if (isActive) {
                sectionLink.classList.add('is-active');
              } else {
                sectionLink.classList.remove('is-active');
              }
            }
          }
        });
      });
    };

    initSectionAnimation();

    const handleKeyUp = (e: any) => {
      const id = e.target.getAttribute('href');
      if (!id || e.key !== 'Tab') return;
      const section = document.querySelector(id);
      const y = section.getBoundingClientRect().top + window.scrollY;
      st.scroll(y);
    };

    if (!track) return;
    track.addEventListener('keyup', handleKeyUp);

    return () => {
      track.removeEventListener('keyup', handleKeyUp);
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
      draggableInstance[0].kill();
    };
  }, []);

  const navLinksData = [
    { href: "#section_1", year: "1993" },
    { href: "#section_2", year: "1995" },
    { href: "#section_3", year: "1997" },
    { href: "#section_4", year: "2000" },
    { href: "#section_5", year: "2001" },
    { href: "#section_6", year: "2003" },
    { href: "#section_7", year: "2007" },
    { href: "#section_8", year: "2011" },
    { href: "#section_9", year: "2016" },
  ];

  const sectionsData = [
    { id: "section_1", year: "1993", title: "Pablo Honey", img: "https://assets.codepen.io/85648/radiohead_pablo-honey.jpg", i: 0 },
    { id: "section_2", year: "1995", title: "The Bends", img: "https://assets.codepen.io/85648/radiohead_the-bends.webp", i: 1 },
    { id: "section_3", year: "1997", title: "OK Computer", img: "https://assets.codepen.io/85648/radiohead_ok-computer.webp", i: 2 },
    { id: "section_4", year: "2000", title: "Kid A", img: "https://assets.codepen.io/85648/radiohead_kid-a.webp", i: 3 },
    { id: "section_5", year: "2001", title: "Amnesiac", img: "https://assets.codepen.io/85648/radiohead_amnesiac.webp", i: 4 },
    { id: "section_6", year: "2003", title: "Hail to the Thief", img: "https://assets.codepen.io/85648/radiohead_hail-to-the-thief.webp", i: 5 },
    { id: "section_7", year: "2007", title: "In Rainbows", img: "https://assets.codepen.io/85648/radiohead_in-rainbows.webp", i: 7 },
    { id: "section_8", year: "2011", title: "The King of Limbs", img: "https://assets.codepen.io/85648/radiohead_king-of-linbs.webp", i: 8 },
    { id: "section_9", year: "2016", title: "A Moon Shaped Pool", img: "https://assets.codepen.io/85648/radiohead_a-moon-shaped-pool.webp", i: 9 },
  ];

  return (
    <>
      <nav ref={navRef}>
        <div className="marker" ref={markerRef}></div>
        <div className="nav__track" data-draggable ref={trackRef}>
          <ul className="nav__list">
            {navLinksData.map((link, index) => (
              <li key={index}>
                <a href={link.href} className="nav__link" data-link>
                  <span>{link.year}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <main>
        {sectionsData.map((section) => (
          <section key={section.id} id={section.id} style={{ '--i': section.i }}>
            <div className="container">
              <h2 className="section__heading">
                <span>{section.year}</span>
                <span>{section.title}</span>
              </h2>
              <div className="section__image">
                <img src={section.img} width="1200" height="1200" alt={`${section.title} album cover`} />
              </div>
            </div>
          </section>
        ))}
      </main>
    </>
  );
};

export default Timeline;