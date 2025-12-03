'use client';

import { useState } from 'react';
import Dashboard from '@/components/Dashboard';
import ExpenseForm from '@/components/ExpenseForm';
import ExpenseList from '@/components/ExpenseList';
import Header from '@/components/Header';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'expenses'>('dashboard');

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <Header />

      <main className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Tab Navigation */}
        <div className="mb-8 bg-white rounded-lg shadow-sm p-1 inline-flex">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-6 py-2 rounded-md font-medium transition-all ${
              activeTab === 'dashboard'
                ? 'bg-primary-600 text-white shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Dashboard
          </button>
          <button
            onClick={() => setActiveTab('expenses')}
            className={`px-6 py-2 rounded-md font-medium transition-all ${
              activeTab === 'expenses'
                ? 'bg-primary-600 text-white shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Expenses
          </button>
        </div>

        {/* Content */}
        <div className="space-y-8">
          {activeTab === 'dashboard' ? (
            <Dashboard />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-1">
                <ExpenseForm />
              </div>
              <div className="lg:col-span-2">
                <ExpenseList />
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
