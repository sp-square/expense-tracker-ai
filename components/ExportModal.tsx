'use client';

import { useState, useMemo, useEffect } from 'react';
import { useExpenses } from '@/lib/ExpenseContext';
import { ExpenseCategory } from '@/types/expense';
import { exportExpenses, filterExpenses, ExportFormat } from '@/utils/advancedExport';
import { formatCurrency } from '@/utils/expenseCalculations';
import { format } from 'date-fns';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORIES: ExpenseCategory[] = ['Food', 'Transportation', 'Entertainment', 'Shopping', 'Bills', 'Other'];

export default function ExportModal({ isOpen, onClose }: ExportModalProps) {
  const { expenses } = useExpenses();

  // Export options state
  const [exportFormat, setExportFormat] = useState<ExportFormat>('csv');
  const [filename, setFilename] = useState('expenses_export');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<ExpenseCategory[]>([]);
  const [showPreview, setShowPreview] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  // Reset filename when format changes
  useEffect(() => {
    const dateStr = format(new Date(), 'yyyy-MM-dd');
    setFilename(`expenses_export_${dateStr}`);
  }, [exportFormat]);

  // Filter expenses based on selections
  const filteredExpenses = useMemo(() => {
    return filterExpenses(
      expenses,
      startDate || undefined,
      endDate || undefined,
      selectedCategories.length > 0 ? selectedCategories : undefined
    );
  }, [expenses, startDate, endDate, selectedCategories]);

  // Calculate summary
  const summary = useMemo(() => {
    const total = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    return {
      count: filteredExpenses.length,
      total,
    };
  }, [filteredExpenses]);

  // Handle category toggle
  const toggleCategory = (category: ExpenseCategory) => {
    setSelectedCategories(prev =>
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  // Handle export
  const handleExport = async () => {
    setIsExporting(true);
    try {
      await exportExpenses(expenses, {
        format: exportFormat,
        filename,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        categories: selectedCategories.length > 0 ? selectedCategories : undefined,
      });

      // Close modal after successful export
      setTimeout(() => {
        setIsExporting(false);
        onClose();
      }, 1000);
    } catch (error) {
      console.error('Export failed:', error);
      setIsExporting(false);
    }
  };

  // Handle clear filters
  const handleClearFilters = () => {
    setStartDate('');
    setEndDate('');
    setSelectedCategories([]);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-primary-600 to-primary-700 px-6 py-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-white">Export Expenses</h2>
                <p className="text-primary-100 text-sm mt-1">
                  Configure your export settings and preview data
                </p>
              </div>
              <button
                onClick={onClose}
                className="text-white hover:bg-white/20 rounded-lg p-2 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Column - Options */}
              <div className="space-y-6">
                {/* Export Format */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Export Format
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {(['csv', 'json', 'pdf'] as ExportFormat[]).map((format) => (
                      <button
                        key={format}
                        onClick={() => setExportFormat(format)}
                        className={`px-4 py-3 rounded-lg border-2 font-medium transition-all ${
                          exportFormat === format
                            ? 'border-primary-600 bg-primary-50 text-primary-700'
                            : 'border-gray-200 hover:border-gray-300 text-gray-700'
                        }`}
                      >
                        {format.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Filename */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Filename
                  </label>
                  <input
                    type="text"
                    value={filename}
                    onChange={(e) => setFilename(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="Enter filename"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Extension will be added automatically
                  </p>
                </div>

                {/* Date Range */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Date Range (Optional)
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Start Date</label>
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">End Date</label>
                      <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Category Filter */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Filter by Categories (Optional)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map((category) => (
                      <button
                        key={category}
                        onClick={() => toggleCategory(category)}
                        className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                          selectedCategories.includes(category)
                            ? 'bg-primary-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {category}
                      </button>
                    ))}
                  </div>
                  {(startDate || endDate || selectedCategories.length > 0) && (
                    <button
                      onClick={handleClearFilters}
                      className="mt-3 text-sm text-primary-600 hover:text-primary-700 font-medium"
                    >
                      Clear all filters
                    </button>
                  )}
                </div>
              </div>

              {/* Right Column - Preview & Summary */}
              <div className="space-y-6">
                {/* Export Summary */}
                <div className="bg-gradient-to-br from-primary-50 to-primary-100 rounded-lg p-5 border border-primary-200">
                  <h3 className="text-sm font-semibold text-primary-900 mb-3">Export Summary</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-primary-700">Records to export:</span>
                      <span className="text-lg font-bold text-primary-900">{summary.count}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-primary-700">Total amount:</span>
                      <span className="text-lg font-bold text-primary-900">
                        {formatCurrency(summary.total)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-primary-700">Format:</span>
                      <span className="text-sm font-semibold text-primary-900 uppercase">
                        {exportFormat}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Preview Toggle */}
                <button
                  onClick={() => setShowPreview(!showPreview)}
                  className="w-full px-4 py-3 bg-white border-2 border-gray-300 rounded-lg hover:border-primary-500 transition-colors font-medium text-gray-700"
                >
                  {showPreview ? 'Hide Preview' : 'Show Preview'}
                </button>

                {/* Data Preview */}
                {showPreview && (
                  <div className="border border-gray-200 rounded-lg overflow-hidden">
                    <div className="bg-gray-50 px-4 py-2 border-b border-gray-200">
                      <h3 className="text-sm font-semibold text-gray-700">Data Preview</h3>
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                      {filteredExpenses.length > 0 ? (
                        <table className="w-full text-xs">
                          <thead className="bg-gray-100 sticky top-0">
                            <tr>
                              <th className="px-3 py-2 text-left font-semibold text-gray-700">Date</th>
                              <th className="px-3 py-2 text-left font-semibold text-gray-700">Category</th>
                              <th className="px-3 py-2 text-right font-semibold text-gray-700">Amount</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200">
                            {filteredExpenses.slice(0, 10).map((expense) => (
                              <tr key={expense.id} className="hover:bg-gray-50">
                                <td className="px-3 py-2 text-gray-600">{expense.date}</td>
                                <td className="px-3 py-2 text-gray-600">{expense.category}</td>
                                <td className="px-3 py-2 text-right text-gray-900 font-medium">
                                  {formatCurrency(expense.amount)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      ) : (
                        <div className="px-4 py-8 text-center text-gray-500 text-sm">
                          No expenses match your filters
                        </div>
                      )}
                      {filteredExpenses.length > 10 && (
                        <div className="px-4 py-2 bg-gray-50 text-center text-xs text-gray-500">
                          Showing 10 of {filteredExpenses.length} records
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex justify-between items-center">
            <button
              onClick={onClose}
              className="px-5 py-2.5 text-gray-700 hover:bg-gray-200 rounded-lg font-medium transition-colors"
              disabled={isExporting}
            >
              Cancel
            </button>
            <button
              onClick={handleExport}
              disabled={isExporting || filteredExpenses.length === 0 || !filename}
              className="px-6 py-2.5 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all flex items-center gap-2"
            >
              {isExporting ? (
                <>
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Exporting...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                    />
                  </svg>
                  Export Data
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
