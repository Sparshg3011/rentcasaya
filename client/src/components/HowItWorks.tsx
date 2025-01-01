'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function HowItWorks() {
  const [activeStep, setActiveStep] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const sectionRef = React.useRef<HTMLElement>(null);

  const steps = [
    {
      title: "Find Your Ideal Property",
      description: "Browse listings with AI-powered insights on market trends, rental price predictions, and neighborhood analytics. Filter by location, amenities, and budget to make informed decisions.",
      image: "https://images.unsplash.com/photo-1507208773393-40d9fc670acf?q=80&w=3456&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
    },
    {
      title: "Explore Virtual 360° Tours",
      description: "Experience immersive virtual walkthroughs of properties with our high-definition 360° tours, allowing you to explore every corner of your potential home from anywhere.",
      image: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?q=80&w=3000&auto=format&fit=crop&q=80"
    },
    {
      title: "AI-Powered Smart Lease Generation",
      description: "Our advanced AI analyzes Canadian rental laws to generate a comprehensive, legally-compliant lease agreement tailored to your property and provincial regulations.",
      image: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&q=80"
    },
    {
      title: "Meet Your Landlord",
      description: "Schedule a convenient time to meet the property owner, ask questions, and discuss your tenancy details with a fair and compliant lease.",
      image: "https://images.unsplash.com/photo-1652751207424-6df95a30556f?q=80&w=3946&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
    }
  ];

  // Duplicate steps for infinite scroll
  const duplicatedSteps = [...steps, ...steps, ...steps];

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current && !isScrolling) {
      setIsScrolling(true);
      const container = scrollContainerRef.current;
      const scrollAmount = container.clientWidth;
      const newScrollLeft = container.scrollLeft + 
        (direction === 'left' ? -scrollAmount : scrollAmount);
      
      container.scrollTo({
        left: newScrollLeft,
        behavior: 'smooth'
      });

      // Reset scroll position when reaching the end or beginning
      setTimeout(() => {
        if (container.scrollLeft === 0) {
          container.scrollTo({
            left: container.scrollWidth / 3,
            behavior: 'auto'
          });
        } else if (container.scrollLeft >= (container.scrollWidth - container.clientWidth - 10)) {
          container.scrollTo({
            left: container.scrollWidth / 3,
            behavior: 'auto'
          });
        }
        setIsScrolling(false);
      }, 500);
    }
  };

  // Set initial scroll position for mobile
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollLeft = scrollContainerRef.current.scrollWidth / 3;
    }
  }, []);

  // Original intersection observer effect
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.2 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  // Auto-advance effect for desktop
  useEffect(() => {
    if (!isPaused && isInView) {
      const timer = setInterval(() => {
        setActiveStep((current) => (current + 1) % steps.length);
      }, 3000);

      return () => clearInterval(timer);
    }
  }, [isPaused, isInView, steps.length]);

  const handleStepClick = (index: number) => {
    setActiveStep(index);
    setIsPaused(true);
    setTimeout(() => setIsPaused(false), 5000);
  };

  return (
    <section ref={sectionRef} className="py-24 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center space-y-4 mb-16">
          <div className="flex items-center justify-center gap-2">
            <div className="w-2 h-2 bg-blue-600"></div>
            <span className="font-medium">How it works</span>
          </div>
          <h2 className="text-4xl font-semibold">
            Your journey to finding <span className="text-blue-600">the perfect home</span><br />
            in four simple steps
          </h2>
        </div>

        {/* Desktop Layout */}
        <div className="hidden lg:grid grid-cols-2 gap-12 items-center">
          <div className="space-y-12 relative">
            <div className="absolute left-2 top-0 w-px h-full bg-gray-200" />
            {steps.map((step, index) => (
              <div 
                key={index}
                className="relative pl-12 cursor-pointer group"
                onClick={() => handleStepClick(index)}
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
              >
                <div className={`absolute left-2 top-3 w-2 h-2 rounded-full transform -translate-x-1/2 
                  ${index === activeStep ? 'bg-blue-600' : 'bg-gray-300'}`} 
                />
                <div className={`transition-opacity duration-500
                  ${index === activeStep ? 'opacity-100' : 'opacity-50 hover:opacity-75'}`}
                >
                  <h3 className="text-2xl font-semibold mb-3">{step.title}</h3>
                  <p className="text-gray-600 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <div className="relative aspect-[16/9] rounded-3xl overflow-hidden">
            <Image
              src={steps[activeStep].image}
              alt="Property showcase"
              fill
              className="object-cover transition-all duration-500"
              sizes="(max-width: 1280px) 100vw, 50vw"
            />
          </div>
        </div>

        {/* Mobile Layout with Infinite Scroll */}
        <div className="lg:hidden relative">
          <button 
            onClick={() => scroll('left')}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-10 bg-white/80 p-2 rounded-full shadow-lg"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          
          <button 
            onClick={() => scroll('right')}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-10 bg-white/80 p-2 rounded-full shadow-lg"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          <div 
            ref={scrollContainerRef}
            className="flex gap-8 overflow-x-auto scrollbar-hide snap-x snap-mandatory -mx-6 px-6"
          >
            {duplicatedSteps.map((step, index) => (
              <div 
                key={index}
                className="min-w-[85vw] space-y-6 snap-start"
              >
                <div className="relative aspect-[16/9] rounded-3xl overflow-hidden">
                  <Image
                    src={step.image}
                    alt="Property showcase"
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 85vw"
                  />
                </div>
                <div className="space-y-4">
                  <h3 className="text-2xl font-semibold">{step.title}</h3>
                  <p className="text-gray-600 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
} 