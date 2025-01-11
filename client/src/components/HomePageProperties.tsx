'use client';

import React from 'react';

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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Properties will be added later */}
          </div>
        </div>
      </div>
    </section>
  );
} 