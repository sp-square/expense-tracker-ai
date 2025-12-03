# Expense Tracker - Modern Personal Finance Management

A professional, feature-rich expense tracking application built with Next.js 14, TypeScript, and Tailwind CSS. Track your expenses, visualize spending patterns, and manage your personal finances with ease.

## Features

### Core Functionality
- **Add Expenses**: Record expenses with date, amount, category, and description
- **Edit & Delete**: Modify or remove expenses with easy-to-use controls
- **Smart Validation**: Form validation ensures data integrity
- **Data Persistence**: All data is stored locally in your browser using localStorage

### Analytics & Visualization
- **Dashboard Overview**: View key metrics at a glance
  - Total spending (all time)
  - Monthly spending
  - Total expense count
  - Top spending category
- **Interactive Charts**:
  - Last 7 days spending trend (line chart)
  - Category breakdown (pie chart)
  - Category comparison (bar chart)
- **Real-time Updates**: All charts and summaries update instantly

### Filtering & Search
- **Category Filter**: Filter expenses by category (Food, Transportation, Entertainment, Shopping, Bills, Other)
- **Search**: Find expenses by description
- **Sort Options**: Sort by date, amount, or category

### Export
- **CSV Export**: Download your expenses as a CSV file for backup or analysis in spreadsheet applications

### Design
- **Modern UI**: Clean, professional interface with smooth transitions
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Visual Feedback**: Loading states, success messages, and confirmation dialogs
- **Intuitive Navigation**: Easy switching between Dashboard and Expenses views

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Date Handling**: date-fns
- **State Management**: React Context API
- **Data Storage**: Browser localStorage

## Getting Started

### Prerequisites

- Node.js 18.x or higher
- npm or yarn package manager

### Installation

1. **Clone or navigate to the project directory**:
   ```bash
   cd expense-tracker-ai
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```

4. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

### Build for Production

```bash
npm run build
npm start
```

## Usage Guide

### Adding an Expense

1. Navigate to the **Expenses** tab
2. Fill in the expense form on the left:
   - **Date**: Select the expense date (cannot be in the future)
   - **Amount**: Enter the amount in USD (e.g., 25.99)
   - **Category**: Choose from Food, Transportation, Entertainment, Shopping, Bills, or Other
   - **Description**: Add a brief description (required, max 200 characters)
3. Click **Add Expense**
4. A success message will appear, and the expense will be added to the list

### Viewing the Dashboard

1. Click the **Dashboard** tab
2. View your spending summary cards:
   - Total spending across all time
   - Current month's spending
   - Total number of expenses
   - Your top spending category
3. Analyze your spending with three interactive charts:
   - **Last 7 Days Trend**: See daily spending patterns
   - **Category Breakdown**: View spending distribution by category
   - **Category Comparison**: Compare spending across all categories

### Managing Expenses

#### Editing an Expense
1. Go to the **Expenses** tab
2. Find the expense you want to edit
3. Click the **Edit** icon (pencil)
4. The expense form will populate with the current data
5. Make your changes and click **Update Expense**

#### Deleting an Expense
1. Go to the **Expenses** tab
2. Find the expense you want to delete
3. Click the **Delete** icon (trash can)
4. Click again to confirm deletion (the button will turn red)

### Filtering and Searching

1. **Search by Description**:
   - Use the search bar at the top of the expense list
   - Type keywords to filter expenses

2. **Filter by Category**:
   - Click category buttons (All, Food, Transportation, etc.)
   - Only expenses from the selected category will display

3. **View Count**:
   - See "Showing X of Y expenses" to track filtered results

### Exporting Data

1. Go to the **Expenses** tab
2. Apply any filters you want (optional)
3. Click the **Export CSV** button in the top-right
4. Your filtered expenses will download as a CSV file
5. Open in Excel, Google Sheets, or any spreadsheet application

## Project Structure

```
expense-tracker-ai/
├── app/                      # Next.js App Router
│   ├── globals.css          # Global styles
│   ├── layout.tsx           # Root layout with providers
│   └── page.tsx             # Home page with tab navigation
├── components/              # React components
│   ├── Dashboard.tsx        # Dashboard with charts and summaries
│   ├── ExpenseForm.tsx      # Form for adding/editing expenses
│   ├── ExpenseList.tsx      # List with filtering and search
│   └── Header.tsx           # Application header
├── lib/                     # Libraries and contexts
│   └── ExpenseContext.tsx   # Global state management
├── types/                   # TypeScript type definitions
│   └── expense.ts           # Expense-related types
├── utils/                   # Utility functions
│   ├── expenseCalculations.ts  # Analytics and calculations
│   └── localStorage.ts         # localStorage operations
└── public/                  # Static assets
```

## Features in Detail

### Form Validation

The expense form includes comprehensive validation:
- **Date**: Required, cannot be in the future
- **Amount**: Required, must be a positive number
- **Description**: Required, max 200 characters
- Real-time error messages guide users to correct inputs

### Data Persistence

- All expenses are automatically saved to browser localStorage
- Data persists across page refreshes and browser sessions
- No backend or database required
- Data is private and never leaves your browser

### Responsive Design

The application is fully responsive and works on:
- **Desktop**: Full layout with side-by-side forms and lists
- **Tablet**: Adjusted grid layouts for optimal viewing
- **Mobile**: Stacked layouts with touch-friendly controls

### Analytics Calculations

- **Total Spending**: Sum of all expenses
- **Monthly Spending**: Expenses from the current calendar month
- **Category Breakdown**: Total spending per category
- **Top Category**: Category with the highest total spending
- **7-Day Trend**: Daily spending over the last 7 days

## Browser Compatibility

- Chrome (recommended)
- Firefox
- Safari
- Edge
- Any modern browser with localStorage support

## Testing the Application

### Test Scenario 1: Basic Functionality
1. Add 5-10 expenses with various categories and amounts
2. Verify expenses appear in the list
3. Edit an expense and confirm changes
4. Delete an expense with confirmation
5. Check that the dashboard updates with new data

### Test Scenario 2: Filtering
1. Add expenses in multiple categories
2. Test category filters (click each category button)
3. Use the search bar to find specific expenses
4. Verify the count shows correct filtered results

### Test Scenario 3: Charts and Analytics
1. Add expenses across different days
2. View the dashboard
3. Verify summary cards show correct totals
4. Check that charts display data accurately
5. Add more expenses and watch charts update

### Test Scenario 4: Export
1. Add several expenses
2. Apply a category filter
3. Click Export CSV
4. Open the downloaded file
5. Verify it contains the correct filtered data

### Test Scenario 5: Persistence
1. Add several expenses
2. Close the browser tab
3. Reopen the application
4. Verify all expenses are still present

## Troubleshooting

### Application won't start
- Ensure Node.js is installed: `node --version`
- Delete `node_modules` and reinstall: `rm -rf node_modules && npm install`
- Clear Next.js cache: `rm -rf .next`

### Expenses not saving
- Check browser console for errors
- Verify localStorage is enabled in your browser
- Try a different browser

### Charts not displaying
- Ensure you have expenses added
- Check that expenses have valid dates and amounts
- Try refreshing the page

## Future Enhancements

Potential features for future versions:
- Multiple users with authentication
- Cloud sync across devices
- Budget planning and alerts
- Receipt image upload
- Recurring expense templates
- Multi-currency support
- Advanced reporting and insights
- Import from bank statements

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

### Adding New Features

The codebase is well-organized for extensions:
- Add new expense categories in `types/expense.ts`
- Create new chart types in `components/Dashboard.tsx`
- Add filters in `components/ExpenseList.tsx`
- Extend calculations in `utils/expenseCalculations.ts`

## License

This project is provided as-is for personal and educational use.

## Support

For issues or questions:
1. Check this README for solutions
2. Review the code comments for implementation details
3. Ensure all dependencies are properly installed

---

**Built with Next.js 14, TypeScript, and Tailwind CSS**

Start tracking your expenses today and take control of your finances!
