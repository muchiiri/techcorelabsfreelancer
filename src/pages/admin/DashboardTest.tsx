import React from 'react';

const DashboardTest = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard Test</h1>
          <p className="text-muted-foreground">This is a test component to debug rendering issues</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-card p-6 rounded-lg border shadow-sm">
          <h2 className="text-xl font-semibold">Test Card 1</h2>
          <p>This is a test card to check rendering</p>
        </div>
        
        <div className="bg-card p-6 rounded-lg border shadow-sm">
          <h2 className="text-xl font-semibold">Test Card 2</h2>
          <p>This is a test card to check rendering</p>
        </div>
        
        <div className="bg-card p-6 rounded-lg border shadow-sm">
          <h2 className="text-xl font-semibold">Test Card 3</h2>
          <p>This is a test card to check rendering</p>
        </div>
        
        <div className="bg-card p-6 rounded-lg border shadow-sm">
          <h2 className="text-xl font-semibold">Test Card 4</h2>
          <p>This is a test card to check rendering</p>
        </div>
      </div>
    </div>
  );
};

export default DashboardTest;
