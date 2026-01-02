import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

// Custom Hook to detect when an element is in the viewport
const useInView = (ref, options) => {
    const [isInView, setIsInView] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                setIsInView(true);
                observer.unobserve(entry.target);
            }
        }, options);

        const currentRef = ref.current;
        if (currentRef) {
            observer.observe(currentRef);
        }

        return () => {
            if (currentRef) {
                observer.unobserve(currentRef);
            }
        };
    }, [ref, options]);

    return isInView;
};

// A more visual component for feature list items
const FeatureListItem = ({ icon, title, children }) => (
    <div className="flex items-start space-x-4">
        <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-green-100 to-blue-200 flex items-center justify-center">
            {icon}
        </div>
        <div>
            <h4 className="text-xl font-semibold text-gray-800">{title}</h4>
            <p className="text-gray-600">{children}</p>
        </div>
    </div>
);

// Component for technology badges
const TechBadge = ({ icon, name }) => (
    <div className="flex items-center space-x-3 bg-gray-100 rounded-full py-2 px-4">
        {icon}
        <span className="font-semibold text-gray-700">{name}</span>
    </div>
);

// New Animated component to wrap elements
const AnimatedItem = ({ children, inView, delay = 0 }) => (
    <div 
        className={`transition-all duration-500 ease-out transform ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'}`}
        style={{ transitionDelay: `${delay}ms` }}
    >
        {children}
    </div>
);


function AboutPage() {
    // Refs for each section to trigger animations
    const whyRef = useRef();
    const featuresRef = useRef();
    const techRef = useRef();
    const devRef = useRef();

    // Intersection observer hooks for each section
    const whyInView = useInView(whyRef, { threshold: 0.2, triggerOnce: true });
    const featuresInView = useInView(featuresRef, { threshold: 0.2, triggerOnce: true });
    const techInView = useInView(techRef, { threshold: 0.2, triggerOnce: true });
    const devInView = useInView(devRef, { threshold: 0.2, triggerOnce: true });

    return (
        <div className="bg-gray-50 animate-fade-in">
            <div className="max-w-7xl mx-auto p-4 sm:p-8 md:p-12">
                <header className="text-center py-16">
                    <h1 className="text-5xl md:text-6xl font-extrabold logo-gradient-text mb-4">
                        About FitTrack
                    </h1>
                    <p className="text-xl text-gray-600">
                        The Story Behind Your Smart Fitness Coach
                    </p>
                </header>

                <article className="bg-white p-8 sm:p-12 rounded-2xl shadow-xl">
                    
                    {/* --- "Why We Built It" Section with Staggered Animation --- */}
                    <section ref={whyRef} className="mb-16">
                        <AnimatedItem inView={whyInView}>
                            <h2 className="text-3xl font-bold text-gray-800 mb-6 pb-2 border-b-2 border-pink-200 inline-block">Why We Built FitTrack</h2>
                        </AnimatedItem>
                        <div className="text-lg text-gray-700 leading-relaxed space-y-4">
                            <AnimatedItem inView={whyInView} delay={200}>
                                <p>In a world full of fitness apps, we noticed a common problem: tracking is often tedious, generic, and uninspiring. Counting every calorie and logging every workout can feel more like a chore than a journey. We wanted to change that.</p>
                            </AnimatedItem>
                            <AnimatedItem inView={whyInView} delay={300}>
                                <p><strong>FitTrack</strong> was born from a simple idea: what if your fitness tracker was actually smart? What if it could understand you, learn from your habits, and provide genuinely helpful, personalized advice? We envisioned a tool that acts less like a simple logbook and more like a personal AI coach, always there to guide and motivate you.</p>
                            </AnimatedItem>
                        </div>
                    </section>

                    {/* --- "Features" Section with Staggered Animation --- */}
                    <section ref={featuresRef} className="mb-16">
                        <AnimatedItem inView={featuresInView}>
                             <h2 className="text-3xl font-bold text-gray-800 mb-6 pb-2 border-b-2 border-pink-200 inline-block">What Makes FitTrack Special?</h2>
                        </AnimatedItem>
                        <div className="space-y-8">
                            <AnimatedItem inView={featuresInView} delay={200}>
                                <FeatureListItem icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>} title="AI-Powered Calorie Estimation">
                                    Simply tell us what you ate (e.g., "2 idlis with chutney"), and our AI will estimate the calories for you. No more endless searching.
                                </FeatureListItem>
                            </AnimatedItem>
                            <AnimatedItem inView={featuresInView} delay={300}>
                                <FeatureListItem icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>} title="Smart Suggestions">
                                    Based on your progress and goals, our AI Coach provides recommendations for meals and offers insightful weekly analyses to keep you on track.
                                </FeatureListItem>
                            </AnimatedItem>
                             <AnimatedItem inView={featuresInView} delay={400}>
                                <FeatureListItem icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>} title="Interactive FitBot">
                                    Have a question? Ask our FitBot! It provides instant, personalized fitness and nutrition advice based on your profile and goals.
                                </FeatureListItem>
                            </AnimatedItem>
                        </div>
                    </section>

                    {/* --- "Tech Stack" Section with Staggered Animation --- */}
                    <section ref={techRef} className="mb-16">
                        <AnimatedItem inView={techInView}>
                            <h2 className="text-3xl font-bold text-gray-800 mb-6 pb-2 border-b-2 border-pink-200 inline-block">Behind the Scenes: Our Tech Stack</h2>
                        </AnimatedItem>
                         <AnimatedItem inView={techInView} delay={200}>
                            <p className="text-lg text-gray-700 leading-relaxed">FitTrack is built with modern, robust technologies to ensure a fast, reliable, and secure experience:</p>
                        </AnimatedItem>
                        <div className="flex flex-wrap gap-4 mt-4">
                            <AnimatedItem inView={techInView} delay={300}><TechBadge icon={<svg className="w-5 h-5 text-blue-500" role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>React</title><path d="M12.001 2.002c-5.522 0-10 4.477-10 10s4.478 10 10 10 10-4.477 10-10-4.478-10-10-10zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1.06-6.528l-3.954-2.28c-.183-.105-.26-0.334-.182-0.534s.296-0.327.496-0.25l4.31 2.484c.18.104.255.33.178.528l-1.84 3.184c-.078.14-.26.19-.42.12l-1.48-0.85zM12 6.002c-1.38 0-2.5 1.12-2.5 2.5s1.12 2.5 2.5 2.5 2.5-1.12 2.5-2.5-1.12-2.5-2.5-2.5zm4.004 8.65l-1.84-3.184c-.077-.132.02-.303.177-.303l4.31 0.01c.2 0 .275.228.18.39l-2.28 3.954c-.092.162-.3.162-.39 0l-0.157-.267z"/></svg>} name="React" /></AnimatedItem>
                            <AnimatedItem inView={techInView} delay={350}><TechBadge icon={<svg className="w-5 h-5 text-green-500" role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>Node.js</title><path d="M11.72 17.92c-2.32 0-4.2-1.76-4.2-3.92V9.88h2.32v4.28c0 1.2.96 2.08 2.04 2.08s1.88-1 1.88-2v-4.36h2.32v4.08c0 2.16-1.88 3.92-4.36 3.92zM24 12.16c0-6.72-5.44-12.16-12.16-12.16S-.16 5.44-.16 12.16s5.44 12.16 12.16 12.16S24 18.88 24 12.16zM1.84 12.16c0-5.68 4.6-10.24 10.16-10.24s10.16 4.56 10.16 10.24-4.6 10.24-10.16 10.24-10.16-4.64-10.16-10.24z"/></svg>} name="Node.js" /></AnimatedItem>
                            <AnimatedItem inView={techInView} delay={400}><TechBadge icon={<svg className="w-5 h-5 text-green-700" role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>MongoDB</title><path d="M17.152 24c-2.73.01-5.11-1.22-6.55-3.23l-3.41 3.23H.95l6.56-6.19c-.39-.36-.76-.74-1.1-1.15C3.2 16.48 1.6 12.74 1.6 8.71 1.6 3.9 5.82 0 11.05 0c5.15 0 9.45 3.82 9.45 8.52 0 4.14-2.5 7.63-5.9 8.87.81.82 1.54 1.72 2.17 2.68l3.19 4.31h-6.31l-3.4-4.6c.92.56 2.05.82 3.45.82zM11.1 1.8C6.89 1.8 3.5 4.93 3.5 8.79c0 3.24 2.14 6.04 5.04 7.03 2.17.6 4.34-.23 5.86-1.81 1.6-1.66 2.35-3.9 2.35-6.22 0-3.9-3.43-7-7.65-7z"/></svg>} name="MongoDB" /></AnimatedItem>
                            <AnimatedItem inView={techInView} delay={450}><TechBadge icon={<svg className="w-5 h-5 text-purple-600" role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>Gemini</title><path d="m14.28.26-1.28 2.2-8.5 14.8H.2L8.7 2.76 7.42.56 6.14 2.76 1.92 10h4.22L7.42 8.1l2.56-4.44 1.28-2.2zm-2.56 4.4L7.5 12.9l-1.28 2.2H1.9l4.22-7.3-1.28-2.2zM15.42 4.7l-4.22 7.3 1.28 2.2 4.22-7.3-1.28-2.2zm1.28 2.2 4.22 7.3h-4.3l-1.28-2.2 1.36-2.34zM9.82 17.24l1.28 2.2 1.28-2.2-1.28-2.2-1.28 2.2z"/></svg>} name="Gemini AI" /></AnimatedItem>
                            <AnimatedItem inView={techInView} delay={500}><TechBadge icon={<svg className="w-5 h-5 text-sky-500" role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>Tailwind CSS</title><path d="M12.001 4.8c-3 0-5.2 1-6.2 3.2-1 2.2-1 4.7-1 8 .3 1.5.8 2.2 2.2 2.2 1.1 0 2.3-1.1 3.3-2.1.9-1 1.2-2.5 2.7-2.5 1.5 0 1.8 1.5 2.7 2.5 1 1 2.2 2.1 3.3 2.1 1.4 0 1.9-.7 2.2-2.2 0-3.3 0-5.8-1-8-1-2.2-3.2-3.2-6.2-3.2zm-3.6 7.5c-1 0-1.8-1.2-1.8-2.7s.8-2.7 1.8-2.7 1.8 1.2 1.8 2.7-.8 2.7-1.8 2.7zm7.2 0c-1 0-1.8-1.2-1.8-2.7s.8-2.7 1.8-2.7 1.8 1.2 1.8 2.7-.8 2.7-1.8 2.7z"/></svg>} name="Tailwind CSS" /></AnimatedItem>
                        </div>
                    </section>
                    
                    <section ref={devRef} className="mb-16">
                        <AnimatedItem inView={devInView}>
                           <h2 className="text-3xl font-bold text-gray-800 mb-6 pb-2 border-b-2 border-pink-200 inline-block">Meet the Developer</h2>
                        </AnimatedItem>
                        <AnimatedItem inView={devInView} delay={200}>
                            <p className="text-lg text-gray-700 leading-relaxed">FitTrack was designed and developed by <strong>Sanjeev Vijesh</strong>, a passionate software developer with a keen interest in the intersection of technology and personal wellness. This project is a testament to the idea that technology can be a powerful force for positive change in our daily lives.</p>
                        </AnimatedItem>
                         <AnimatedItem inView={devInView} delay={300}>
                            <p className="text-lg text-gray-700 leading-relaxed">You can connect with Sanjeev on <a href="https://www.linkedin.com/in/sanjeev-vijesh-0566a428a" target="_blank" rel="noopener noreferrer" className="text-pink-500 font-semibold hover:underline">LinkedIn</a> or see more of his work on <a href="https://github.com/sanjeevijesh" target="_blank" rel="noopener noreferrer" className="text-pink-500 font-semibold hover:underline">GitHub</a>.</p>
                        </AnimatedItem>
                    </section>
                    
                    <div className="text-center mt-16 border-t pt-10">
                        <Link to="/dashboard" className="bg-gradient-to-r from-green-500 to-blue-600 text-white font-bold py-3 px-8 rounded-full text-lg hover:opacity-90 transition-transform transform hover:scale-105 shadow-lg">
                            Back to Dashboard
                        </Link>
                    </div>
                </article>
            </div>
        </div>
    );
}

export default AboutPage;