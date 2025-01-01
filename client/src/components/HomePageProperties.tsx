import React from 'react';
import Properties from './Properties';

export default function HomePageProperties() {
  return (
    <section className="py-24">
      <div className="max-w-7xl mx-auto">
        <div className="text-center space-y-4 mb-16">
          <div className="flex items-center justify-center gap-2">
            <div className="w-2 h-2 bg-blue-600"></div>
            <span className="font-medium">Properties</span>
          </div>
          <h2 className="text-4xl font-semibold">
            Discover our <span className="text-blue-600">featured</span><br />
            properties
          </h2>
        </div>

        <div className="px-6 -mx-6 md:mx-0 md:px-0">
          <Properties />
        </div>
      </div>
    </section>
  );
} 