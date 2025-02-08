'use client'
import React, { useRef, useEffect, useState } from 'react';
import { ClipboardCheck, Star, BarChart3, Workflow, Users, ThumbsUp, ChevronLeft, ChevronRight } from 'lucide-react';

export default function Features() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [isScrolling, setIsScrolling] = useState(false);

  const features = [
    {
      icon: <ClipboardCheck className="w-8 h-8 text-blue-600" />,
      title: "Expert Guidance",
      description: "Receive professional insights to make informed real estate decisions confidently."
    },
    {
      icon: <Star className="w-8 h-8 text-blue-600" />,
      title: "Tailored Solutions",
      description: "Find your perfect home with our intelligent property matching algorithm."
    },
    {
      icon: <BarChart3 className="w-8 h-8 text-blue-600" />,
      title: "Market Intelligence",
      description: "Make informed decisions with real-time market data and AI-driven property insights."
    },
    {
      icon: <Workflow className="w-8 h-8 text-blue-600" />,
      title: "Seamless Process",
      description: "Enjoy a streamlined process from virtual viewing to digital contract signing."
    },
    {
      icon: <Users className="w-8 h-8 text-blue-600" />,
      title: "Client Focused",
      description: "We prioritize your satisfaction with personalized service every step of the way."
    },
    {
      icon: <ThumbsUp className="w-8 h-8 text-blue-600" />,
      title: "Trusted Partners",
      description: "Work with a reliable team committed to delivering exceptional results for you."
    }
  ];

  // Duplicate features for infinite scroll
  const duplicatedFeatures = [...features, ...features, ...features];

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

  // Set initial scroll position
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollLeft = scrollContainerRef.current.scrollWidth / 3;
    }
  }, []);

  return (
    <section className="py-24 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center space-y-4 mb-16">
          <div className="flex items-center justify-center gap-2">
            <div className="w-2 h-2 bg-blue-600"></div>
            <span className="font-medium">Features</span>
          </div>
          <h2 className="text-4xl font-semibold">
            Discover the <span className="text-blue-600">advantages</span> and<br />
            exclusive benefits
          </h2>
        </div>

        <div className="bg-gray-50 rounded-[48px] p-8 md:p-16 relative">
          {/* Mobile scroll buttons */}
          <button 
            onClick={() => scroll('left')}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-10 md:hidden bg-white/80 p-2 rounded-full shadow-lg"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          
          <button 
            onClick={() => scroll('right')}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-10 md:hidden bg-white/80 p-2 rounded-full shadow-lg"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* Desktop Grid */}
          <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-12">
            {features.map((feature, index) => (
              <div 
                key={feature.title} 
                className="space-y-4"
              >
                {feature.icon}
                <h3 className="text-2xl font-medium">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>

          {/* Mobile Scroll */}
          <div 
            ref={scrollContainerRef}
            className="flex md:hidden gap-8 overflow-x-auto scrollbar-hide snap-x snap-mandatory -mx-4 px-4"
          >
            {duplicatedFeatures.map((feature, index) => (
              <div 
                key={`${feature.title}-${index}`}
                className="min-w-[85vw] space-y-4 snap-start"
              >
                {feature.icon}
                <h3 className="text-2xl font-medium">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
} 