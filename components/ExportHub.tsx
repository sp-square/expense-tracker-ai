'use client';

import { useState, useEffect } from 'react';
import { useExpenses } from '@/lib/ExpenseContext';
import {
  EXPORT_TEMPLATES,
  CLOUD_INTEGRATIONS,
  exportToCloudService,
  generateShareableLink,
  getExportHistory,
  getScheduledExports,
  saveScheduledExport,
  deleteScheduledExport,
  getConnectedServices,
  toggleServiceConnection,
  CloudService,
  ExportTemplate,
  ExportHistoryItem,
  ExportSchedule,
  ShareableLink,
  ScheduleFrequency,
  CloudIntegration,
} from '@/utils/cloudExport';
import { formatCurrency } from '@/utils/expenseCalculations';
import { format } from 'date-fns';

interface ExportHubProps {
  isOpen: boolean;
  onClose: () => void;
}

type TabType = 'templates' | 'integrations' | 'schedule' | 'history' | 'share';

export default function ExportHub({ isOpen, onClose }: ExportHubProps) {
  const { expenses } = useExpenses();
  const [activeTab, setActiveTab] = useState<TabType>('templates');
  const [selectedTemplate, setSelectedTemplate] = useState<ExportTemplate>('full');
  const [selectedService, setSelectedService] = useState<CloudService>('email');
  const [exportEmail, setExportEmail] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [exportHistory, setExportHistory] = useState<ExportHistoryItem[]>([]);
  const [schedules, setSchedules] = useState<ExportSchedule[]>([]);
  const [services, setServices] = useState<CloudIntegration[]>([]);
  const [shareLink, setShareLink] = useState<ShareableLink | null>(null);
  const [isGeneratingLink, setIsGeneratingLink] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Load data on mount
  useEffect(() => {
    if (isOpen) {
      setExportHistory(getExportHistory());
      setSchedules(getScheduledExports());
      setServices(getConnectedServices());
    }
  }, [isOpen]);

  // Handle export to cloud
  const handleExport = async () => {
    setIsExporting(true);
    try {
      const result = await exportToCloudService(
        expenses,
        selectedService,
        selectedTemplate,
        exportEmail || undefined
      );

      setExportHistory([result, ...exportHistory]);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  // Handle service connection toggle
  const handleToggleService = async (serviceId: CloudService) => {
    try {
      await toggleServiceConnection(serviceId);
      setServices(getConnectedServices());
    } catch (error) {
      console.error('Connection failed:', error);
    }
  };

  // Handle generate share link
  const handleGenerateLink = async () => {
    setIsGeneratingLink(true);
    try {
      const link = await generateShareableLink(expenses, 7);
      setShareLink(link);
    } catch (error) {
      console.error('Link generation failed:', error);
    } finally {
      setIsGeneratingLink(false);
    }
  };

  // Handle schedule creation
  const handleCreateSchedule = () => {
    const newSchedule: ExportSchedule = {
      id: crypto.randomUUID(),
      frequency: 'monthly',
      service: selectedService,
      template: selectedTemplate,
      enabled: true,
      nextRun: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      email: exportEmail || undefined,
    };

    saveScheduledExport(newSchedule);
    setSchedules([...schedules, newSchedule]);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  // Handle schedule delete
  const handleDeleteSchedule = (id: string) => {
    deleteScheduledExport(id);
    setSchedules(schedules.filter(s => s.id !== id));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 via-cyan-600 to-teal-600 px-8 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold text-white flex items-center gap-3">
                  <span className="text-4xl">☁️</span>
                  Cloud Export Hub
                </h2>
                <p className="text-blue-100 text-sm mt-2">
                  Connect, share, and automate your expense data across platforms
                </p>
              </div>
              <button
                onClick={onClose}
                className="text-white hover:bg-white/20 rounded-xl p-2 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Tabs */}
            <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
              {[
                { id: 'templates', label: 'Templates', icon: '📋' },
                { id: 'integrations', label: 'Integrations', icon: '🔌' },
                { id: 'schedule', label: 'Schedule', icon: '⏰' },
                { id: 'history', label: 'History', icon: '📊' },
                { id: 'share', label: 'Share', icon: '🔗' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as TabType)}
                  className={`px-5 py-2.5 rounded-lg font-medium transition-all whitespace-nowrap flex items-center gap-2 ${
                    activeTab === tab.id
                      ? 'bg-white text-blue-600 shadow-lg'
                      : 'bg-white/20 text-white hover:bg-white/30'
                  }`}
                >
                  <span>{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="p-8 overflow-y-auto max-h-[calc(90vh-250px)]">
            {/* Templates Tab */}
            {activeTab === 'templates' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Export Templates</h3>
                  <p className="text-gray-600 mb-6">
                    Choose a pre-configured template optimized for different use cases
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {EXPORT_TEMPLATES.map((template) => (
                    <button
                      key={template.id}
                      onClick={() => setSelectedTemplate(template.id)}
                      className={`relative p-6 rounded-xl border-2 text-left transition-all ${
                        selectedTemplate === template.id
                          ? 'border-blue-500 bg-blue-50 shadow-lg'
                          : 'border-gray-200 hover:border-gray-300 bg-white'
                      }`}
                    >
                      {template.popular && (
                        <span className="absolute top-3 right-3 px-2 py-1 bg-yellow-100 text-yellow-700 text-xs font-bold rounded">
                          POPULAR
                        </span>
                      )}
                      <div className="text-4xl mb-3">{template.icon}</div>
                      <h4 className="text-lg font-bold text-gray-900 mb-2">{template.name}</h4>
                      <p className="text-sm text-gray-600 mb-3">{template.description}</p>
                      <div className="flex flex-wrap gap-1">
                        {template.fields.slice(0, 4).map((field) => (
                          <span
                            key={field}
                            className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded"
                          >
                            {field}
                          </span>
                        ))}
                        {template.fields.length > 4 && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                            +{template.fields.length - 4} more
                          </span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>

                {/* Quick Export Section */}
                <div className="mt-8 p-6 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl border border-blue-200">
                  <h4 className="text-lg font-bold text-gray-900 mb-4">Quick Export</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select Service
                      </label>
                      <select
                        value={selectedService}
                        onChange={(e) => setSelectedService(e.target.value as CloudService)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      >
                        {CLOUD_INTEGRATIONS.map((service) => (
                          <option key={service.id} value={service.id}>
                            {service.icon} {service.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    {selectedService === 'email' && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Email Address
                        </label>
                        <input
                          type="email"
                          value={exportEmail}
                          onChange={(e) => setExportEmail(e.target.value)}
                          placeholder="your@email.com"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    )}
                  </div>
                  <button
                    onClick={handleExport}
                    disabled={isExporting || expenses.length === 0}
                    className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-300 transition-all flex items-center justify-center gap-2"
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
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                        Export to {CLOUD_INTEGRATIONS.find(s => s.id === selectedService)?.name}
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Integrations Tab */}
            {activeTab === 'integrations' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Cloud Integrations</h3>
                  <p className="text-gray-600 mb-6">
                    Connect your favorite cloud services for seamless data export
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {services.map((service) => (
                    <div
                      key={service.id}
                      className="p-6 rounded-xl border-2 border-gray-200 hover:border-blue-300 bg-white transition-all"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-12 h-12 ${service.color} rounded-xl flex items-center justify-center text-2xl`}>
                            {service.icon}
                          </div>
                          <div>
                            <h4 className="font-bold text-gray-900">{service.name}</h4>
                            <p className="text-xs text-gray-500">{service.description}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleToggleService(service.id)}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                            service.connected ? 'bg-green-500' : 'bg-gray-300'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              service.connected ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </div>

                      {service.connected && (
                        <div className="mt-4 p-3 bg-green-50 rounded-lg border border-green-200">
                          <div className="flex items-center gap-2 text-sm">
                            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                            <span className="text-green-700 font-medium">Connected</span>
                          </div>
                          {service.lastSync && (
                            <p className="text-xs text-green-600 mt-1">
                              Last sync: {format(new Date(service.lastSync), 'MMM d, h:mm a')}
                            </p>
                          )}
                        </div>
                      )}

                      {!service.connected && (
                        <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
                          <p className="text-xs text-gray-600">Click the toggle to connect</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Schedule Tab */}
            {activeTab === 'schedule' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Automated Backups</h3>
                  <p className="text-gray-600 mb-6">
                    Set up recurring exports to keep your data backed up automatically
                  </p>
                </div>

                {/* Create Schedule */}
                <div className="p-6 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl border border-purple-200">
                  <h4 className="text-lg font-bold text-gray-900 mb-4">Create New Schedule</h4>
                  <button
                    onClick={handleCreateSchedule}
                    className="w-full px-6 py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition-all flex items-center justify-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Schedule Monthly Export
                  </button>
                </div>

                {/* Active Schedules */}
                <div>
                  <h4 className="font-bold text-gray-900 mb-4">Active Schedules</h4>
                  {schedules.length > 0 ? (
                    <div className="space-y-3">
                      {schedules.map((schedule) => (
                        <div
                          key={schedule.id}
                          className="p-4 bg-white rounded-lg border border-gray-200 flex items-center justify-between"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                              ⏰
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">
                                {schedule.frequency.charAt(0).toUpperCase() + schedule.frequency.slice(1)} Export
                              </p>
                              <p className="text-sm text-gray-600">
                                To {CLOUD_INTEGRATIONS.find(s => s.id === schedule.service)?.name} •{' '}
                                {EXPORT_TEMPLATES.find(t => t.id === schedule.template)?.name}
                              </p>
                              <p className="text-xs text-gray-500 mt-1">
                                Next run: {format(new Date(schedule.nextRun), 'MMM d, yyyy')}
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => handleDeleteSchedule(schedule.id)}
                            className="text-red-600 hover:text-red-700 p-2"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 bg-gray-50 rounded-lg">
                      <p className="text-gray-500">No scheduled exports yet</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* History Tab */}
            {activeTab === 'history' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Export History</h3>
                  <p className="text-gray-600 mb-6">
                    Track all your export activities and their status
                  </p>
                </div>

                {exportHistory.length > 0 ? (
                  <div className="space-y-3">
                    {exportHistory.map((item) => (
                      <div
                        key={item.id}
                        className="p-4 bg-white rounded-lg border border-gray-200 hover:border-blue-300 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div
                              className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                                item.status === 'success'
                                  ? 'bg-green-100'
                                  : item.status === 'failed'
                                  ? 'bg-red-100'
                                  : 'bg-yellow-100'
                              }`}
                            >
                              {item.status === 'success' ? '✓' : item.status === 'failed' ? '✗' : '⏳'}
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">
                                {EXPORT_TEMPLATES.find(t => t.id === item.template)?.name} •{' '}
                                {CLOUD_INTEGRATIONS.find(s => s.id === item.service)?.name || 'Download'}
                              </p>
                              <p className="text-sm text-gray-600">
                                {item.recordCount} records • {item.format} format
                              </p>
                              <p className="text-xs text-gray-500 mt-1">
                                {format(new Date(item.timestamp), 'MMM d, yyyy h:mm a')}
                              </p>
                            </div>
                          </div>
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium ${
                              item.status === 'success'
                                ? 'bg-green-100 text-green-700'
                                : item.status === 'failed'
                                ? 'bg-red-100 text-red-700'
                                : 'bg-yellow-100 text-yellow-700'
                            }`}
                          >
                            {item.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 bg-gray-50 rounded-lg">
                    <p className="text-gray-500">No export history yet</p>
                  </div>
                )}
              </div>
            )}

            {/* Share Tab */}
            {activeTab === 'share' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Share Your Data</h3>
                  <p className="text-gray-600 mb-6">
                    Generate secure shareable links and QR codes for easy access
                  </p>
                </div>

                <div className="p-6 bg-gradient-to-br from-indigo-50 to-blue-50 rounded-xl border border-indigo-200">
                  <button
                    onClick={handleGenerateLink}
                    disabled={isGeneratingLink || expenses.length === 0}
                    className="w-full px-6 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-gray-300 transition-all flex items-center justify-center gap-2"
                  >
                    {isGeneratingLink ? (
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
                        Generating...
                      </>
                    ) : (
                      <>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                        </svg>
                        Generate Shareable Link
                      </>
                    )}
                  </button>
                </div>

                {shareLink && (
                  <div className="p-6 bg-white rounded-xl border-2 border-green-200 shadow-lg">
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-2xl">🎉</span>
                      <h4 className="font-bold text-gray-900">Link Generated!</h4>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Shareable URL
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={shareLink.url}
                            readOnly
                            className="flex-1 px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-sm"
                          />
                          <button
                            onClick={() => navigator.clipboard.writeText(shareLink.url)}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                          >
                            Copy
                          </button>
                        </div>
                        <p className="text-xs text-gray-500 mt-2">
                          Expires: {format(new Date(shareLink.expiresAt), 'MMM d, yyyy')}
                        </p>
                        <p className="text-xs text-gray-500">
                          Access count: {shareLink.accessCount}
                        </p>
                      </div>

                      {shareLink.qrCode && (
                        <div className="text-center">
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            QR Code
                          </label>
                          <img
                            src={shareLink.qrCode}
                            alt="QR Code"
                            className="mx-auto w-48 h-48 border-4 border-white shadow-lg rounded-lg"
                          />
                          <p className="text-xs text-gray-500 mt-2">
                            Scan with mobile device
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Success Toast */}
          {showSuccess && (
            <div className="absolute bottom-8 right-8 bg-green-500 text-white px-6 py-4 rounded-lg shadow-lg flex items-center gap-3 animate-slide-up">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span className="font-medium">Success! Operation completed.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
