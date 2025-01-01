import React from 'react';

export default function Hero() {
  return (
    <div className="relative bg-white px-4 sm:px-6 py-12 sm:py-24">
      <div className="max-w-7xl mx-auto text-center">
        <span className="inline-block px-4 py-2 bg-blue-50 text-blue-600 rounded-full text-sm font-medium mb-6 sm:mb-8">
          CasaYa
        </span>
        
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-semibold leading-tight mb-12 sm:mb-24">
          Generative 
          <span className="text-blue-600"> AI </span> 
          <br  /> meets Real State 
        </h1>

        <div className="relative w-full aspect-[16/9] rounded-3xl sm:rounded-[48px] overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80"
            alt="Modern home interior"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </div>
  );
}