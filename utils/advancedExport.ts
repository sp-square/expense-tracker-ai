import { Expense, ExpenseCategory } from '@/types/expense';
import jsPDF from 'jspdf';
import { format } from 'date-fns';

export type ExportFormat = 'csv' | 'json' | 'pdf';

export interface ExportOptions {
  format: ExportFormat;
  filename: string;
  startDate?: string;
  endDate?: string;
  categories?: ExpenseCategory[];
}

/**
 * Filter expenses based on date range and categories
 */
export function filterExpenses(
  expenses: Expense[],
  startDate?: string,
  endDate?: string,
  categories?: ExpenseCategory[]
): Expense[] {
  return expenses.filter((expense) => {
    // Date range filter
    if (startDate && expense.date < startDate) return false;
    if (endDate && expense.date > endDate) return false;

    // Category filter
    if (categories && categories.length > 0 && !categories.includes(expense.category)) {
      return false;
    }

    return true;
  });
}

/**
 * Export expenses to CSV format
 */
function exportToCSV(expenses: Expense[], filename: string): void {
  const headers = ['Date', 'Category', 'Amount', 'Description'];

  const rows = expenses.map(expense => [
    expense.date,
    expense.category,
    expense.amount.toFixed(2),
    `"${expense.description.replace(/"/g, '""')}"`
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');

  downloadFile(csvContent, `${filename}.csv`, 'text/csv');
}

/**
 * Export expenses to JSON format
 */
function exportToJSON(expenses: Expense[], filename: string): void {
  const jsonContent = JSON.stringify(expenses, null, 2);
  downloadFile(jsonContent, `${filename}.json`, 'application/json');
}

/**
 * Export expenses to PDF format
 */
function exportToPDF(expenses: Expense[], filename: string): void {
  const doc = new jsPDF();

  // Title
  doc.setFontSize(20);
  doc.text('Expense Report', 14, 22);

  // Metadata
  doc.setFontSize(10);
  doc.text(`Generated: ${format(new Date(), 'PPP')}`, 14, 32);
  doc.text(`Total Records: ${expenses.length}`, 14, 38);

  // Calculate total
  const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  doc.text(`Total Amount: $${total.toFixed(2)}`, 14, 44);

  // Table headers
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  let y = 56;
  doc.text('Date', 14, y);
  doc.text('Category', 50, y);
  doc.text('Amount', 100, y);
  doc.text('Description', 130, y);

  // Draw header line
  doc.setLineWidth(0.5);
  doc.line(14, y + 2, 196, y + 2);

  // Table rows
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  y += 8;

  expenses.forEach((expense, index) => {
    // Check if we need a new page
    if (y > 270) {
      doc.addPage();
      y = 20;

      // Redraw headers on new page
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text('Date', 14, y);
      doc.text('Category', 50, y);
      doc.text('Amount', 100, y);
      doc.text('Description', 130, y);
      doc.line(14, y + 2, 196, y + 2);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      y += 8;
    }

    doc.text(expense.date, 14, y);
    doc.text(expense.category, 50, y);
    doc.text(`$${expense.amount.toFixed(2)}`, 100, y);

    // Truncate description if too long
    const maxDescLength = 35;
    const desc = expense.description.length > maxDescLength
      ? expense.description.substring(0, maxDescLength) + '...'
      : expense.description;
    doc.text(desc, 130, y);

    y += 7;
  });

  // Add footer with page numbers
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.text(
      `Page ${i} of ${pageCount}`,
      doc.internal.pageSize.getWidth() / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: 'center' }
    );
  }

  doc.save(`${filename}.pdf`);
}

/**
 * Main export function
 */
export async function exportExpenses(
  expenses: Expense[],
  options: ExportOptions
): Promise<void> {
  // Simulate processing time for loading state
  await new Promise(resolve => setTimeout(resolve, 800));

  // Filter expenses
  const filteredExpenses = filterExpenses(
    expenses,
    options.startDate,
    options.endDate,
    options.categories
  );

  // Export based on format
  switch (options.format) {
    case 'csv':
      exportToCSV(filteredExpenses, options.filename);
      break;
    case 'json':
      exportToJSON(filteredExpenses, options.filename);
      break;
    case 'pdf':
      exportToPDF(filteredExpenses, options.filename);
      break;
    default:
      throw new Error(`Unsupported export format: ${options.format}`);
  }
}

/**
 * Helper to download a file
 */
function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8;` });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}
