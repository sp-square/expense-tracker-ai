import { Expense } from '@/types/expense';
import QRCode from 'qrcode';

export type CloudService = 'email' | 'google-sheets' | 'dropbox' | 'onedrive' | 'gdrive' | 'notion';
export type ExportTemplate = 'full' | 'tax-report' | 'monthly-summary' | 'category-analysis';
export type ScheduleFrequency = 'daily' | 'weekly' | 'monthly' | 'quarterly';

export interface CloudIntegration {
  id: CloudService;
  name: string;
  icon: string;
  connected: boolean;
  lastSync?: string;
  description: string;
  color: string;
}

export interface ExportHistoryItem {
  id: string;
  timestamp: string;
  service: CloudService | 'download';
  template: ExportTemplate;
  recordCount: number;
  status: 'success' | 'pending' | 'failed';
  format: string;
}

export interface ExportSchedule {
  id: string;
  frequency: ScheduleFrequency;
  service: CloudService;
  template: ExportTemplate;
  enabled: boolean;
  nextRun: string;
  email?: string;
}

export interface ShareableLink {
  id: string;
  url: string;
  expiresAt: string;
  accessCount: number;
  maxAccess?: number;
  qrCode?: string;
}

export interface TemplateConfig {
  id: ExportTemplate;
  name: string;
  description: string;
  icon: string;
  fields: string[];
  color: string;
  popular?: boolean;
}

// Export Templates
export const EXPORT_TEMPLATES: TemplateConfig[] = [
  {
    id: 'full',
    name: 'Full Export',
    description: 'All expense data with complete details',
    icon: '📊',
    fields: ['Date', 'Category', 'Amount', 'Description', 'ID', 'Created'],
    color: 'blue',
    popular: true,
  },
  {
    id: 'tax-report',
    name: 'Tax Report',
    description: 'Organized for tax filing with category totals',
    icon: '🧾',
    fields: ['Date', 'Category', 'Amount', 'Description'],
    color: 'green',
    popular: true,
  },
  {
    id: 'monthly-summary',
    name: 'Monthly Summary',
    description: 'Aggregated monthly spending overview',
    icon: '📅',
    fields: ['Month', 'Category', 'Total', 'Transaction Count'],
    color: 'purple',
  },
  {
    id: 'category-analysis',
    name: 'Category Analysis',
    description: 'Detailed breakdown by spending category',
    icon: '📈',
    fields: ['Category', 'Total', 'Average', 'Count', 'Percentage'],
    color: 'orange',
    popular: true,
  },
];

// Cloud Integrations
export const CLOUD_INTEGRATIONS: CloudIntegration[] = [
  {
    id: 'email',
    name: 'Email',
    icon: '📧',
    connected: false,
    description: 'Send exports directly to your email',
    color: 'bg-blue-500',
  },
  {
    id: 'google-sheets',
    name: 'Google Sheets',
    icon: '📗',
    connected: false,
    description: 'Sync with Google Sheets automatically',
    color: 'bg-green-500',
  },
  {
    id: 'dropbox',
    name: 'Dropbox',
    icon: '📦',
    connected: false,
    description: 'Save exports to your Dropbox',
    color: 'bg-blue-600',
  },
  {
    id: 'onedrive',
    name: 'OneDrive',
    icon: '☁️',
    connected: false,
    description: 'Backup to Microsoft OneDrive',
    color: 'bg-sky-500',
  },
  {
    id: 'gdrive',
    name: 'Google Drive',
    icon: '📁',
    connected: false,
    description: 'Store in Google Drive folders',
    color: 'bg-yellow-500',
  },
  {
    id: 'notion',
    name: 'Notion',
    icon: '📝',
    connected: false,
    description: 'Export to Notion database',
    color: 'bg-gray-700',
  },
];

/**
 * Simulate cloud service export
 */
export async function exportToCloudService(
  expenses: Expense[],
  service: CloudService,
  template: ExportTemplate,
  email?: string
): Promise<ExportHistoryItem> {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 2000));

  const historyItem: ExportHistoryItem = {
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    service,
    template,
    recordCount: expenses.length,
    status: Math.random() > 0.9 ? 'failed' : 'success',
    format: getFormatForService(service),
  };

  // Save to history
  saveToHistory(historyItem);

  return historyItem;
}

/**
 * Generate shareable link
 */
export async function generateShareableLink(
  expenses: Expense[],
  expiresInDays: number = 7
): Promise<ShareableLink> {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 1000));

  const linkId = crypto.randomUUID().substring(0, 8);
  const url = `https://expensetrack.app/share/${linkId}`;

  // Generate QR code
  const qrCode = await QRCode.toDataURL(url, {
    width: 300,
    margin: 2,
    color: {
      dark: '#0ea5e9',
      light: '#ffffff',
    },
  });

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + expiresInDays);

  return {
    id: linkId,
    url,
    expiresAt: expiresAt.toISOString(),
    accessCount: 0,
    qrCode,
  };
}

/**
 * Get export history from localStorage
 */
export function getExportHistory(): ExportHistoryItem[] {
  if (typeof window === 'undefined') return [];

  const history = localStorage.getItem('export-history');
  return history ? JSON.parse(history) : [];
}

/**
 * Save export to history
 */
function saveToHistory(item: ExportHistoryItem): void {
  const history = getExportHistory();
  history.unshift(item);

  // Keep only last 50 items
  if (history.length > 50) {
    history.splice(50);
  }

  localStorage.setItem('export-history', JSON.stringify(history));
}

/**
 * Get scheduled exports
 */
export function getScheduledExports(): ExportSchedule[] {
  if (typeof window === 'undefined') return [];

  const schedules = localStorage.getItem('export-schedules');
  return schedules ? JSON.parse(schedules) : [];
}

/**
 * Save scheduled export
 */
export function saveScheduledExport(schedule: ExportSchedule): void {
  const schedules = getScheduledExports();
  const index = schedules.findIndex(s => s.id === schedule.id);

  if (index >= 0) {
    schedules[index] = schedule;
  } else {
    schedules.push(schedule);
  }

  localStorage.setItem('export-schedules', JSON.stringify(schedules));
}

/**
 * Delete scheduled export
 */
export function deleteScheduledExport(id: string): void {
  const schedules = getScheduledExports();
  const filtered = schedules.filter(s => s.id !== id);
  localStorage.setItem('export-schedules', JSON.stringify(filtered));
}

/**
 * Get connected services
 */
export function getConnectedServices(): CloudIntegration[] {
  if (typeof window === 'undefined') return [];

  const connections = localStorage.getItem('cloud-connections');
  return connections ? JSON.parse(connections) : CLOUD_INTEGRATIONS;
}

/**
 * Toggle service connection
 */
export async function toggleServiceConnection(serviceId: CloudService): Promise<void> {
  // Simulate OAuth flow
  await new Promise(resolve => setTimeout(resolve, 1500));

  const services = getConnectedServices();
  const service = services.find(s => s.id === serviceId);

  if (service) {
    service.connected = !service.connected;
    if (service.connected) {
      service.lastSync = new Date().toISOString();
    }
  }

  localStorage.setItem('cloud-connections', JSON.stringify(services));
}

/**
 * Helper to get format for service
 */
function getFormatForService(service: CloudService | 'download'): string {
  const formats: Record<CloudService | 'download', string> = {
    email: 'PDF',
    'google-sheets': 'Sheets',
    dropbox: 'CSV',
    onedrive: 'XLSX',
    gdrive: 'CSV',
    notion: 'Database',
    download: 'CSV',
  };

  return formats[service] || 'CSV';
}

/**
 * Format template data for export
 */
export function formatDataForTemplate(
  expenses: Expense[],
  template: ExportTemplate
): any[] {
  switch (template) {
    case 'full':
      return expenses;

    case 'tax-report':
      // Group by category
      const byCategory: Record<string, { total: number; items: Expense[] }> = {};
      expenses.forEach(exp => {
        if (!byCategory[exp.category]) {
          byCategory[exp.category] = { total: 0, items: [] };
        }
        byCategory[exp.category].total += exp.amount;
        byCategory[exp.category].items.push(exp);
      });
      return Object.entries(byCategory).map(([category, data]) => ({
        category,
        total: data.total,
        count: data.items.length,
        items: data.items,
      }));

    case 'monthly-summary':
      // Group by month
      const byMonth: Record<string, Record<string, number>> = {};
      expenses.forEach(exp => {
        const month = exp.date.substring(0, 7); // YYYY-MM
        if (!byMonth[month]) {
          byMonth[month] = {};
        }
        byMonth[month][exp.category] = (byMonth[month][exp.category] || 0) + exp.amount;
      });
      return Object.entries(byMonth).map(([month, categories]) => ({
        month,
        ...categories,
      }));

    case 'category-analysis':
      // Detailed category stats
      const categoryStats: Record<string, { total: number; count: number }> = {};
      expenses.forEach(exp => {
        if (!categoryStats[exp.category]) {
          categoryStats[exp.category] = { total: 0, count: 0 };
        }
        categoryStats[exp.category].total += exp.amount;
        categoryStats[exp.category].count += 1;
      });

      const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);

      return Object.entries(categoryStats).map(([category, stats]) => ({
        category,
        total: stats.total,
        average: stats.total / stats.count,
        count: stats.count,
        percentage: (stats.total / total) * 100,
      }));

    default:
      return expenses;
  }
}
